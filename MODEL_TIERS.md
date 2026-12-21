# Model Quality Tiers

Checked 2026-12-21. Task-specific ordinal estimates drawn from provider model documentation and model cards; they are not guaranteed benchmark-equivalent quality across providers. The rubric is intentionally conservative. Teams should benchmark their real workloads before switching.

- 0: unsupported or insufficient evidence for the task; excluded.
- 1: basic/economy; cheapest suitable only.
- 2: capable; acceptable default for good-enough workloads.
- 3: frontier-level candidate for the named task; requires real workload evaluation before migration.

The catalogue market position (flagship, mid, economy) is distinct from task quality. For example, a smaller model can score better on extraction than on multi-step agentic work.

| Model | Chat | Classification | Summarisation | Code | RAG | Agentic | Evidence and judgement |
|---|---:|---:|---:|---:|---:|---:|---|
| GPT-6.3 Astra | 3 | 3 | 3 | 3 | 3 | 3 | Designed for demanding reasoning and coding. [Provider/model card](https://developers.openai.com/api/docs/guides/model-selection) |
| GPT-6.2 Sol | 2 | 3 | 2 | 2 | 2 | 2 | Provider's balanced default for everyday coding and agent workflows. [Provider/model card](https://developers.openai.com/api/docs/guides/model-selection) |
| GPT-6.1 Terra | 2 | 2 | 2 | 2 | 2 | 2 | Efficient general writing and visual reasoning model. [Provider/model card](https://developers.openai.com/api/docs/guides/model-selection) |
| GPT-6 Luna | 1 | 2 | 1 | 1 | 1 | 0 | Designed for focused repeatable high-volume tasks. [Provider/model card](https://developers.openai.com/api/docs/guides/model-selection) |
| Claude Fable 5.2 | 3 | 3 | 3 | 3 | 3 | 3 | Provider positions Fable for demanding, long-horizon reasoning. [Provider/model card](https://platform.claude.com/docs/en/models/overview) |
| Claude Opus 5.5 | 3 | 3 | 3 | 3 | 3 | 3 | Provider recommends Opus for agentic coding and knowledge work. [Provider/model card](https://platform.claude.com/docs/en/models/overview) |
| Claude Sonnet 5.5 | 2 | 3 | 2 | 2 | 2 | 2 | Balanced speed and intelligence. [Provider/model card](https://platform.claude.com/docs/en/models/overview) |
| Claude Haiku 5.5 | 1 | 2 | 1 | 1 | 1 | 0 | Provider recommends Haiku for classification, extraction and routing. [Provider/model card](https://platform.claude.com/docs/en/models/overview) |
| Gemini Carbon | 3 | 3 | 3 | 3 | 3 | 3 | Deep reasoning and long-horizon work. [Provider/model card](https://aistudio.google.com/docs/choosing-a-model) |
| Gemini Neon | 2 | 3 | 2 | 3 | 2 | 2 | Complex interactive engineering and knowledge workflows. [Provider/model card](https://aistudio.google.com/docs/choosing-a-model) |
| Gemini Helium | 2 | 2 | 2 | 2 | 2 | 2 | High-volume everyday tasks and worker agents. [Provider/model card](https://aistudio.google.com/docs/choosing-a-model) |
| Gemini 3.5 Flash-Lite | 1 | 2 | 2 | 1 | 1 | 0 | Fast, inexpensive extraction and summarisation. [Provider/model card](https://aistudio.google.com/docs/choosing-a-model) |
| Mistral Large 4 | 2 | 2 | 2 | 3 | 2 | 2 | Hybrid instruction and reasoning model with strong coding results. [Provider/model card](https://docs.mistral.ai/models/mistral-large-4-0) |
| Mistral Small 4 | 2 | 2 | 2 | 2 | 2 | 2 | General instruct, reasoning and coding capability. [Provider/model card](https://docs.mistral.ai/models/mistral-small-4-0-26-03) |
| Ministral 3 3B | 1 | 1 | 1 | 1 | 1 | 0 | Very small general-purpose model; conservative task ratings. [Provider/model card](https://docs.mistral.ai/models/ministral-3-3b-25-12) |
| DeepSeek V4 Pro | 3 | 3 | 3 | 3 | 3 | 3 | Flagship model with configurable reasoning. [Provider/model card](https://api-docs.deepseek.com/news/news260813/) |
| DeepSeek V4.1 Flash 1214 | 2 | 2 | 2 | 3 | 2 | 3 | Current Flash improves agentic performance; task tiers use conservative judgement. [Provider/model card](https://api-docs.deepseek.com/news/news261214/) |
| Muse Spark Open 816B | 2 | 2 | 2 | 3 | 2 | 3 | Open-weight model trained for coding and tool-using agents. [Provider/model card](https://huggingface.co/meta-models/Muse-Spark-Open-816B-A42B-NVFP4) |
| Muse Glimmer 30B | 1 | 2 | 1 | 2 | 1 | 2 | Smaller open-weight model designed for coding agents. [Provider/model card](https://dev.meta.ai/models/muse-glimmer) |
| Qwen3.5 9B | 1 | 2 | 1 | 1 | 1 | 0 | Small open-weight general instruction model; unsuitable for demanding agent workflows by default. [Provider/model card](https://huggingface.co/Qwen/Qwen3.5-9B) |
| DeepSeek V4.1 Flash 1017 (hosted) | 2 | 2 | 2 | 2 | 2 | 2 | Previous Flash snapshot still independently hosted; distinct from the current first-party route. [Provider/model card](https://deepseek.com/en/news/deepseek-v4-1-flash/) |

## Limits

Ratings for routine chat, summarisation and RAG are engineering judgement inferred from model descriptions, not claims of task-specific benchmark scores. Code and agent ratings for the flagship models are grounded in the cited descriptions or model cards. The quality filter also enforces known context and output limits. Equal integer ratings do not imply equivalent accuracy. Model size, hosting route, quantisation, language, tool behaviour and task complexity can change real results.
