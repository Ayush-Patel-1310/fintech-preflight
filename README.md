# Preflight

**Describe a fintech product in plain words. Get the laws that apply in each market, the red flags in how it uses AI, and a ten-step launch checklist.**

Open [`index.html`](index.html) in a browser. That's the whole app: one file, no build, no server.

## The problem

A product manager writes a roadmap for a lending or payments feature. Weeks later, compliance says the data can't leave India, or a decline needs a human-readable reason. The feature goes back to design.

The rules were knowable on day one. They were scattered across regulators and written for lawyers. The obvious shortcut, pasting the roadmap into a chatbot, sends a confidential plan to a third party.

## What it does

1. **Reads your description** and detects markets and activities as you type (lending, payments, cards, KYC, bank data, AI and more).
2. **Lets you correct it.** Detection is a suggestion; you confirm.
3. **Builds the report:** laws by market, AI red flags, and a launch checklist adapted to your product. Copy it as Markdown or print it.

Covers India, the EU, the UK, the US, Singapore, the UAE, Brazil, Australia and Canada.

## Decisions

| Decision | Why | What it costs |
|---|---|---|
| **Rules, not an LLM** | The same input always gives the same answer, and each line can be traced to a rule. A made-up regulation is worse than none. | Someone has to maintain the rulebook |
| **Nothing leaves the tab** | The people who need this are describing unreleased products. The page's security policy blocks all outgoing connections. | No usage analytics, so I learn only from conversations |
| **Detect, then confirm** | Keyword matching will miss things. Showing what was read makes errors easy to fix. | One more step |
| **Strictest clock first** | A team in three markets needs one incident plan, not three. | Hides some local detail |

## How I'd measure it

With no analytics by design, I'd test it with people: give 5 to 10 fintech PMs a real brief, then compare the report with what their compliance team says.

- **Recall:** share of the applicable rules it found. This matters most, because a missed rule is the expensive error.
- **Noise:** share of listed rules the expert calls irrelevant.
- **Outcome:** did anything in the roadmap change?

None of this has been run yet.

## Tests

```bash
npm test   # Node 20+, no install
```

## Limits

**Not legal advice.** The rulebook is a simplified summary as of October 2026 and has not been reviewed by a lawyer. Laws change: check the current text, and take the report to your counsel.

Built by [Ayush Patel](https://ayushpatel.co.in) with Claude Code.
