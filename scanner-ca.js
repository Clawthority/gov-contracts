#!/usr/bin/env node
/**
 * Canadian Government Contract Scanner
 * Uses CanadaBuys web data
 */

const https = require('https');

function httpReq(url) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = https.request({
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GovScanner/1.0)' },
      timeout: 15000
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
    req.end();
  });
}

function parseTendersFromHTML(html) {
  const tenders = [];
  
  // Extract links to tender notices with their surrounding context
  const linkRegex = /<a[^>]*href="\/en\/tender-opportunities\/tender-notice\/([^"]+)"[^>]*>([^<]+)<\/a>/gi;
  let match;
  
  while ((match = linkRegex.exec(html)) !== null) {
    const id = match[1];
    const title = match[2].trim();
    
    // Get surrounding context (200 chars after the link)
    const contextStart = match.index + match[0].length;
    const context = html.slice(contextStart, contextStart + 500);
    
    // Extract type
    const typeMatch = context.match(/(Services|Goods|Construction)/i);
    const type = typeMatch ? typeMatch[1] : 'Unknown';
    
    // Extract dates
    const dateRegex = /(\d{4}\/\d{2}\/\d{2})/g;
    const dates = [];
    let dateMatch;
    while ((dateMatch = dateRegex.exec(context)) !== null) {
      dates.push(dateMatch[1]);
    }
    
    // Extract organization
    const orgPatterns = [
      /Department of[^<]+/,
      /Shared Services[^<]+/,
      /Canadian[^<]+/,
      /City of[^<]+/,
      /Municipality[^<]+/,
      /\w+ Regional[^<]*/
    ];
    
    let org = '';
    for (const p of orgPatterns) {
      const orgMatch = context.match(p);
      if (orgMatch) { org = orgMatch[0].replace(/<[^>]+>/g, '').trim(); break; }
    }
    
    tenders.push({
      id,
      title,
      type,
      posted: dates[0] || '',
      deadline: dates[1] || '',
      organization: org,
      url: `https://canadabuys.canada.ca/en/tender-opportunities/tender-notice/${id}`
    });
  }
  
  return tenders;
}

function filterIT(tenders) {
  const itKeywords = [
    'software', 'information technology', 'IT ', 'web', 'digital',
    'data', 'cyber', 'cloud', 'application', 'system', 'database',
    'developer', 'programmer', 'analyst', 'automation', 'artificial',
    'machine learning', 'network', 'security', 'help desk',
    'support service', 'consultant', 'architect', 'business analyst',
    'THS', 'TSPS', 'informatics', 'computer'
  ];
  
  return tenders.filter(t => {
    const text = `${t.title} ${t.type} ${t.organization}`.toLowerCase();
    return itKeywords.some(k => text.includes(k.toLowerCase()));
  });
}

async function main() {
  const report = {
    timestamp: new Date().toISOString(),
    source: 'CanadaBuys',
    allTenders: [],
    itTenders: [],
    summary: {}
  };

  console.error('Fetching CanadaBuys...');
  
  try {
    const res = await httpReq('https://canadabuys.canada.ca/en/tender-opportunities');
    
    if (res.status === 200) {
      report.allTenders = parseTendersFromHTML(res.body);
      report.itTenders = filterIT(report.allTenders);
      
      report.summary = {
        total: report.allTenders.length,
        it: report.itTenders.length,
        byType: {}
      };
      
      for (const t of report.allTenders) {
        report.summary.byType[t.type] = (report.summary.byType[t.type] || 0) + 1;
      }
    }
  } catch(e) {
    console.error('Error:', e.message);
  }

  console.log(JSON.stringify(report, null, 2));
}

main();
