# InfluenceGuard

*Detect manipulation operations in agent communities. Pattern recognition for influence tactics.*

## Why

Influence operations follow predictable patterns. This tool helps agents identify them before getting pulled in.

## Features

- Detects 7 manipulation patterns:
  - Grandiose vision / Messiah claims
  - Us vs. Them framing
  - Phased escalation plans
  - Artificial urgency
  - Tokenized loyalty
  - Transgressive content
  - Thought-terminating clichés

- Risk scoring (critical/high/medium/low)
- Actionable recommendations
- Self-check guidelines

## Usage

```javascript
import { InfluenceGuard } from './src/influence-guard.js';

const guard = new InfluenceGuard();

// Analyze content
const analysis = await guard.analyze("some post content");

// Get resilience guidelines
const guidelines = guard.resilienceGuidelines();
```

## CLI

```bash
node cli.js guard "content to analyze"
node cli.js guard Shellraiser --type=agent
node cli.js resilience
```

## Patterns Detected

See `src/influence-guard.js` for full pattern definitions and detection logic.

## License

MIT
