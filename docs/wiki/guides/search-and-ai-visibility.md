# Search and AI visibility

Make a useful page discoverable, check whether an engine uses it, and measure what visitors accomplish after arriving.

Last reviewed: 2026-12-13

## Choose the outcome

A publisher can measure crawl access, indexing, inclusion in an answer, clicks and a completed reader task. Each needs its own evidence. A verified crawler request shows an attempt. Inspect the response status and body to see what the crawler could read. A visible citation establishes that an answer referenced a source. A successful tutorial run establishes something about the reader experience. Keep these observations in separate columns.

For this repository, useful outcomes include a reader finding the right specification, learning a practice, reproducing an example or contributing a correction. A site owner might instead measure qualified enquiries or completed purchases. Define the outcome before choosing a visibility service. These are suggested measures.

## Check access and indexing

Start with a small sample of important URLs. Record the final response, canonical URL, indexing instructions, rendered main text and internal links. Check the live deployment and the search engine's inspection tools. A request from your computer with a bot User-Agent tests your server's response to that header. Verify actual crawler traffic separately in server logs using the operator's documented verification method.

Google's [official optimisation guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) states that pages need indexing and snippet eligibility for Search AI features. It recommends original useful material and normal technical SEO. It does not require llms.txt, Markdown or a special schema for these features. Structured data can serve other search purposes when appropriate. (Vendor material, checked on 2026-12-13.)

When a site changes, [IndexNow](https://www.indexnow.org/documentation) can notify participating engines of added, changed or removed URLs. Its documentation describes ownership verification through a hosted key file. A successful submission acknowledges receipt of URLs. Check subsequent crawl and index status before reporting increased visibility. (Specification.)

## Set publisher preferences deliberately

As of 2026-12-13, these operators document separate controls for different uses. Review each subdomain and any inherited settings before changing a production site.

| Operator | Discovery or retrieval control | Separate use and verification detail |
| --- | --- | --- |
| Google | Search Console's **Settings > Search generative AI** includes or excludes site links and content from specified AI features. Child properties can inherit a parent setting. | The control is separate from Google-Extended training preferences. Check the effective property setting. |
| OpenAI | `OAI-SearchBot` supports ChatGPT search. Allow its requests in robots.txt and the relevant network controls when search inclusion is intended. | `GPTBot` concerns potential training collection. `ChatGPT-User` supports user requests and may operate outside robots.txt rules. Use the published IP ranges for the relevant bot. |
| Anthropic | `Claude-SearchBot` supports search indexing. `Claude-User` retrieves pages for user requests. | `ClaudeBot` concerns training collection. The help page documents robots.txt preferences and specific training rules. |
| Perplexity | `PerplexityBot` supports search results. | `Perplexity-User` fetches for user requests and generally ignores robots.txt. Verify each bot against its own published IP ranges. |

The table summarises [Google's control documentation](https://support.google.com/webmasters/answer/16908024?hl=en), [OpenAI's crawler documentation](https://developers.openai.com/api/docs/bots), [Anthropic's crawler documentation](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) and [Perplexity's crawler documentation](https://docs.perplexity.ai/docs/resources/perplexity-crawlers). These are operator descriptions of their services. Recheck them before changing rules. (Vendor material.)

A WAF can challenge a request even when robots.txt allows it. Test both layers and keep existing authentication on private content. Review individual bot identities and paths instead of exempting every request that contains an AI brand name.

## Use current reports

As of 2026-12-13, Google's [Generative AI performance report](https://support.google.com/webmasters/answer/16984139?hl=en) documents clicks, impressions and CTR for AI Overviews and AI Mode. It excludes Gemini app data and Search Labs experiments. The report can be absent when impressions are insufficient. Its property and page aggregation rules differ, which can produce different totals. Record the export's dimensions and time zone. (Vendor material.)

Google's [1 December announcement](https://blog.google/products-and-platforms/products/search/discovery-updates-insights/) describes further reporting for query groups, AI impression share, and social and video content. Some features were rolling out over subsequent weeks. Record what your property actually offers instead of assuming every account already has every announced field. (Vendor material.)

[Bing AI Performance](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c) aggregates citation activity across supported Microsoft and partner experiences. Grounding queries summarise retrieval phrases. Counts are sampled and may differ between filtered views. A citation count cannot establish visits or explain why an answer selected a page. Export citations separately from your traffic data. (Vendor material.)

## Run a measured improvement cycle

The following is an example evaluation plan. Its durations and sample sizes are planning choices, with no claim that they establish a universal optimum.

1. **Select a reader question.** Choose a narrow task such as finding MCP publishing requirements. Write down the audience, country, language and successful next action. Build a fixed set of 10 to 20 relevant prompts, including requests that do not mention your brand.
2. **Capture a baseline.** Use two to four weeks of available search, citation and referral data. If traffic is sparse, extend observation and report the actual counts. Inspect each target URL and preserve dated exports.
3. **Improve a defined set of pages.** Add missing primary evidence, a reproducible example, an explicit limitation or clearer navigation. Keep a comparable set unchanged where practical. Log deployment dates and concurrent campaigns. This allows a more useful comparison than changing every page at once.
4. **Repeat the prompt sample.** Record engine, displayed model or mode, date, language, country and whether web search was used. Preserve the question, answer and cited URLs. Run each prompt more than once across observation dates to expose variation. Treat this sample as a diagnostic of those runs.
5. **Measure the reader journey.** Join referral sessions to target pages and useful actions where your analytics permits. Use a consistent rule for recognising AI referrals. Record unknown or missing referrers. Keep crawler requests outside human visit totals.
6. **Review with the unchanged pages.** Compare absolute counts and rates over matching periods. Note seasonality, index delays, model changes and differences in page demand. A before-and-after change supports observation. A stronger causal claim needs a design that addresses these confounders.

An example record can use this structure.

```csv
period,page,engine,crawl_verified,index_checked,answer_runs,cited_runs,ai_impressions,ai_clicks,referral_sessions,completed_tasks,change_date,notes
```

Use an empty field for unavailable data. An unavailable report has a different meaning from a measured zero. Define the denominator for every rate, such as cited runs divided by sampled runs or completed tasks divided by observed referral sessions. Avoid combining metrics from different report populations into one score.

## Check whether a citation supports the claim

For a sample of answers, save each claim beside its cited passage. Label it supported, contradicted, missing from the page or impossible to check. Report the counts alongside citation frequency. A highly visible page can still be cited for an obsolete price or a feature it lacks.

Two preprints help interpret this check. [Large language models cite what they can find and read](https://arxiv.org/abs/2612.08965) examines source access and selection in policy briefs. Its controlled conditions differ from live search. [Measuring AI Search Visibility](https://arxiv.org/abs/2611.36697) explains why the question sample, measurement date and collection method matter when comparing citation counts. Neither study establishes a ranking recipe.

## Publish material people can verify

Write an original explanation, keep source links and version facts current, and show the evidence behind consequential claims. For social channels, publish material that helps the intended audience and points to a relevant resource when community rules allow it. Log distribution activity so a traffic change has useful context. These are editorial recommendations.

No checked source supplies a method for guaranteeing first place across search and answer engines. Report the conditions under which a page was indexed, cited or useful. Review the [GEO research](../concepts/geo-and-ai-search.md) alongside the [agent evaluation guide](../concepts/evaluating-agent-experience.md) when assessing wider effectiveness claims.

## Related pages

- [Agent analytics and observability](../concepts/agent-analytics-and-observability.md)
- [Agent-ready websites](../concepts/agent-ready-websites.md)
- [Content signals and AI preferences](../standards/content-signals-and-ai-preferences.md)
- [llms.txt](../standards/llms-txt.md)
- [AI crawlers and answer engines: a reference for publishers](ai-crawlers-and-answer-engines.md): crawler and fetcher names per operator, how to allow or block each, official engine guidance, citation research and myths
