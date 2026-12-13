# Search and AI visibility

**In one line:** make a useful page discoverable, check whether search and answer engines can read and cite it, and measure what visitors accomplish after arriving, keeping crawl, index, citation, click and task evidence in separate columns.

Last reviewed: 2026-12-14

## Prerequisites

- Verified Google Search Console and Bing Webmaster Tools access, and read access to server or CDN logs.
- Permission to change robots.txt, WAF rules and pages. Every change in this guide alters a live service.
- Analytics that record referrers and at least one useful action.

## Choose the outcome

Crawl access, indexing, inclusion in an answer, clicks and a completed reader task each need their own evidence. A verified crawler request shows an attempt; its response status and body show what the crawler could read. A visible citation shows only that an answer referenced a source. Define the outcome, such as a reader reproducing an example or a completed purchase, before choosing a visibility service (opinion).

Check: the outcome is written down with the action that counts as success.

## Check access and indexing

For a small sample of important URLs, record the final response, canonical URL, indexing instructions and rendered main text. A request with a bot User-Agent tests only your server's response to that header. Verify real crawler traffic in logs against the operator's published IP list.

Google's [optimisation guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) states that "a page must be indexed and eligible to be shown in Google Search with a snippet" for its generative AI features. It says you do not need new machine-readable files, AI text files, markup or Markdown to appear, and that structured data is not required for generative AI search. (Vendor material, as of 2026-12-14.)

When a site changes, [IndexNow](https://www.indexnow.org/documentation) lets you notify participating engines of added, updated or deleted URLs. You prove control of the host with a key file. A 200 response "only indicates that the search engine has received your URL", and a 202 means key validation is still pending. (Specification, as of 2026-12-14.)

Check: each sample URL returns 200 with its main text in the HTML, is indexable, and appears as indexed in each engine's inspection tool. An IndexNow submission is not that evidence.

## Set publisher preferences deliberately

As of 2026-12-14, these operators document separate controls for different uses. Review each subdomain and inherited setting before changing production.

| Operator | Discovery or retrieval control | Separate use and verification detail |
| --- | --- | --- |
| Google | Search Console's **Settings > Search generative AI** includes or excludes site links and content from AI Overviews, AI Mode and generative AI features in Discover. A child property inherits its parent's setting by default. | Google says this control does not affect AI training. Training preferences use Google-Extended. |
| OpenAI | `OAI-SearchBot` surfaces sites in ChatGPT search. Sites opted out of it are not shown in ChatGPT search answers. | `GPTBot` crawls content that may be used for training. For `ChatGPT-User`, which acts on user requests, "robots.txt rules may not apply". Each bot has its own published IP file. |
| Anthropic | `Claude-SearchBot` crawls to improve search result quality. `Claude-User` fetches pages for Claude users. | `ClaudeBot` is the training crawler. robots.txt rules that name ClaudeBot take priority over the general "no AI training" preference. Anthropic publishes a bots.json IP list. |
| Perplexity | `PerplexityBot` surfaces and links sites in Perplexity search results and is not used to crawl content for AI foundation models. | `Perplexity-User` fetches for user requests and "generally ignores robots.txt rules". Each bot has its own published IP file. |

The table summarises [Google's control documentation](https://support.google.com/webmasters/answer/16908024?hl=en), [OpenAI's crawler documentation](https://developers.openai.com/api/docs/bots), [Anthropic's crawler documentation](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) and [Perplexity's crawler documentation](https://docs.perplexity.ai/docs/resources/perplexity-crawlers). Recheck them before changing rules. (Vendor material.)

Check: for each bot you intend to allow, a log line from a verified IP shows a 200 response on a sample URL.

**Failure case.** robots.txt allows `OAI-SearchBot`, but the WAF challenges requests from its published ranges, so logs show 403 responses and the crawler never reads the page. Allow the specific verified bot at the WAF, keep authentication on private content and recheck the logs. Do not exempt every request whose User-Agent contains an AI brand name, because the header is easy to forge (opinion).

## Use current reports

As of 2026-12-14, Google's [Generative AI performance report](https://support.google.com/webmasters/answer/16984139?hl=en) shows clicks, impressions and CTR for AI Overviews and AI Mode. It excludes Search Labs experiments and the Gemini app, may be absent for properties with too few impressions, and can show different chart and table totals because of property and page aggregation. Dates are in Pacific Time. (Vendor material.)

Google's [1 December 2026 announcement](https://blog.google/products-and-platforms/products/search/discovery-updates-insights/) describes query groups, rolling out over the following weeks, AI impression share for those groups and a dashboard spanning web, social and video content. Record what your property actually offers. (Vendor material.)

Bing's [AI Performance report](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c), introduced in a [February 2026 preview post](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview), shows citations across Microsoft Copilot, AI-generated summaries in Bing and select partner integrations. Grounding queries are the key phrases the AI used when retrieving cited content, and Microsoft says that data "represents a sample of overall citation activity". A citation count does not establish visits or why an answer chose a page. (Vendor material, as of 2026-12-14.)

Check: each export is saved with its date range, dimensions and filters.

## Run a measured improvement cycle

The following is an example evaluation plan. Its durations and sample sizes are planning choices, not a proven optimum.

1. **Select a reader question.** Choose a narrow task such as finding MCP publishing requirements, with its audience, language and successful next action. Build a fixed set of 10 to 20 prompts, including some that omit your brand. Check: the prompt list is saved before any change ships.
2. **Capture a baseline.** Use two to four weeks of search, citation and referral data. If traffic is sparse, extend observation and report the actual counts. Check: dated exports exist for every target URL.
3. **Improve a defined set of pages.** Add missing primary evidence, a reproducible example or an explicit limitation. Keep a comparable set unchanged and log deployment dates and campaigns. Check: the change log lists each changed and unchanged URL.
4. **Repeat the prompt sample.** Record engine, displayed mode, date, language and whether web search ran, with the answer and cited URLs. Run each prompt more than once per date to expose variation. Check: every run has a saved answer.
5. **Measure the reader journey.** Join referral sessions to useful actions with one rule for recognising AI referrals. Record unknown referrers and keep crawler requests out of visit totals. Check: crawler and human counts sit in separate columns.
6. **Review with the unchanged pages.** Compare counts and rates over matching periods, noting seasonality, index delays and model changes. A before-and-after change supports observation only. Check: the write-up names the confounders it could not rule out.

An example record can use this structure.

```csv
period,page,engine,crawl_verified,index_checked,answer_runs,cited_runs,ai_impressions,ai_clicks,referral_sessions,completed_tasks,change_date,notes
```

Leave a field empty for unavailable data, because an unavailable report means something different from a measured zero. Define the denominator for every rate, such as cited runs divided by sampled runs. Avoid combining metrics from different report populations into one score.

## Check whether a citation supports the claim

For a sample of answers, save each claim beside its cited passage. Label it supported, contradicted, missing from the page or impossible to check. Report the counts alongside citation frequency. A highly visible page can still be cited for an obsolete price or a feature it lacks.

Two preprints help interpret this check. [Large language models cite what they can find and read](https://arxiv.org/abs/2612.08965) found that withholding a candidate source's longer excerpt lowered how often models selected it, in a controlled policy-brief setting that differs from live search. [Measuring AI Search Visibility](https://arxiv.org/abs/2611.36697) explains why citation figures are rarely comparable when their queries, occasions, draws and capture paths differ. Neither study establishes a ranking recipe. (Studies, preprints.)

## Publish material people can verify

Write original explanations, keep version facts current and show the evidence behind consequential claims (opinion). No checked source supplies a method for guaranteeing first place across search and answer engines. Report the conditions under which a page was indexed, cited or useful. Review the [GEO research](../concepts/geo-and-ai-search.md) alongside the [agent evaluation guide](../concepts/evaluating-agent-experience.md) when assessing wider effectiveness claims.

## Related pages

- [Agent analytics and observability](../concepts/agent-analytics-and-observability.md)
- [Agent-ready websites](../concepts/agent-ready-websites.md)
- [Content signals and AI preferences](../standards/content-signals-and-ai-preferences.md)
- [llms.txt](../standards/llms-txt.md)
- [AI crawlers and answer engines: a reference for publishers](ai-crawlers-and-answer-engines.md): crawler and fetcher names per operator, how to allow or block each, official engine guidance, citation research and myths
- [Measure whether agents find, choose and use a product](measure-agent-choice.md): testing choice and correct use once a page or tool is found
