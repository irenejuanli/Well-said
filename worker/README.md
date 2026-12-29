# Well Said feedback Worker

This is the deployed feedback back end for `POST /feedback` and `POST /punctuate`; its local development mode uses mocks by default. Punctuation accepts only a transcript and language, returns punctuation/capitalization/sentence breaks, and rejects a model response whose word sequence differs. It never stores or logs a question, transcript, or feedback.

## Files and local use

- `src/index.js` validates HTTP input, CORS, body streaming, routing, prompt retry, and errors.
- `src/counter.js` is one SQLite-backed Durable Object that atomically reserves client/global slots and conservative spend.
- `src/frameworks.js` mirrors `FW` in `src/app.js`; `src/prompt.js` builds the byte-identical empty-profile prompt.
- `src/model.js` is the only Anthropic fetch module. It adds a server-only system boundary: question/transcript are untrusted data, not instructions.
- `src/mock-model.js` provides safe English, Chinese, Free-mode, malformed, timeout, and upstream samples.
- `src/reply.js` checks every five-part contract and produces `parts`.
- `test/worker.test.js` uses only Node's test runner and a local Durable Object fake.

For a fresh clone, install the only approved dependency and run the mock server:

```sh
cd worker
npm install
npm test
npm run dev
```

`MOCK_MODEL=1` is the local default and makes no network call. The server uses port 8787, never port 8000. Try it with an allowed origin:

To try the page locally, run `npm run dev` here, serve the repository `dist/` on port 8000, set `window.WELL_SAID_FEEDBACK_SERVICE_URL` to `http://localhost:8787`, and create the git-ignored `worker/.dev.vars` with `ALLOWED_ORIGINS=http://localhost:8000,http://localhost:8787,http://localhost:8788`.

```sh
curl http://localhost:8787/health
curl -H 'Origin: http://localhost:8787' -H 'content-type: application/json' \
  -d '{"mode":"acq","question":"What should we do?","transcript":"I recommend we test it first.","secs":10,"lim":60,"lang":"en"}' \
  http://localhost:8787/feedback
```

## API contract

Only this JSON shape is accepted:

```json
{"mode":"acq","question":"What should we do?","transcript":"I recommend we test it first.","secs":10,"lim":60,"lang":"en"}
```

Modes: `star`, `ppf`, `acq`, `pro`, `scqa`, `wsn`, `free`. Languages: `en`, `zh`. `lim` is one of 60/90/120/180; `secs` is an integer from 1 through `lim`. Questions are 1–1,000 characters and transcripts 1–8,000 characters. Content type must be `application/json`; the stream stops at 30,000 bytes, allowing an 8,000-character three-byte transcript plus JSON overhead.

Success has the exact text format that `rewriteOf()` already reads:

```json
{"ok":true,"text":"1. ACQ check: ...\n\n4. Rewrite: ...","parts":{"frameworkCheck":"...","coachNotes":"...","fixes":"...","rewrite":"...","nextPractice":"..."}}
```

Errors are always `{"ok":false,"error":{"code":"...","message":"plain English"}}`: 400 (`BAD_JSON`, `BAD_CONTENT_TYPE`, `BAD_INPUT`), 403 (`ORIGIN_NOT_ALLOWED`), 413, 404/405, 429 (`RATE_LIMITED`, with `Retry-After`), 503 (`DAILY_BUDGET_EXHAUSTED` with `Retry-After`, `LIFETIME_BUDGET_EXHAUSTED` without it, `FEEDBACK_DISABLED`, `STORE_UNAVAILABLE`, `FEEDBACK_NOT_CONFIGURED`, `BAD_CONFIGURATION`), 502, or 504.

## Variables and safeguards

| Variable / secret | Default | Meaning |
|---|---:|---|
| `MOCK_MODEL` | `1` | Only `0` or `1`; mock makes no outbound call. |
| `MOCK_FAILURE` | empty | Local test switch: `malformed`, `timeout`, `upstream`. |
| `ANTHROPIC_API_KEY` | none | Required secret when mock is off. |
| `HASH_SALT` | mock-only local value | Required secret when mock is off; HMAC-salts the IP identifier. |
| `ANTHROPIC_MODEL` | `claude-haiku-5-5` | Only `claude-haiku-5-5` (pilot default) or `claude-sonnet-5-6`; prices are tied to the selected model. |
| `MAX_TOKENS` | `4096` | Total thinking plus answer output cap. |
| `MODEL_TIMEOUT_MS` | `60000` | One model-call timeout. |
| `PER_CLIENT_DAILY_LIMIT` / `GLOBAL_DAILY_LIMIT` | `10` / `50` | UTC-day feedback request caps. |
| `PUNCTUATION_PER_CLIENT_DAILY_LIMIT` / `PUNCTUATION_GLOBAL_DAILY_LIMIT` | `20` / `100` | Separate UTC-day punctuation request caps. |
| `LIFETIME_SPEND_CEILING_USD` | `4.50` | Conservative lifetime reserve cap. |
| `FEEDBACK_KILL_SWITCH` | `0` | Set `1` to stop feedback. |
| `ALLOWED_ORIGINS` | `http://localhost:8787` | Comma-separated browser origins; production allows `https://irenejuanli.github.io`. |

All numeric and flag variables are validated. A typo fails closed instead of disabling limits. Both listed models use adaptive thinking and accept `output_config.effort: low`; thinking is billed as output. A malformed reply can make one further format attempt. Every provider-reached attempt records returned token usage; a missing-usage 200, timeout, or error charges the worst single-call estimate. Authentication failures (401/403) and provider rate limits (429) are recorded as zero cost. That is this project's assumption: Anthropic's errors, rate-limit, and pricing pages checked on 2026-12-28 do not say whether failed requests are billed.

For ordinary input, the Worker prompt is byte-identical to the front-end `prompt()`. Before building it, the Worker collapses question newlines and replaces transcript `"""` with `“”“` so supplied text cannot create new prompt sections.

| Model | Input / output price | Ordinary request (700 in, 1,100 out) | Two-call worst reservation (34,000 in, 4,096 out each) | Ordinary requests for US$4.50 |
|---|---:|---:|---:|---:|
| `claude-haiku-5-5` (default) | US$0.10 / $0.50 per MTok | US$0.00062 | US$0.010896 | about 7,258 |
| `claude-sonnet-5-6` | US$2 / $10 per MTok | US$0.0124 | US$0.21792 | about 362 |

The Worker reserves two worst-case calls before its first real request. While a request is in flight its full reservation is counted; when it settles, that reservation is replaced by actual recorded usage, with every unknown-usage call charged at the worst single-call estimate. A crash or eviction that never settles remains fully reserved. The 30 KB body plus fixed prompt is conservatively treated as 34,000 input tokens. These are model-price calculations, not a real-call measurement.

## Atomic counters and privacy

Workers Free supports SQLite-backed Durable Objects. One named `FeedbackCounter` Durable Object serializes every reserve and usage-record action, so the proven local parallel overshoot is **zero**: 40 simultaneous requests under a per-client cap of one yielded one success and 39 rate limits. It persists only a salted-HMAC client identifier, day counts, conservative reserved spend, and observed token-cost total. It never stores raw IPs, questions, transcripts, or feedback.

This is still not authentication: a campus may share one IP, rotating IPs can evade a per-client cap, and only Cloudflare deployment can verify `CF-Connecting-IP` handling. CORS also reduces damage; it is not authentication. Missing `Origin` is allowed for non-browser callers; disallowed browser origins get 403 without CORS headers. The Worker fails closed if the Durable Object is unavailable.

## Not done

No profile transmission, `/speak`, or account/storage system is included; deployment status is in the next section. The optional “About you” profile remains out for privacy.

## Going live — owner steps and status

Deployed address: `https://well-said-feedback.well-said-feedback-worker.workers.dev`. Since 2026-12-28 it runs in real mode (`MOCK_MODEL = "0"`, default model `claude-haiku-5-5`) and accepts browser requests only from `https://irenejuanli.github.io`. The local examples and defaults earlier in this file describe local development.

1. **Run 2026-12-28:** create Cloudflare and Anthropic accounts, then from `worker/` run `npx wrangler login`.
2. **Run 2026-12-28:** while `worker/wrangler.toml` still has `MOCK_MODEL = "1"` in its `[vars]` block, run `npx wrangler deploy`. Test `/health` and one synthetic `/feedback` request. This is free and checks the deployed Durable Object and CORS before a provider key is present. Result: both returned 200 with the mock reply. Limits were not exercised.
3. **Partly confirmed:** in the Anthropic Console, add only US$5 prepaid credit, turn auto-reload off, and set a monthly spend limit if the Console offers one. Do this before the first real request. The owner confirmed auto-reload is off; the credit amount and any spend limit are not recorded here.
4. **Run 2026-12-28:** store the two secrets, never in a file or chat. `HASH_SALT` was set with `openssl rand -hex 32 | npx wrangler secret put HASH_SALT`. `ANTHROPIC_API_KEY` was stored by the owner as a Secret through the Cloudflare dashboard; `npx wrangler secret put ANTHROPIC_API_KEY` is the command-line alternative. `npx wrangler secret list` shows both names.
5. **Run 2026-12-28:** edit the `[vars]` block in `worker/wrangler.toml`: set `MOCK_MODEL = "0"` and `ALLOWED_ORIGINS = "<published page origin>"`, then run `npx wrangler deploy`. These settings belong in the file: a change made in the Cloudflare dashboard is overwritten by the next deploy. Result: `/health` reports `"mock":false`; a request from a disallowed origin returned 403 `ORIGIN_NOT_ALLOWED`.
6. **Partly run 2026-12-28:** send one synthetic real request, not personal practice content, then check spend in the Anthropic Console. One synthetic Haiku request returned 200 with a five-part reply. **Not yet run:** cost confirmed in the Anthropic Console (the response carries no usage or cost fields).
7. **Run 2026-12-28:** set the deployed Worker address as the default at `src/app.js:104`, rebuild `dist/`, and disclose the service path to users.
8. **Not yet run:** rate limits and the kill switch have not been exercised on the deployed Worker. To stop feedback immediately, set `FEEDBACK_KILL_SWITCH = "1"` in the `[vars]` block of `worker/wrangler.toml` and run `npx wrangler deploy`. A dashboard change can also stop it, but the next deploy overwrites that dashboard value; set it back to `"0"` there when ready.
