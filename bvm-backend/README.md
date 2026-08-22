# BVM Associates — Document Drafter Backend

Internal backend for the notice/plaint drafting tool. Local embeddings +
local vector store + template-enforced structure + LLM drafting.

## Architecture

```
data/raw-samples/<notice|plaint>/<matter-type>/*.docx
        │
        ▼  (npm run ingest)
   parse → chunk → redact → embed (local model) → store (local JSON)
                                                          │
New case facts (from the Angular form)                   │
        │                                                 │
        ▼  embed → retrieve top matches ◄──────────────────┘
   combine with fixed template + facts
        │
        ▼
   Anthropic API drafts the document
        │
        ▼
   returned to frontend for review
```

Only the final drafting step sends anything off this machine, and it
sends case facts + a handful of retrieved clause snippets — never raw
uploaded sample documents.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Copy the environment template and fill it in:
   ```
   cp .env.example .env
   ```
   - Generate `JWT_SECRET`: `openssl rand -hex 32`
   - Generate `ADVOCATE_PASSWORD_HASH`:
     ```
     node -e "console.log(require('bcryptjs').hashSync('choose-a-password', 10))"
     ```
   - Add your `ANTHROPIC_API_KEY` (get one from the Anthropic Console).

3. Add sample documents for ingestion, organised like:
   ```
   data/raw-samples/notice/tenancy/sample1.docx
   data/raw-samples/notice/money-recovery/sample2.docx
   data/raw-samples/plaint/other-civil/sample3.docx
   ```
   Valid matter-type folder names: `money-recovery`, `cheque-bounce`,
   `tenancy`, `employment`, `consumer`, `other-civil`.

4. Run ingestion (does this once per new batch of samples added):
   ```
   npm run ingest
   ```
   This parses, chunks, redacts, embeds, and stores each document. The
   first run will download the local embedding model (a few hundred MB,
   one-time, then cached).

5. Start the server:
   ```
   npm run dev
   ```
   Runs on `http://127.0.0.1:4000`, bound to localhost only.

## API

- `POST /api/auth/login` — `{ username, password }` → sets a session cookie
- `POST /api/auth/logout`
- `POST /api/draft` (requires session) — body:
  ```json
  {
    "documentType": "notice",
    "matterType": "tenancy",
    "facts": {
      "senderName": "...",
      "recipientName": "...",
      "facts": "...",
      "demand": "...",
      "daysToComply": "15"
    }
  }
  ```
  Returns the drafted text, which past clauses were used as reference,
  and any required fields that were left blank.

## Security notes

- The server binds to `127.0.0.1` only — not reachable from other
  devices unless you deliberately change that in `server.ts`.
- CORS is restricted to `ALLOWED_ORIGIN` in `.env` — set this to your
  actual Angular dev/production URL, never `*`.
- `data/` is fully gitignored except empty `.gitkeep` placeholders —
  raw samples, processed chunks, and the vector store never get
  committed.
- There is one account, set once via `.env` — no signup flow, no
  password reset flow, deliberately.
- If you ever deploy this somewhere other than your dad's own machine
  (a shared server, a cloud VM), revisit the localhost-binding and
  encryption-at-rest assumptions above — they're sized for a
  single-machine, single-user setup.

## Extending the frontend integration

The Angular `draft.service.ts` currently drafts locally with a fixed
JS template. Point it at this backend instead:

```typescript
constructor(private http: HttpClient) {}

draftNotice(fields: NoticeFields) {
  return this.http.post<DraftResponse>(
    'http://127.0.0.1:4000/api/draft',
    { documentType: 'notice', matterType: 'other-civil', facts: fields },
    { withCredentials: true }
  );
}
```
