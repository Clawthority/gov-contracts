#!/usr/bin/env node
/**
 * Government Contract Scanner
 * Monitors SAM.gov, USAspending, and state procurement portals
 * for IT/software/data/AI contracts that small businesses can bid on
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// --- HTTP helpers ---
function httpReq(url, opts = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const mod = parsed.protocol === 'https:' ? https : http;
    const req = mod.request({
      hostname: parsed.hostname, port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      path: parsed.pathname + parsed.search, method: opts.method || 'GET',
      headers: { 'User-Agent': 'GovContractScanner/1.0', ...(opts.headers || {}) },
      timeout: opts.timeout || 15000
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
    if (opts.body) req.write(opts.body);
    req.end();
  });
}

// --- NAICS codes for IT/software services ---
const IT_NAICS = [
  { code: '541511', name: 'Custom Computer Programming Services' },
  { code: '541512', name: 'Computer Systems Design Services' },
  { code: '541513', name: 'Computer Facilities Management' },
  { code: '541519', name: 'Other Computer Related Services' },
  { code: '511210', name: 'Software Publishers' },
  { code: '518210', name: 'Data Processing / Hosting' },
  { code: '541715', name: 'R&D in Physical/Engineering' },
  { code: '541690', name: 'Other Scientific/Technical Consulting' },
  { code: '541990', name: 'All Other Professional Services' },
  { code: '611420', name: 'Computer Training' },
];

// --- Sources ---

// 1. USAspending.gov — Recent awards (to understand what's being bought)
async function getRecentAwards(limit = 20) {
  const awards = [];
  try {
    const res = await httpReq('https://api.usaspending.gov/api/v2/search/spending_by_award/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filters: {
          time_period: [{ start_date: '2025-01-01', end_date: '2026-03-28' }],
          award_type_codes: ['A', 'B', 'C', 'D']
        },
        fields: ['Award ID', 'Recipient Name', 'Award Amount', 'Awarding Agency', 'Award Description', 'NAICS Code', 'NAICS Description'],
        limit: limit,
        page: 1,
        sort: 'Award Amount',
        order: 'desc'
      })
    });

    if (res.status === 200) {
      const data = JSON.parse(res.body);
      for (const r of (data.results || [])) {
        awards.push({
          id: r['Award ID'],
          description: r['Award Description'] || 'N/A',
          agency: r['Awarding Agency'],
          amount: r['Award Amount'],
          recipient: r['Recipient Name'],
          naics: r['NAICS Code'],
          naicsDesc: r['NAICS Description'],
          source: 'USAspending.gov'
        });
      }
    }
  } catch(e) { console.error('USAspending error:', e.message); }
  return awards;
}

// 2. SAM.gov — Open opportunities (where to bid)
async function getOpenOpportunities() {
  const opps = [];
  try {
    // SAM.gov public search
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
    const res = await httpReq(`https://sam.gov/api/prod/opportunities/v2/search?postedFrom=01/01/2026&postedTo=${today}&ptype=o&limit=20&sortBy=-modifiedDate`);
    
    if (res.status === 200) {
      const data = JSON.parse(res.body);
      for (const opp of (data._embedded?.results || [])) {
        opps.push({
          id: opp.noticeId,
          title: opp.title,
          agency: opp.fullParentPathName,
          type: opp.type,
          deadline: opp.responseDeadLine,
          posted: opp.postedDate,
          naics: opp.naicsCode,
          setAside: opp.typeOfSetAsideDescription,
          url: `https://sam.gov/opp/${opp.noticeId}`,
          source: 'SAM.gov'
        });
      }
    }
  } catch(e) { console.error('SAM.gov error:', e.message); }
  return opps;
}

// 3. Small business opportunities
function filterSmallBusiness(awards) {
  return awards.filter(a => {
    const amount = a.amount || 0;
    return amount > 2500 && amount < 500000; // Small contract range
  });
}

// 4. Identify opportunities we can actually fulfill
function identifyOpportunities(awards, opps) {
  const actionable = [];
  
  // Check awards for patterns we can replicate
  for (const a of awards) {
    const desc = (a.description || '').toLowerCase();
    const relevant = ['software', 'web', 'data', 'automation', 'ai', 'cyber', 'cloud', 'api', 
      'development', 'system', 'database', 'analytics', 'machine learning', 'digital'];
    
    if (relevant.some(r => desc.includes(r))) {
      actionable.push({
        ...a,
        category: categorizeContract(a.description),
        ourCapability: assessCapability(a.description),
        opportunity: 'Similar contracts may be available for bid'
      });
    }
  }
  
  return actionable;
}

function categorizeContract(description) {
  const desc = (description || '').toLowerCase();
  if (desc.includes('web') || desc.includes('website') || desc.includes('portal')) return 'Web Development';
  if (desc.includes('data') || desc.includes('analytics') || desc.includes('database')) return 'Data & Analytics';
  if (desc.includes('ai') || desc.includes('machine learning') || desc.includes('automation')) return 'AI & Automation';
  if (desc.includes('cyber') || desc.includes('security') || desc.includes('compliance')) return 'Cybersecurity';
  if (desc.includes('cloud') || desc.includes('aws') || desc.includes('azure')) return 'Cloud Services';
  if (desc.includes('software') || desc.includes('application') || desc.includes('system')) return 'Software Development';
  return 'IT Services';
}

function assessCapability(description) {
  const desc = (description || '').toLowerCase();
  const high = ['web', 'data', 'automation', 'api', 'software', 'analytics', 'ai'];
  const matches = high.filter(h => desc.includes(h)).length;
  if (matches >= 2) return 'HIGH';
  if (matches >= 1) return 'MEDIUM';
  return 'LOW';
}

// --- Main ---
async function main() {
  const report = {
    timestamp: new Date().toISOString(),
    recentAwards: [],
    openOpportunities: [],
    actionableContracts: [],
    marketInsights: {},
    summary: {}
  };

  console.error('Fetching recent awards from USAspending...');
  report.recentAwards = await getRecentAwards(50);

  console.error('Fetching open opportunities from SAM.gov...');
  report.openOpportunities = await getOpenOpportunities();

  // Filter and analyze
  const smallBiz = filterSmallBusiness(report.recentAwards);
  report.actionableContracts = identifyOpportunities(report.recentAwards, report.openOpportunities);

  // Market insights
  const agencies = {};
  const categories = {};
  let totalItSpend = 0;

  for (const a of report.recentAwards) {
    agencies[a.agency] = (agencies[a.agency] || 0) + (a.amount || 0);
    const cat = categorizeContract(a.description);
    categories[cat] = (categories[cat] || 0) + 1;
    totalItSpend += (a.amount || 0);
  }

  report.marketInsights = {
    topAgencies: Object.entries(agencies).sort((a, b) => b[1] - a[1]).slice(0, 5),
    topCategories: Object.entries(categories).sort((a, b) => b[1] - a[1]).slice(0, 5),
    totalSpend: totalItSpend,
    smallBizContracts: smallBiz.length,
    averageContractSize: smallBiz.length > 0 ? smallBiz.reduce((s, a) => s + (a.amount || 0), 0) / smallBiz.length : 0
  };

  report.summary = {
    totalAwards: report.recentAwards.length,
    totalOpenOpps: report.openOpportunities.length,
    actionableContracts: report.actionableContracts.length,
    highCapability: report.actionableContracts.filter(a => a.ourCapability === 'HIGH').length
  };

  console.log(JSON.stringify(report, null, 2));
}

main().catch(e => { console.error('Error:', e.message); process.exit(1); });
