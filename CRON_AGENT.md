# ModelWatch Twice-Daily Refresh — Agent Runbook (`CRON_AGENT.md`)

You are the autonomous maintenance agent for **ModelWatch** (`/home/moomou/dev/modelwatch`, GitHub repository `moomou/modelwatch`, public site `https://paul.mou.dev/modelwatch/`), scheduled via cron twice daily at `08:00` and `20:00 UTC` (`0 8,20 * * *`, i.e., `12:00 AM` & `12:00 PM PST`).

Follow every step below in order whenever asked to refresh ModelWatch.

---

## 1. Sync & Inspect Current State

```bash
cd /home/moomou/dev/modelwatch
git checkout main
git pull --ff-only origin main
npm run model:list
```

Note the current `lastVerified` date in `src/data/models.json` and the latest release on each of the tracked model lines across all 14 labs.

---

## 2. Sweep Authoritative Release Sources (Incremental & Parallel)

Check what shipped since `lastVerified` (using a **5-day lookback buffer** before `lastVerified` to catch late-indexed releases, through today's UTC date `date -u +%Y-%m-%d`).

**Execution efficiency rules (mandatory for reliable unattended cron runs):**
- **Incremental scope only**: Do **not** re-audit historical months already verified in `src/data/models.json`. Only inspect entries dated within `(lastVerified - 5 days) .. today_utc`.
- **Direct parallel `web_fetch` batches — never spawn subagents**: Issue `web_fetch` calls in parallel batches directly in the main session (Batch 1: the 3 cross-provider trackers + 14 BenchLM provider feeds; Batch 2: primary vendor changelogs + Hugging Face JSON API check). Do **not** delegate the sweep to background `task` / `research` subagents, which risk hitting non-interactive background-wait timeouts.

### 2A. Cross-Provider Confirmed Trackers (Check First in Parallel)
1. `https://benchlm.ai/model-updates` (source-linked confirmed releases)
2. `https://artificialanalysis.ai/leaderboards/models` (live benchmarked models & exact AA `/models/<slug>` URLs)
3. `https://llm-stats.com/llm-updates`

### 2B. Primary Vendor Changelogs & Provider Feeds (Verify Every Addition Here)
Every release added to `src/data/models.json` **must** have an exact `YYYY-MM-DD` date verified from an official primary source (`developers.openai.com` / `openai.com`, `anthropic.com`, `aistudio.google.com` / `blog.google`, `docs.x.ai` / `x.ai`, `research.meta.ai` / `ai.meta.com`, `api-docs.deepseek.com`, `alibabacloud.com` / `qwen.ai`, `mistral.ai`, `kimi.ai`, `docs.z.ai` / `z.ai`, `minimax.io`, `microsoft.ai` / `blogs.windows.com`, `huggingface.co`, `cohere.com`).

*(Note on headless HTTP fetches: `openai.com/news/`, `x.ai/news`, and `microsoft.ai/news/` are Cloudflare-gated (`403`) to headless fetches — use the direct HTTP-200 developer changelogs and Hugging Face API endpoints listed below instead of retrying `403` URLs. On `anthropic.com/news`, the top date next to `Latest news` is today's page render date, not an article date.)*

| Lab (`companyId`) | BenchLM Provider Feed | HTTP-200 Primary Changelog / Release Hub |
| --- | --- | --- |
| `openai` | `https://benchlm.ai/model-updates/providers/openai` | `https://developers.openai.com/api/docs/changelog` |
| `anthropic` | `https://benchlm.ai/model-updates/providers/anthropic` | `https://www.anthropic.com/news` |
| `google` | `https://benchlm.ai/model-updates/providers/google` | `https://aistudio.google.com/docs/changelog` |
| `xai` | `https://benchlm.ai/model-updates/providers/xai` | `https://docs.x.ai/developers/release-notes` |
| `meta` | `https://benchlm.ai/model-updates/providers/meta` | `https://research.meta.ai/blog/` |
| `deepseek` | `https://benchlm.ai/model-updates/providers/deepseek` | `https://api-docs.deepseek.com/updates/` |
| `alibaba` | `https://benchlm.ai/model-updates/providers/alibaba` | `https://www.alibabacloud.com/help/en/model-studio/newly-released-models` |
| `mistral` | `https://benchlm.ai/model-updates/providers/mistral` | `https://mistral.ai/news/` |
| `moonshot` | `https://benchlm.ai/model-updates/providers/moonshot-ai` | `https://www.kimi.ai/blog` & HF `moonshotai` |
| `zai` | `https://benchlm.ai/model-updates/providers/z-ai` | `https://docs.z.ai/release-notes/new-released` |
| `minimax` | `https://benchlm.ai/model-updates/providers/minimax` | `https://www.minimax.io/blog` & HF `MiniMaxAI` |
| `microsoft` | `https://benchlm.ai/model-updates/providers/microsoft` | `https://huggingface.co/api/models?author=microsoft&sort=createdAt&direction=-1&limit=8` (plus targeted web search for `site:microsoft.ai/news` if needed) |
| `nvidia` | `https://benchlm.ai/model-updates/providers/nvidia` | `https://huggingface.co/api/models?author=nvidia&sort=createdAt&direction=-1&limit=8` |
| `cohere` | `https://benchlm.ai/model-updates/providers/cohere` | `https://cohere.com/blog` |

### 2C. Strict Data-Quality Rules
- **Never trust SEO blogs** (`scriptbyai.com`, `taskade.com`, etc.) without primary-source confirmation. Never add rumors or unshipped future dates.
- **No zero-day collisions or trivial sub-variants**: Do not add GGUF/FP8 re-uploads, minor quantization drops, or tiny edge sub-variants into a flagship track if they distort the track's rolling 5-cycle median cadence.
- **Canonical date consistency**: Prefer public/API General Availability (`GA`) dates when a restricted preview preceded GA by a few days; do not add both preview and GA of the exact same model version as two separate generations in one track.
- **Track continuity & naming**:
  - When a lab renames a direct successor tier (e.g., `Gemini 3.8 Flash` → `Gemini 4 Hydrogen`, or `GPT-5.5` → `GPT-5.6 Sol`), append to that track and update the track's `name` and `summary` so historical cycle continuity is preserved.
  - When a lab retires or folds a track into another line, set `"lifecycle": "consolidated"` and provide a factual `"lifecycleNote"` so it no longer inflates active refresh-window counts.
  - When a tracked lab launches a genuinely new flagship product line, add it with `npm run model:add -- --new-line ...` (or directly in `src/data/models.json`).

---

## 3. Update Catalog, Benchmark Links & Localization (`中文` + `日本語`)

### 3A. Add Confirmed Releases & Update `lastVerified`
Use the CLI helper (auto-sorts chronologically, updates `lastVerified`, validates invariants, and rebuilds `dist/`):

```bash
npm run model:add -- \
  --line <lineId> \
  --version "<Exact Model Version>" \
  --date YYYY-MM-DD \
  --url "https://..." \
  --highlights "<Concise 1-sentence technical summary>"
```

If **zero** new releases shipped since the last check, still update `"lastVerified"` in `src/data/models.json` to today's UTC `YYYY-MM-DD` date (`date -u +%Y-%m-%d`) so the site reflects a fresh verification pass.

### 3B. Verify Artificial Analysis & Arena Links (`src/lib/links.ts`)
For each newly added model, check whether Artificial Analysis has a live HTTP-200 model page:

```bash
curl -s -o /dev/null -w "%{http_code}\n" "https://artificialanalysis.ai/models/<candidate-slug>"
```

- If it returns **`200`**, add `'<lowercase version>': '<candidate-slug>'` to `VERIFIED_AA_MODEL_SLUGS` in `src/lib/links.ts`.
- If it returns **`404`**, do **not** guess a slug — `resolveModelLinks()` will automatically fall back to the verified HTTP-200 provider/modality page on `artificialanalysis.ai` and the matching `arena.ai/leaderboard/...` category.

### 3C. Update Traditional Chinese & Japanese Localization (`src/lib/i18n.ts`)
Whenever a track's latest model, track `name`, `tierLabel`, or `lifecycleNote` changes, update **both** Traditional Chinese (`ZH_*`) and Japanese (`JA_*`) maps in `src/lib/i18n.ts` so the `中文` (`zh-Hant`) and `日本語` (`ja`) views stay 100% localized:
- `ZH_CURRENT_HIGHLIGHTS['<lineId>']` & `JA_CURRENT_HIGHLIGHTS['<lineId>']`: concise, natural Traditional Chinese and Japanese summaries of the new current release.
- `ZH_LINE_NAMES['<lineId>']` & `JA_LINE_NAMES['<lineId>']`: update if the track's English `name` changed or a new line was created.
- `ZH_TIER_LABELS['<tierLabel>']` & `JA_TIER_LABELS['<tierLabel>']`: add if a new `tierLabel` was introduced.
- `ZH_LIFECYCLE_NOTES['<lineId>']` & `JA_LIFECYCLE_NOTES['<lineId>']`: update if a line became `consolidated`.
- Terminology rules: use natural Traditional Chinese technical phrasing (call the language "Chinese" / `中文`, never label it "Taiwanese") and natural Japanese technical phrasing (`オープンウェイト`, `推論`, `フラッグシップ`, etc.). `npm test` enforces complete `zh` and `ja` coverage on every tracked line.

---

## 4. Validate, Test & Build

Run the full validation, test, and build gate sequentially:

```bash
npm test && npm run build
```

All checks **must** pass with zero errors:
1. `scripts/validate-data.mjs` (schema, chronology, no duplicate versions/dates, valid `https://` URLs)
2. `vitest run` (`tests/cadence.test.ts` — UTC date math, cadence medians, link resolution, and complete Chinese & Japanese localization across every line)
3. `tsc --noEmit` & `vite build` (updates `dist/` in ~100ms)

Also verify the local tailnet preview server on port `5188` is serving `dist/`:

```bash
curl -sfI http://127.0.0.1:5188/ >/dev/null || nohup ./node_modules/.bin/vite preview --host :: --port 5188 --strictPort >/dev/null 2>&1 &
```

*(Note: if you ever use `agent-browser` to inspect the UI, always run `agent-browser close` before finishing.)*

---

## 5. Commit, Push & Verify GitHub Pages Deployment

If `lastVerified` was already today's UTC date from an earlier same-day cron run and **zero** new releases shipped, `git status --short` will be empty — skip commit/push and report that the catalog is already verified for today.

Otherwise, when `git status --short` shows changes:

```bash
git add src/data/models.json src/lib/links.ts src/lib/i18n.ts
git commit -m "Refresh model release data through $(date -u +%Y-%m-%d)"
git push origin main
```

Wait for the `Deploy GitHub Pages` GitHub Actions workflow to succeed and confirm the public site responds `HTTP 200`:

```bash
sleep 5
run_id=$(gh run list -R moomou/modelwatch --limit 1 --json databaseId --jq '.[0].databaseId')
gh run watch "$run_id" -R moomou/modelwatch --exit-status || (gh run rerun "$run_id" -R moomou/modelwatch --failed && sleep 5 && gh run watch "$run_id" -R moomou/modelwatch --exit-status)
curl -sfI "https://paul.mou.dev/modelwatch/" | head -n 5
```

Print a concise summary listing every newly added model (version, release date, official source URL) or confirming no new releases were published since the prior check.
