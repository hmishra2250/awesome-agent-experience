# GEO and AI search

**In one line:** Generative engine optimisation (GEO) asks whether AI answer engines retrieve and cite your content; agent experience asks whether an agent can complete a job once it reaches you, and the two overlap only at the reading step.

Last reviewed: 2026-12-14

## What it is

GEO is the practice of making content more likely to be retrieved, cited and used by AI systems that answer questions: AI search, chat assistants with web search, and features such as Google AI Overviews. The term comes from the 2023 paper [GEO: Generative Engine Optimization](https://arxiv.org/abs/2311.09735), which introduced a benchmark and reported visibility gains on it. Practitioners also use "answer engine optimisation" (AEO), "LLM optimisation" and "AI visibility" for overlapping ideas.

Google's own guidance, [Optimizing your website for generative AI features on Google Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), treats this as ordinary search work and says tactics such as content chunking or llms.txt files are unnecessary for its Search (vendor material, one engine). Microsoft's [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) cover eligibility for Bing, Copilot answers and grounding results in similar terms (freshness, canonical URLs, facts stated on the page itself) and say plainly that GEO does not guarantee grounding or citation (vendor material, one engine, no stated weights). For the practical steps, see the [AI crawlers and answer engines reference](../guides/ai-crawlers-and-answer-engines.md).

## How GEO and AX overlap and differ

| | GEO | AX |
|---|---|---|
| Question | Is my content retrieved and cited in an answer? | Can an agent finish the job a person delegated? |
| Unit | A query and its answer | A workflow from request to hand-back |
| Success measure | Mentions, citations, share of answer | Task completed correctly, at reasonable cost, with the person able to see and undo |
| Surfaces | Public pages and their retrieval | Pages plus APIs, tools, auth, approval and error paths |
| Typical failure | The right page is never retrieved or credited | The agent picks the wrong action, loses context or reports success falsely |
| Main risk | Manipulation of answers | Wrong or unauthorised actions |

The overlap is real. Before an agent can act it usually has to find and read something, and both disciplines reward the same basics: content served in the HTML, facts stated plainly, stable URLs. A preprint from authors at a readiness vendor, [AX is the New AEO](https://arxiv.org/abs/2609.34951), argues that once an agent drills down from search results to a business's own site, readability of that site decides much of the answer. Microsoft's [AX primer](https://developer.microsoft.com/blog/what-is-agent-experience-ax/) puts it more narrowly: GEO overlaps with propensity (whether the agent picks your technology) but says nothing about efficacy (whether it then uses it correctly) (vendor material). The reading step has controlled support: in [Large language models cite what they can find and read](https://arxiv.org/abs/2612.08965), withholding one candidate's longer excerpt while keeping its title, address and snippet lowered its selection rate by 19.8 to 39.6 percentage points across six models (study, preprint on policy-brief tasks with ten fixed candidates, not production answer engines).

## Why it matters for agents

Search and citation are often the first step of an agent's job, so GEO findings tell you something about how agents choose which pages to read. They tell you almost nothing about what happens next: whether the agent can sign in, call the right tool, understand an error, or return a checkable result. Teams that measure only citation share can be confident and wrong about their agent experience.

## Current state

As of 2026-12-14 the research has moved from pooled correlations towards causal and production-level measurement:

- **Causal replay (study).** [CITECHOICE](https://arxiv.org/abs/2609.15164) (September 2026) replays frozen agentic-search transcripts and finds structured rendering shifts citation credit towards a source without clearly increasing whether it is cited at all, and that about 15 per cent of binary citation decisions change under fresh decoding.
- **Production pipelines (study).** [Understanding ChatGPT Citations](https://arxiv.org/abs/2610.15382) (October 2026) separates query rewriting, retrieval rounds and citation choice across ChatGPT 5.2 to 5.5, and finds that Google results and the Responses API together recover only about a quarter of cited URLs.
- **Retrieval over page properties (study).** [What Drives AI Citations?](https://arxiv.org/abs/2610.15033) (preprint, 158,099 commercial answers in two markets) compares pages within the same website and reports that FAQ blocks, structured data, summary boxes and page speed look effective only between websites, that retrieval for the engine's own rewritten sub-queries explains far more variation, and that brand familiarity in the model reorders product rankings. Its strongest retrieval evidence concerns ChatGPT.
- **Schema additions (vendor material).** Ahrefs followed [1,885 already-cited pages that added JSON-LD](https://ahrefs.com/blog/schema-ai-citations) against matched controls and found no clear citation gain in AI Mode or ChatGPT and a small relative decline in AI Overviews, over a 30-day window and with other page edits often made at the same time.
- **Crawl and refetch lag (study, interested authors).** Paired with Googlebot on the same sites, AI search crawlers reached 28 to 47 per cent of a site's new pages within 30 days against 80 to 97 per cent for Googlebot ([arXiv 2612.05157](https://arxiv.org/abs/2612.05157), preprint), and median refetch times were 13 days for Googlebot, 28 for OpenAI's search crawler and more than 90 for Perplexity's ([arXiv 2612.02670](https://arxiv.org/abs/2612.02670), preprint). Both come from authors at Prerender, a rendering vendor, using customer logs, and a first fetch does not show indexing or citation.
- **Answer quality (study, peer reviewed).** [Measuring Google AI Overviews](https://arxiv.org/abs/2605.14021) (ACM IMC 2026) reports nearly 30 per cent of cited domains absent from the first results page and 11 per cent of atomic claims unsupported by the cited pages.
- **Measurement validity (study).** [Quantifying Uncertainty in AI Visibility](https://arxiv.org/abs/2603.08924) shows single-run visibility metrics are misleadingly precise and many apparent differences sit within the noise floor. An observational study of about two million citations ([arXiv 2609.35077](https://arxiv.org/abs/2609.35077)) finds that FAQ blocks, structured data and Core Web Vitals lose their apparent effect once domain fixed effects are applied. [Ask Again](https://arxiv.org/abs/2611.30819) (preprint, 60,000 responses) finds the first item in an engine's ranked list differs 32 per cent of the time between runs, and Ahrefs' [20-day tracking of 37,500 citations](https://ahrefs.com/blog/how-stable-are-ai-citations) reports that half or more of cited websites drop out by the next day, most returning within the window (vendor material). [Location, Location, Generation](https://arxiv.org/abs/2610.24081) (preprint, two engines) shows ChatGPT takes location from what the application declares while Gemini follows the network's country, so a single vantage point is one sample.
- **Field synthesis (study).** The [critical survey of GEO](https://arxiv.org/abs/2607.14035) concludes no reviewed technique shows a stable, cross-platform effect over time. [What Gets Cited](https://arxiv.org/abs/2605.25517) finds relevance and position matter far more than formatting-only edits, and [citation absorption](https://arxiv.org/abs/2604.25707) shows being cited and shaping the answer diverge.
- **Manipulation (study).** [When Optimization Becomes Manipulation](https://arxiv.org/abs/2609.02964) treats automated GEO as an attack surface and proposes a defence. [From Public Posts to AI-Search Citations](https://arxiv.org/abs/2610.11932) (preprint; the PDF front matter places it at NDSS 2027) finds that ordinary posts on low-barrier publishing platforms led 8 of 10 AI search platforms to cite a fabricated concept within seven days, and that a 14 dollar GEO purchase produced posts one platform cited within an hour. [GEOHunter](https://arxiv.org/abs/2611.26564) (preprint) traces 4.5 to 20 per cent of retrievable cited pages across nine engines to one paid placement network, depending on how strictly attribution is drawn.
- **Publisher controls (study and vendor material).** In the first eleven weeks after Google allowed sites to leave AI Overviews without a penalty in ordinary search, [Free to Leave, Choosing to Stay](https://arxiv.org/abs/2611.37645) finds almost no observable withdrawal, inferred from citations rather than site settings (study, single-author preprint). Microsoft has adopted the shared `__usage_ai-training` robots.txt group and a separate page-level AI Grounding preference, and says these govern use of content, not crawl access or eligibility for Bing results ([Your content, your choice](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/), vendor material, built on an aipref draft that is not final).

## What the evidence supports and what is disputed

- **Supported.** Relevance and list position have real effects on citation. Citation metrics need repeated sampling and uncertainty intervals. Retrieval visibility and citation visibility are different things, and whether a page is retrieved for the engine's own sub-queries explains more than its on-page features (one preprint, strongest for ChatGPT). A source the model can read in full is chosen more often than one it cannot (one controlled preprint).
- **Supported with caveats.** Structured presentation can redistribute citation credit within a fixed set of retrieved sources (CITECHOICE), but that is not evidence that structure gets a source retrieved.
- **Disputed.** Whether any formatting or markup tactic reliably improves admission across engines over time. The survey, the fixed-effects study, the within-site comparison and Ahrefs' schema test all cast doubt on it, and Google's guidance says no special markup is needed for its features.
- **Disputed, AX side.** Whether being readable to agents causes better outcomes for a business. AX is the New AEO reports large associations across 1,056 businesses and four harnesses, but it is observational and its readiness ranker is the authors' own instrument, which the paper itself notes.
- **Not measured.** None of the GEO studies above measures whether being cited helps an agent complete a task. That is why the curated list keeps GEO in an adjacent section.

## Practical checklist

1. Decide whether your problem is being found (GEO) or being usable (AX), and measure each separately.
2. If you track AI visibility, sample each query many times and report intervals, not single figures. Report how often each item appears and how often it comes first, and control declared and network location as separate variables.
3. Report retrieval and citation separately where your tooling allows.
4. Re-check results when an engine changes model or mode; the ChatGPT study shows behaviour differs across settings.
5. Make sure the facts an answer needs are in the served HTML of your own pages.
6. Then test the drill-down: ask an agent a buyer's question and check whether it can read your page and act on it.
7. Do not place instructions aimed at models in pages or llms.txt; they read as prompt injection.
8. Treat vendor uplift claims as hypotheses until you see controlled evidence. A small treated-versus-control test on your own pages is more informative than a correlation across sites.
9. Expect AI crawlers to fetch new and changed pages later than Googlebot, and keep facts that change (price, stock) consistent across pages an engine may still hold.

## Common mistakes

- Reporting citation share as an AX metric.
- Rewriting pages for citation in ways that make them worse for people or for retrieval.
- Comparing single-run visibility numbers between weeks or competitors.
- Assuming a schema or FAQ block will raise citations; current evidence does not support that as a general rule.
- Treating a day-to-day drop in citations as a loss without checking how much citations churn on their own.
- Ignoring claim fidelity: being cited for something your page does not say is not a win.

## Sources and further reading

- Curated list: [GEO and AI search (adjacent)](../../../README.md#geo-and-ai-search-adjacent), [Agent experience framing](../../../README.md#agent-experience-framing).
- [GEO: Generative Engine Optimization](https://arxiv.org/abs/2311.09735) (paper).
- [Optimizing Visibility in Generative Engines: A Critical Survey](https://arxiv.org/abs/2607.14035) (paper).
- [Google AI optimisation guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) (documentation, one engine), [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) and [Your content, your choice](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) (Microsoft documentation, one engine).
- [What Drives AI Citations?](https://arxiv.org/abs/2610.15033), [Ask Again](https://arxiv.org/abs/2611.30819), [Location, Location, Generation](https://arxiv.org/abs/2610.24081) and [Large language models cite what they can find and read](https://arxiv.org/abs/2612.08965) (studies, preprints).
- [From Public Posts to AI-Search Citations](https://arxiv.org/abs/2610.11932) and [GEOHunter](https://arxiv.org/abs/2611.26564) (manipulation studies, preprints).
- [How soon AI crawlers fetch new pages](https://arxiv.org/abs/2612.05157) and [Refetch times of AI crawlers](https://arxiv.org/abs/2612.02670) (preprints by authors at a rendering vendor).
- [Free to Leave, Choosing to Stay](https://arxiv.org/abs/2611.37645) (study, preprint).
- Ahrefs, [We Tracked 1,885 Pages Adding Schema](https://ahrefs.com/blog/schema-ai-citations) and [How Stable Are AI Citations?](https://ahrefs.com/blog/how-stable-are-ai-citations) (vendor studies).
- Further reading (same maintainer): [AX vs UX vs DX vs GEO](https://agentexperience.tech/insights/ax-vs-ux-dx-geo/), [The state of llms.txt](https://agentexperience.tech/insights/state-of-llms-txt/).

## Related pages

- [AI crawlers and answer engines reference](../guides/ai-crawlers-and-answer-engines.md) and [Improve search and AI visibility](../guides/search-and-ai-visibility.md)
- [Best practices checklist](../guides/best-practices-checklist.md)
- [Agent experience](agent-experience.md)
- [Agent-ready websites](agent-ready-websites.md)
- [Readiness scoring](readiness-scoring.md)
- [Agent analytics and observability](agent-analytics-and-observability.md)
- [llms.txt](../standards/llms-txt.md)
