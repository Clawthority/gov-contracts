# 🏛️ Government Contract Scanner

**The intelligence engine that monitors US federal contracts for IT, software, and data opportunities — so small businesses can bid on work that actually fits.**

The federal government spends $700B+ on contracts annually. Small business set-asides carve out billions specifically for companies under 500 employees. But finding the right opportunities buried in SAM.gov and USAspending.gov is a full-time job. Gov Contract Scanner automates that hunt: it pulls awards, matches open solicitations to your capabilities, and surfaces market insights — so you spend time writing proposals, not searching databases.

Works as a CLI pipeline or API. Feed it NAICS codes and keywords, get back actionable opportunities ranked by fit.

## How It Works

```
1. Define your capabilities (NAICS codes, keywords, agency preferences)
2. Scanner pulls recent awards from USAspending.gov
3. Cross-references open solicitations from SAM.gov
4. Matches opportunities to your capability profile
5. Surfaces ranked contracts with deadlines, award amounts, and agency details
```

## What It Finds

- **Recent awards** — What agencies are buying, who's winning, how much
- **Open opportunities** — Current solicitations on SAM.gov
- **Actionable contracts** — Matches to your capabilities
- **Market insights** — Top spending agencies, average contract sizes, trending NAICS codes

## Who It's For

- **Solo developers & small teams** — Find contracts sized for you. Small business set-asides level the playing field.
- **IT service firms** — Track which agencies buy what you sell, and at what price points.
- **Government consultants** — Curate contract alerts for clients. Sell intelligence, not just labor.
- **Subcontractors** — Identify prime contractors winning awards, then pitch yourself as a subcontractor.
- **Grant seekers** — Monitor federal grants alongside contracts for a complete funding picture.

## Data Sources

| Source | What It Provides |
|--------|-----------------|
| [USAspending.gov](https://usaspending.gov) | Award history, spending patterns, agency breakdowns |
| [SAM.gov](https://sam.gov) | Open solicitations, contract opportunities, entity registration |
| [Grants.gov](https://grants.gov) | Federal grants across all agencies |

## Quick Start

```bash
npm install

# Scan for recent IT contract awards
node scanner.js awards | node format.js

# Find open solicitations matching your capabilities
node scanner.js opportunities | node format.js

# Run full pipeline (awards + opportunities + insights)
node scanner.js pipeline | node format.js
```

## Key NAICS Codes

| Code | Category | Typical Contract Size |
|------|----------|---------------------|
| 541511 | Custom Computer Programming | $50K – $5M |
| 541512 | Computer Systems Design | $100K – $10M |
| 541519 | Other Computer Related Services | $25K – $2M |
| 511210 | Software Publishers | $50K – $3M |
| 518210 | Data Processing / Hosting | $100K – $5M |

## Configuration

Edit `config.json` to customize your capability profile:

```json
{
  "naics": ["541511", "541512", "541519"],
  "keywords": ["software", "cloud", "data analytics"],
  "agencies": ["DOD", "DHS", "GSA"],
  "maxAwardAge": 90,
  "minAmount": 50000,
  "setAside": ["Small Business", "8(a)"]
}
```

| Setting | Purpose | Default |
|---------|---------|---------|
| `naics` | NAICS codes to match against | All IT codes |
| `keywords` | Search terms for solicitations | `[]` |
| `agencies` | Filter by agency | All agencies |
| `maxAwardAge` | Only awards within N days | 90 |
| `minAmount` | Minimum contract value | 0 |
| `setAside` | Set-aside categories to prioritize | All |

## Revenue Model

Government IT contracts range from $10K to $10M+. Small business set-asides mean solo developers and small teams can compete.

**How to monetize:**
1. **Bid directly** — Register on SAM.gov, bid on contracts matching your skills
2. **Subcontract** — Partner with larger firms as a subcontractor
3. **Sell the intelligence** — Other businesses pay for curated contract alerts ($50-500/month per subscriber)
4. **Consulting** — Help small businesses navigate government procurement ($100-300/hour)

## Market Opportunity

- **$700B+** in annual federal contract spending
- **~23%** of prime contract dollars reserved for small businesses ($160B+ annually)
- **$250K** — Average small business IT contract award
- **5,000+** new IT-related solicitations posted on SAM.gov monthly
- Small businesses win **30%+** of all federal IT contracts

## Commands

| Command | What it does |
|---------|-------------|
| `scanner.js awards` | Pull recent contract awards from USAspending.gov |
| `scanner.js opportunities` | Find open solicitations matching your capabilities |
| `scanner.js pipeline` | Run full pipeline (awards + opportunities + insights) |
| `scanner.js insights` | Market analysis — top agencies, trending NAICS, avg contract sizes |
| `scanner.js agencies` | List agencies with active IT spending |
| `format.js` | Render JSONL output as readable terminal or Telegram messages |

## Related Products

- **[Scam Academy](../scam-academy)** — Learn to spot scams with interactive simulations
- **[Scam Shield](../scam-shield)** — Check suspicious messages, links, and crypto addresses

## License

MIT
