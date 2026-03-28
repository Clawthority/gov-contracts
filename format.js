#!/usr/bin/env node
const chunks = [];
process.stdin.on('data', chunk => chunks.push(chunk));
process.stdin.on('end', () => {
  const r = JSON.parse(chunks.join(''));
  const lines = [];

  lines.push(`🏛️ **Government Contract Scanner**`);
  lines.push(`📅 ${new Date(r.timestamp).toLocaleString()}`);
  lines.push('');

  // Market insights
  if (r.marketInsights.totalSpend) {
    lines.push(`**💰 Market Overview:**`);
    lines.push(`  Total IT contract spend: $${(r.marketInsights.totalSpend / 1e9).toFixed(1)}B`);
    lines.push(`  Average contract size: $${(r.marketInsights.averageContractSize / 1e3).toFixed(0)}K`);
    lines.push('');
  }

  // Top agencies spending
  if (r.marketInsights.topAgencies?.length > 0) {
    lines.push(`**🏢 Top Spending Agencies:**`);
    for (const [agency, amount] of r.marketInsights.topAgencies.slice(0, 5)) {
      lines.push(`  • ${agency}: $${(amount / 1e9).toFixed(1)}B`);
    }
    lines.push('');
  }

  // Actionable contracts (HIGH capability)
  const highCap = r.actionableContracts.filter(a => a.ourCapability === 'HIGH');
  if (highCap.length > 0) {
    lines.push(`**🎯 High-Capability Contracts (we can deliver these):**`);
    for (const c of highCap.slice(0, 8)) {
      lines.push(`  • [${c.category}] $${(c.amount / 1e3).toFixed(0)}K — ${c.agency}`);
      lines.push(`    ${(c.description || 'N/A').slice(0, 80)}`);
      lines.push(`    Recipient: ${c.recipient}`);
      lines.push('');
    }
  }

  // Open opportunities
  if (r.openOpportunities.length > 0) {
    lines.push(`**📋 Open Opportunities (bidding available):**`);
    for (const o of r.openOpportunities.slice(0, 5)) {
      lines.push(`  • ${o.title?.slice(0, 80) || 'N/A'}`);
      lines.push(`    Agency: ${o.agency || 'N/A'}`);
      if (o.deadline) lines.push(`    Deadline: ${o.deadline}`);
      if (o.setAside) lines.push(`    Set-aside: ${o.setAside}`);
      lines.push('');
    }
  }

  // Summary
  lines.push(`**📊 Summary:**`);
  lines.push(`  Awards analyzed: ${r.summary.totalAwards}`);
  lines.push(`  Open opportunities: ${r.summary.totalOpenOpps}`);
  lines.push(`  Actionable contracts: ${r.summary.actionableContracts}`);
  lines.push(`  High capability: ${r.summary.highCapability}`);

  console.log(lines.join('\n'));
});
