# Pricing Sources

Checked 2026-12-21. USD per one million text tokens. Standard paid API rates (not ChatGPT/Claude subscriptions), excluding tax, tools, images, regional and priority surcharges. Output includes any billable reasoning tokens. Estimates use average request sizes; mixed prompt-length workloads should be split across workload lines.

## OpenAI

Official pricing: https://developers.openai.com/api/docs/pricing — checked 2026-12-21.

| Model / API ID | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---|
| GPT-6.3 Astra (`gpt-6.3-astra`) | $8 | $40 | $0.4 | $10 | 50% off |
| ↳ above 272,000 input tokens | $16 | $60 | $0.8 | $20 | 50% off |
| GPT-6.2 Sol (`gpt-6.2-sol`) | $2 | $10 | $0.1 | $2.5 | 50% off |
| ↳ above 272,000 input tokens | $4 | $15 | $0.2 | $5 | 50% off |
| GPT-6.1 Terra (`gpt-6.1-terra`) | $1 | $5 | $0.05 | $1.25 | 50% off |
| ↳ above 272,000 input tokens | $2 | $7.5 | $0.1 | $2.5 | 50% off |
| GPT-6 Luna (`gpt-6-luna`) | $0.1 | $0.5 | $0.01 | $0.125 | 50% off |
| ↳ above 272,000 input tokens | $0.2 | $0.75 | $0.02 | $0.25 | 50% off |

30-minute cache writes, 1,024-token minimum. Batch token and cache-write/read rates halve. See https://developers.openai.com/api/docs/guides/prompt-caching and the pricing page. Short/long context prices are selected per average input size.

## Anthropic

Official pricing: https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21.

| Model / API ID | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---|
| Claude Fable 5.2 (`claude-fable-5-2`) | $8 | $40 | $0.2 | $10 | 50% off |
| Claude Opus 5.5 (`claude-opus-5-5`) | $4 | $20 | $0.2 | $5 | 50% off |
| Claude Sonnet 5.5 (`claude-sonnet-5-5`) | $2 | $10 | $0.1 | $2.5 | 50% off |
| Claude Haiku 5.5 (`claude-haiku-5-5`) | $0.1 | $0.5 | $0.01 | $0.125 | 50% off |
| ↳ above 100,000 input tokens | $0.5 | $2.5 | $0.05 | $0.625 | 50% off |

Five-minute cache writes, 512-token minimum for current listed models. Batch rates halve and cache multipliers stack. Haiku 5.5 has a >100,000-input-token price tier. See https://platform.claude.com/docs/en/build-with-claude/prompt-caching and the pricing page. The model overview documents the model lineup.

## Google

Official pricing: https://aistudio.google.com/docs/pricing — checked 2026-12-21.

| Model / API ID | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---|
| Gemini Carbon (`gemini-4-carbon`) | $4 | $20 | $0.2 | $4 | 50% off |
| Gemini Neon (`gemini-4-neon`) | $3 | $15 | $0.15 | $3 | 50% off |
| Gemini Helium (`gemini-helium`) | $1.5 | $7.5 | $0.075 | $1.5 | 50% off |
| Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`) | $0.3 | $2.5 | $0.03 | $0.3 | 50% off |

Gemini 4 implicit cache writes currently have no surcharge and no storage cost; 4,096-token minimum. The pricing page lists batch at half the standard token rates. For Flash-Lite the listed explicit storage cost is $1 per million tokens per hour; the estimate assumes one hour of storage per assumed miss and uses a conservative 4,096-token threshold. To avoid unsupported stacking, Flash-Lite batch is compared to cached standard instead of combining them. See https://aistudio.google.com/docs/caching . Gemini 4 write pricing is scheduled to change on 2027-01-12.

## Mistral

Official pricing: https://docs.mistral.ai/inference/pricing — checked 2026-12-21.

| Model / API ID | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---|
| Mistral Large 4 (`mistral-large-4-0`) | $0.7 | $2.1 | $0.07 | $0.7 | 50% off |
| Mistral Small 4 (`mistral-small-2603`) | $0.15 | $0.6 | — | — | 50% off |
| Ministral 3 3B (`ministral-3-3b-2512`) | $0.1 | $0.1 | — | — | 50% off |

Batch discount 50%: https://docs.mistral.ai/inference/batch-processing . Large 4 cache uses 64-token blocks: https://docs.mistral.ai/inference/conversations/advanced/prompt-caching . Current pricing shows no cached price for Small 4 and Ministral 3B, so caching is not estimated for them. Caching and batch are treated as alternatives where stacking was not verified.

## DeepSeek

Official pricing: https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21.

| Model / API ID | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---|
| DeepSeek V4 Pro (`deepseek-v4-pro`) | $1.32 | $3.96 | $0.044 | $1.32 | Not estimated |
| DeepSeek V4.1 Flash 1214 (`deepseek-flash`) | $0.3 | $1.2 | $0.006 | $0.3 | Not estimated |

Peak rates, deliberately conservative because the input does not include time-of-day allocation. Off-peak published rates are half of peak: Flash $0.15 input / $0.60 output / $0.003 cached; Pro $0.66 / $1.98 / $0.022 cached. An arbitrary 1,024-token threshold is a conservative estimation assumption, not a provider minimum. No batch discount is assumed. https://api-docs.deepseek.com/guides/kv_cache/ . First-party API lists only Pro and Flash today. Flash supports both thinking and non-thinking modes at the same published prices. The 1017 Flash snapshot on Together is a third distinct DeepSeek-family deployment, with its actual hosting provider shown. It is not counted as a third first-party API model.

## Together

Official pricing: https://docs.together.ai/docs/serverless/models — checked 2026-12-21.

| Model / API ID | Input | Output | Cache read | Cache write | Batch |
|---|---:|---:|---:|---:|---|
| Muse Spark Open 816B (`meta-models/Muse-Spark-Open-816B-A42B`) | $1.25 | $4.25 | $0.15 | $1.25 | Not estimated |
| Muse Glimmer 30B (`meta-models/Muse-Glimmer-30B`) | $0.35 | $1.5 | $0.04 | $0.35 | Not estimated |
| Qwen3.5 9B (`Qwen/Qwen3.5-9B`) | $0.17 | $0.25 | — | — | Not estimated |
| DeepSeek V4.1 Flash 1017 (hosted) (`deepseek-ai/DeepSeek-V4.1-Flash-1017`) | $0.3 | $1.2 | $0.006 | $0.3 | Not estimated |

Current serverless catalogue includes these open-weight models. Caching rates are listed by host; the 1,024-token threshold is a conservative assumption where a published floor was not verified. Batch support and cache/batch stacking were not confirmed for these specific deployments, so no batch savings are estimated. Model context limits are from the same catalogue. Some previous Llama offerings were removed; see https://docs.together.ai/docs/deprecations .

## Estimation assumptions

- 80% cache-hit share of an eligible repeated prefix, bounded by request count; 20% misses/writes. This is a scenario assumption, not actual measured performance.
- Routing uses a documented task-dependent easy-request split and assumes the same average input/output token counts across candidate models.
- Meterline committed capacity is a hypothetical extra 20% reduction on the selected optimized estimate, explicitly separate from achievable API list-price savings.
