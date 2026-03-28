#!/usr/bin/env node
/**
 * Canadian Government Contract Scanner
 * Parses CanadaBuys markdown output for IT/software tenders
 */

const fs = require('fs');

// Parse tenders from markdown-format text (as returned by web_fetch)
function parseTenders(text) {
  const tenders = [];
  const lines = text.split('\n').map(l => l.trim()).filter(l => l);
  
  for (let i = 0; i < lines.length; i++) {
    // Match tender links: [Title](/en/tender-opportunities/tender-notice/ID)
    const linkMatch = lines[i].match(/\[([^\]]+)\]\(\/en\/tender-opportunities\/tender-notice\/([^)]+)\)/);
    if (linkMatch) {
      const title = linkMatch[1];
      const id = linkMatch[2];
      
      // Next lines: type, posted date, deadline date, organization
      const type = (lines[i+1] || '').replace(/Amended/i, '').trim();
      const posted = (lines[i+2] || '').replace(/Amended/i, '').trim();
      const deadline = (lines[i+3] || '').replace(/Amended/i, '').trim();
      const organization = (lines[i+4] || '').trim();
      
      tenders.push({
        title, id, type, posted, deadline, organization,
        url: `https://canadabuys.canada.ca/en/tender-opportunities/tender-notice/${id}`
      });
    }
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
    'THS', 'TSPS', 'informatics', 'computer', 'technology'
  ];
  
  return tenders.filter(t => {
    const text = `${t.title} ${t.type} ${t.organization}`.toLowerCase();
    return itKeywords.some(k => text.includes(k.toLowerCase()));
  });
}

// Main: read from stdin or file
const input = fs.readFileSync('/dev/stdin', 'utf-8');
const text = input.replace(/<<<EXTERNAL_UNTRUSTED_CONTENT[^>]*>>>/g, '')
                  .replace(/<<<EXTERNAL_UNTRUSTED_CONTENT[^>]*$/g, '')
                  .replace(/SECURITY NOTICE:[\s\S]*?---\n/g, '');

const allTenders = parseTenders(text);
const itTenders = filterIT(allTenders);

const report = {
  timestamp: new Date().toISOString(),
  source: 'CanadaBuys',
  allTenders,
  itTenders,
  summary: {
    total: allTenders.length,
    it: itTenders.length,
    byType: {}
  }
};

for (const t of allTenders) {
  report.summary.byType[t.type] = (report.summary.byType[t.type] || 0) + 1;
}

console.log(JSON.stringify(report, null, 2));
