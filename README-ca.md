# 🇨🇦 Canadian Government Contract Scanner

Monitors CanadaBuys (canadabuys.canada.ca) for IT/software/data tenders that small businesses can bid on.

## What It Finds

- **IT/Software tenders** — Application support, business analysis, systems design
- **Professional services** — Consulting, advisory, technical services
- **Government departments** — SSC, DND, Public Works, Global Affairs, and more

## Canadian Procurement Sources

| Source | URL | Notes |
|--------|-----|-------|
| CanadaBuys | canadabuys.canada.ca | Federal tenders (free) |
| MERX | merx.com | Broader coverage (some paid) |
| Biddingo | biddingo.com | Ontario procurement |
| SEAO | seao.gouv.qc.ca | Quebec procurement (French) |

## Key Contract Types for IT

| Code | Name | Typical Value |
|------|------|---------------|
| TSPS | Task and Solutions Professional Services | $50K-$5M |
| THS | Temporary Help Services | $25K-$500K |
| TBIPS | Task-Based Informatics Professional Services | $100K-$10M |
| SBIPS | Solutions-Based Informatics Professional Services | $500K-$50M |

## Who It's For

- **Solo developers & small IT firms** — Find TSPS/THS contracts sized for individual contributors and small teams.
- **Government consultants** — Track which departments are buying what you sell, and at what price points.
- **Subcontractors** — Identify prime contractors winning awards, then pitch yourself for subcontracting roles.
- **Quebec & Ontario firms** — Provincial procurement via SEAO and Biddingo alongside federal tenders.
- **Bilingual teams** — Federal contracts often require English and French — a competitive advantage for Canadian firms.

## Revenue Opportunities

1. **Bid on TSPS/THS contracts** — Business analysts, developers, project managers
2. **Subcontract to primes** — Large contracts require small business participation
3. **Standing Offers** — Get on pre-qualified supplier lists
4. **Sell intelligence** — Alert other businesses about relevant tenders

## Quick Start

```bash
npm install
# Fetch and filter IT tenders
node scanner-ca.js | node format.js
```

## License

MIT
