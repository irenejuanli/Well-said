# Back-end plan (steps 1–3 done and deployed; D39; details in `worker/README.md`)

Goal: feedback (and later natural voices) for users without their own API key, at a cost the owner controls.

## Shape

```
browser ── POST /feedback {mode, question, transcript, secs, lim, lang} ──▶ Cloudflare Worker
           Worker builds the fixed prompt (same contract as prompt()) ──▶ Claude API ──▶ feedback text
browser ── POST /speak {text, voice} ──▶ Worker ──▶ cloud TTS (e.g. Google Cloud) ──▶ audio (cached by hash)
```

The Claude API has no text-to-speech, so voices need a second provider.

## Safety

- Keys only in Worker secrets (`wrangler secret put ANTHROPIC_API_KEY`).
- The Worker accepts question + transcript, never a free-form prompt.
- Limits: transcript length, requests per IP per day (e.g. 10 feedback, 50 speak), origin check (helps, not sufficient).
- Spending caps and budget alerts at Anthropic and the TTS provider; a dedicated key for this site.
- Front end keeps the "Copy prompt" path working if the Worker is down.

## Cost notes (checked Dec 2026; verify before relying)

- A 90-second answer is about 190 words, ~1,100 characters.
- Google Cloud TTS: Neural2 and Chirp 3 HD each include 1M free characters a month (~900 such answers); then about $16 and $30 per 1M characters. Caching audio avoids paying for replays.
- Claude feedback is billed per token; check current prices in the Anthropic console.

## Learning steps

1. Cloudflare account; deploy a hello-world Worker.
2. `/feedback` with the key in secrets.
3. Front end calls the Worker; no user key needed.
4. Rate limits and origin check.
5. `/speak` with caching.
6. Caps, alerts, README section on costs.

Later, if users want sync: Supabase (auth + database) with Google sign-in, privacy policy, account deletion.
