# AI crawlers and answer engines: a reference for publishers

**In one line:** the crawler and fetcher names each AI operator documents, how to allow or block each one, what each engine officially says about inclusion, the publisher controls available, what research says predicts a citation and where to measure, knowing that no step guarantees a citation or a first place.

Last reviewed: 2026-12-14

This page is the lookup reference; for a worked, measured improvement cycle on your own pages, follow the tutorial [Search and AI visibility](search-and-ai-visibility.md), and for testing whether agents choose and use a product, see [Measure whether agents find, choose and use a product](measure-agent-choice.md).

## Scope and the limit

This reference covers the controls and evidence that decide whether AI search and answer engines (ChatGPT search, Claude, Google AI Overviews and AI Mode, Perplexity, Copilot, Siri and Meta AI) can reach, read and cite a page. Background is in [GEO and AI search](../concepts/geo-and-ai-search.md).

**Ranking first in AI answers is not a controllable outcome.** Bing's [Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) say that GEO "does not guarantee grounding or citations in AI experiences", Microsoft's [training and grounding post](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) says neither preference "guarantees inclusion, traffic, or payment", and OpenAI's [ChatGPT search help page](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt) says "Placement is not guaranteed" (vendor material, checked 2026-12-14). Research points the same way: the same prompt names a different first item 32 per cent of the time ([Ask Again](https://arxiv.org/abs/2611.30819), study, preprint), and once citation slots are full, optimisation redistributes exposure rather than adding it ([Who Gets Cited?](https://arxiv.org/abs/2612.00972), study). No one can promise a first place, a fixed position or a citation in AI answers. What a publisher can control is eligibility, readability, freshness and honest measurement.

Labels used below: (specification) for standards and drafts, (vendor material) for an operator describing its own service or publishing its own research, (study) for independent research, and (opinion) for this wiki's recommendations. See the [glossary](../glossary.md) for terms.

## Three kinds of automated visitor

Most operators run different clients for different purposes. Treat each purpose as its own decision.

| Purpose | What it does | Usually governed by |
| --- | --- | --- |
| Training collection | Gathers pages that may be used to train models | robots.txt groups for the training token, and newer AI training preference signals |
| Search indexing | Builds the index an answer engine retrieves from and cites | robots.txt for the search crawler, plus page-level snippet and grounding controls |
| User-triggered fetch | Reads a page because a person asked a question or gave an agent a task | Often not robots.txt; network rules and published IP ranges instead |

On the operators' own descriptions below, blocking a training crawler does not by itself remove you from their AI search, and blocking a search crawler can remove you from citations while leaving training untouched (opinion).

## Crawler and fetcher names by operator

As of 2026-12-14, the operators' own pages describe these clients (vendor material). Recheck each page before changing production rules, because names and behaviour change.

| Operator | Training | Search indexing for AI answers | User-triggered fetch | Notes from the operator |
| --- | --- | --- | --- | --- |
| OpenAI | `GPTBot` | `OAI-SearchBot` | `ChatGPT-User` ("robots.txt rules may not apply") | "Each setting is independent of the others." IP lists at `openai.com/gptbot.json`, `searchbot.json` and `chatgpt-user.json`. A robots.txt change can take about 24 hours to affect search. `OAI-AdsBot` checks pages submitted as ads. [Source](https://developers.openai.com/api/docs/bots) |
| Anthropic | `ClaudeBot` | `Claude-SearchBot` | `Claude-User` | Honours robots.txt and supports the non-standard `Crawl-delay` extension. IP list at `claude.com/crawling/bots.json`. Blocking IPs may not work as an opt-out because it stops the bots reading robots.txt. As of 30 October 2026 Anthropic has begun recognising a no-training signal that follows the aipref-based draft described under publisher controls; rules naming ClaudeBot take priority over it. Hosted browsers acting for users identify as `Claude-Agent`. [Source](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| Google | `Google-Extended` (a robots.txt token, not a separate crawler) | `Googlebot`, plus the Search Console control | `Google-Agent` and other user-triggered fetchers, which "generally ignore robots.txt rules" | Google-Extended covers training, and grounding in Google generative products "aside from Search and other Search services", and is not a Search ranking signal. AI Overviews and AI Mode are Search features, so they are controlled through Search Console and snippet rules instead. [Google-Extended](https://developers.google.com/crawling/docs/google-extended), [user-triggered fetchers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers) |
| Perplexity | No training crawler listed; PerplexityBot "is not used to crawl content for AI foundation models" | `PerplexityBot` | `Perplexity-User` ("generally ignores robots.txt rules") | IP lists at `perplexity.ai/perplexitybot.json` and `perplexity-user.json`. Changes can take up to 24 hours. [Source](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |
| Microsoft | `__usage_ai-training` robots.txt group, plus a page-level `ai-training` rule for Bingbot | `Bingbot`; Bing and Copilot share the same crawling, indexing and ranking foundation | Not described in the pages checked | Grounding use is a separate page-level preference. [Preferences post](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/), [guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) |
| Apple | `Applebot-Extended` (does not crawl; controls how Applebot data is used for training) | `Applebot` | Not described in the page checked | If robots.txt names Googlebot but not Applebot, Applebot follows the Googlebot rules. Applebot does not follow `Crawl-delay`. Verify by reverse DNS to `*.applebot.apple.com` or Apple's published CIDR list. [Source](https://support.apple.com/en-us/119829) |
| Meta | `meta-externalagent` ("training foundation AI models or improving products by indexing content directly") | `meta-webindexer` ("helps us cite and link to your content") | `meta-externalfetcher` ("may bypass robots.txt rules") | `facebookexternalhit` fetches link previews and may bypass robots.txt for security or integrity checks. Allow up to 24 hours for changes. [Source](https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers) |

### How to allow or block each

| Operator | Allow or block search inclusion | Allow or block training | User-triggered fetch | Verify identity |
| --- | --- | --- | --- | --- |
| OpenAI | robots.txt group for `OAI-SearchBot`, and allow its IP list at the host or CDN | robots.txt group for `GPTBot` | `ChatGPT-User` may not follow robots.txt; use authentication for private content | Published IP lists per bot |
| Anthropic | robots.txt group for `Claude-SearchBot` | robots.txt group for `ClaudeBot`, or the `__usage_ai-training` preference | `Claude-User` | `claude.com/crawling/bots.json`; do not rely on IP blocking as an opt-out |
| Google | Search Console **Search generative AI** control, `nosnippet`, `max-snippet` or `noindex` | `Google-Extended` token (also covers grounding outside Search) | User-triggered fetchers generally ignore robots.txt | Reverse then forward DNS, or Google's IP files |
| Perplexity | robots.txt group for `PerplexityBot` | No training crawler listed | `Perplexity-User` generally ignores robots.txt | Match user agent and each bot's own IP list together |
| Microsoft | `noindex`; Bingbot `ai-grounding` page rules for grounding | `__usage_ai-training` group, or Bingbot `ai-training` page rule | Not described in the pages checked | Not recorded here |
| Apple | robots.txt group for `Applebot`; `nosnippet` keeps content out of AI context | `Applebot-Extended` token | Not described in the page checked | Reverse DNS to `*.applebot.apple.com` or the CIDR list |
| Meta | robots.txt group for `meta-webindexer` | `meta-externalagent` (also covers some indexing) | `meta-externalfetcher` may bypass robots.txt | Not recorded here |

Decision point (opinion): for most public sites that want to be cited, allow the search indexing column. The training column is a business and licensing choice that, on the operators' own descriptions, is separate from search inclusion. Two tokens mix purposes: Meta's training agent also covers "indexing content directly", and Google-Extended also covers grounding in non-Search products such as Gemini Apps, so blocking either can cost more than training use.

## Publisher controls

### robots.txt

robots.txt is defined by [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html) (specification). Four rules from it matter here: crawlers match product tokens case-insensitively; a crawler obeys the group that names it and falls back to the `*` group only when no group matches; the most specific (longest) matching path wins; and the rules are not a form of access authorisation. The RFC also says a 4xx response for robots.txt means the crawler may access any resource, while a 5xx or unreachable file means "complete disallow", so a broken robots.txt can silently hide a whole site.

An illustrative file that allows AI search indexing and states a training opt-out, using only tokens documented above:

```text
# AI search indexing: allowed
User-agent: OAI-SearchBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
User-agent: Applebot
User-agent: meta-webindexer
Disallow: /admin/

# Training collection: opted out (see the notes on mixed-purpose tokens)
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: meta-externalagent
Disallow: /

# Shared AI training preference (individual draft, see below)
User-agent: __usage_ai-training
Disallow: /

# Everyone else, including Googlebot and Bingbot
User-agent: *
Disallow: /admin/
```

Two things to check before you ship it (opinion):

1. **Repeat shared exclusions in every named group.** Because a named crawler ignores the `*` group, `Disallow: /admin/` must appear in each group that should keep it.
2. **Do not expect this file to stop user-triggered fetchers.** OpenAI, Google, Perplexity and Meta each say their user-triggered clients may not follow robots.txt. Content you must keep private needs authentication, not a Disallow line.

### AI preference signals: the training token, aipref and Content Signals

As of 2026-12-14, `__usage_ai-training` is defined in [draft-kelley-aipref-training-preference-signal-01](https://datatracker.ietf.org/doc/draft-kelley-aipref-training-preference-signal/) (16 November 2026), an individual Internet-Draft by an Anthropic author that, in the datatracker's words, has "no formal standing in the IETF standards process" (specification, draft). It is a usage preference, not a crawl rule, and the draft says a `User-Agent: *` group must not be read as expressing it. As of 2026-12-14 (vendor material): Anthropic has begun recognising it; Microsoft says it will honour it as it crawls from 1 February 2027 ([Bing post](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/)); and Google's [common crawlers page](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) says it intends to support it in early 2027, while its [announcement](https://developers.google.com/search/blog/2026/10/ai-training-control) says it plans to treat the token as a Google-Extended disallow when Google-Extended is not named.

Optional use-preference lines exist in two forms. The [Content Signals Policy](https://contentsignals.org/) from Cloudflare adds lines such as `Content-Signal: ai-train=no, search=yes, ai-input=no` inside a group, where `search` "does not include providing AI-generated search summaries" and `ai-input` covers grounding and retrieval (vendor material). The IETF working group draft [draft-ietf-aipref-attach-05](https://datatracker.ietf.org/doc/draft-ietf-aipref-attach/) defines a `Content-Usage` robots.txt rule and HTTP header (for example `Content-Usage: train-ai=n`), using the vocabulary in [draft-ietf-aipref-vocab-08](https://datatracker.ietf.org/doc/draft-ietf-aipref-vocab/), whose note says its contents do not reflect working group consensus (specification, drafts, as of 2026-12-14). Setting `ai-input=no` asks engines not to ground answers on your pages, which is the opposite of what a site seeking citations wants. See [Content Signals and aipref](../standards/content-signals-and-ai-preferences.md).

### Page-level and console controls

robots.txt decides crawling. Whether crawled content may feed an AI answer is often set elsewhere.

**Google (vendor material, as of 2026-12-14).**

- In Search Console, **Settings**, then **Search generative AI**. The [control](https://support.google.com/webmasters/answer/16908024?hl=en) offers Include (the default for properties), Exclude and Inherit from parent (the default for child properties), and covers AI Overviews, AI Mode and generative AI features in Discover. Google says content is excluded within one to two days of a change, sometimes longer, and that the control does not affect AI training and is not a ranking or inclusion signal for other parts of Search.
- The [robots meta tag rules](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) state that `nosnippet` also prevents content being used as direct input for AI Overviews and AI Mode, and `max-snippet:[number]` limits how much may be used. Both work as `X-Robots-Tag` headers. `noindex` removes the page from Search results entirely.

**Microsoft (vendor material, as of 2026-12-14).** The [preferences post](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) adds page-level rules, for example:

```html
<meta name="Bingbot" content="ai-training:disallow">
<meta name="Bingbot" content="ai-grounding:disallow">
```

The header forms are `X-Robots-Tag: Bingbot: ai-training:disallow` and `X-Robots-Tag: Bingbot: ai-grounding:disallow`. Using `ai-grounding:disallowextended` instead limits grounding to Microsoft-operated experiences and excludes grounding services Microsoft sells to third parties. There is no site-wide robots.txt grounding preference, both preferences default to Allow, and they do not change eligibility for traditional Bing results or crawl access. The post sets dates: temporary grounding preferences open in Bing Webmaster Tools on 15 December 2026 for sites using `NoArchive` or `NoCache`, the new preferences take effect as pages are crawled from 1 February 2027, and sites relying on `NoArchive` or `NoCache` should publish replacements by 1 March 2027. Separately, the [guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) say robots.txt controls crawl access, not indexing, and that `noindex` keeps a URL out of Bing search, Copilot experiences and grounding API results.

**Apple (vendor material, as of 2026-12-14).** Apple's [Applebot page](https://support.apple.com/en-us/119829) says content tagged `nosnippet` (or sent with `X-Robots-Tag: applebot: nosnippet`, for files such as PDFs) is not used as context when AI models generate output in Apple products, and that pages marked `"isAccessibleForFree": false` in JSON-LD stay eligible for search results but are not used as that AI context.

Decision point (opinion): if you want links but not quoted or summarised text, the snippet and grounding controls are the levers, and they reduce what an answer can say about you. If you want citations, leave them at their defaults.

## Official guidance by engine

A summary of what each operator says about inclusion, as of 2026-12-14 (vendor material). None of the summaries below offers a way to secure a position.

| Engine | Preconditions and advice the operator states | Stated limit |
| --- | --- | --- |
| Google AI Overviews and AI Mode | The [optimisation guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) says the page must be indexed and eligible to show in Search with a snippet, and the site included through the Search Console control. It recommends non-commodity, accurate, people-first content, says structured data is not required for generative AI search (though still useful for rich results) and that llms.txt is not needed because Search does not use it. Producing pages for every query variation violates its scaled content abuse policy, and seeking inauthentic mentions is listed among tactics that do not help. | The Search Console control is not a ranking or inclusion signal for other parts of Search. |
| Bing and Copilot | The [guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) ask for honest sitemaps, canonical URLs and consolidated duplicates, which it says otherwise "reduce Bing's confidence in selecting a URL for grounding results or citations". Structured data "may support clearer grounding but does not guarantee visibility or grounding traffic" and must reflect visible content. Manipulation is grounds for lost grounding eligibility. | GEO "does not guarantee grounding or citations in AI experiences". |
| ChatGPT search | The [help page](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt) asks sites to allow `OAI-SearchBot` and to confirm that the host or CDN allows its published IP addresses. ChatGPT search typically rewrites a question into one or more targeted queries sent to search partners. | "Placement is not guaranteed." |
| Claude | The [crawler page](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) documents `Claude-SearchBot` for search indexing and robots.txt preferences per bot. | Not recorded here. |
| Perplexity | The [crawler page](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) advises matching each bot's user agent and its own published IP ranges together, placing allow rules above blocking rules and refreshing IP lists automatically, and warns that Cloudflare Bot Fight Mode cannot be skipped with WAF custom rules. | Not recorded here. |
| Apple (Siri and other Apple products) | The [Applebot page](https://support.apple.com/en-us/119829) describes `nosnippet` and `isAccessibleForFree` as the levers for AI context use. | Not recorded here. |
| Meta AI | The [crawler page](https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers) says `meta-webindexer` "helps us cite and link to your content". | Not recorded here. |

## Readability and access checks

A permissive robots.txt behind a blocking firewall helps no one.

1. **Test both layers.** robots.txt can allow a bot that your WAF or bot-management product challenges. Follow the OpenAI and Perplexity network advice above (vendor material).
2. **Check what a declared agent receives.** The Parallax measurement in [Agent-Targeted Cloaking on the Web](https://arxiv.org/abs/2611.38549) reports that about one in five sites refused a declared AI agent it would serve to a browser, with the refusals set by a few intermediaries and stated in no published policy (study, preprint). Compare responses yourself:

   ```sh
   curl -sS -o /dev/null -w "%{http_code} %{size_download}\n" https://www.example.com/pricing
   curl -sS -o /dev/null -w "%{http_code} %{size_download}\n" \
     -A "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)" \
     https://www.example.com/pricing
   ```

   This only shows how your stack treats that header from your own address. Vercel's guide notes that bot blockers weigh where a request comes from more than its user agent, so real crawler traffic can be treated differently; confirm with server logs.
3. **Put the answer in the initial HTML.** In the controlled probes reported in Vercel's [readability guide](https://vercel.com/kb/guide/make-your-site-readable-by-ai-agents), an answer that existed only inside a JavaScript payload was retrieved in 0 of 5 attempts by a fetch-only client, and a 403 to agent user agents stopped both test clients (vendor material). A black-box study of AI search agents found that no service read JavaScript-only content, one read only the first 0.5 MB of a page, and several reused fetched copies across users for 30 minutes to a day or more while largely ignoring Cache-Control ([Fetch, Read, Reuse](https://arxiv.org/abs/2611.30546), study, preprint). The same study reports that the OpenAI and xAI search APIs it tested did not honour robots.txt, so treat robots.txt as a stated preference rather than an enforcement mechanism.
4. **Return real status codes.** About a fifth (20.9 per cent) of pages a static client received with status 200 lacked their main content (app shells, bot challenges, block pages), and 13.1 per cent of sites whose random-path probe was answered returned 200 for a non-existent path ([When 200 OK Is Not an Answer](https://arxiv.org/abs/2611.00884), study, preprint). Serve 404 for missing pages and keep consolidated URLs canonical.
5. **Verify crawler identity before you trust it.** User agents are easy to copy. Google documents a reverse then forward DNS check and publishes IP files for common crawlers, special-case crawlers, user-triggered fetchers and user-triggered agents ([verification guide](https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests)). Its example:

   ```sh
   host 66.249.66.1
   host crawl-66-249-66-1.googlebot.com
   ```

   Signed requests through [Web Bot Auth](../standards/web-bot-auth.md) are an emerging alternative; as of 2026-12-14 Google describes its own use as [experimental](https://developers.google.com/crawling/docs/crawlers-fetchers/web-bot-auth), with some Google-Agent requests signed under the `https://agent.bot.goog` identity (vendor material).

## Change notification: sitemaps and IndexNow

- **Sitemaps.** Bing's [guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) ask for canonical URLs only, prompt removal of deleted or redirected URLs, `lastmod` where applicable, 301 redirects for permanent moves and consolidation of duplicates (vendor material).
- **IndexNow.** The [IndexNow documentation](https://www.indexnow.org/documentation) (specification, as of 2026-12-14):
  - Generate a key of 8 to 128 characters using only letters, digits and dashes, and host it as a UTF-8 file named `{your-key}.txt`, containing the key, at the site root.
  - Submit one URL with `https://<searchengine>/indexnow?url=<url-changed>&key=<your-key>`, or POST JSON with `host`, `key` and a `urlList` of up to 10,000 URLs.
  - A 202 means the URL was received and key validation is pending; 403 and 422 point to key or host problems.
  - Participating engines agree to share submitted URLs with each other.
  - "The HTTP 200 response code only indicates that the search engine has received your URL." Check crawl and index status afterwards before claiming any effect.

## What research says predicts citation

None of the findings below is a ranking recipe. They describe tendencies in specific samples and conditions.

- **Retrieval for the rewritten query matters most.** [What Drives AI Citations?](https://arxiv.org/abs/2610.15033) (study, preprint) found that whether the engine's own search retrieves a page for the sub-queries it rewrites explains far more variation than page properties (32 per cent against 2.8 per cent), and that pages whose titles and paragraphs match the questions people ask are cited more.
- **Engines cite what they can read.** In a controlled choice task, withholding a candidate source's longer excerpt, with title, address and snippet unchanged, cut how often six models chose it by 19.8 to 39.6 percentage points ([Large language models cite what they can find and read](https://arxiv.org/abs/2612.08965), study, preprint). Its controlled conditions differ from live search.
- **Structured data shows no clear citation gain.** When Ahrefs tracked 1,885 pages that added JSON-LD against 4,000 matched controls, it found no clear citation gain in AI Mode or ChatGPT and a small but significant relative decline (4.6 per cent) in AI Overviews ([schema study](https://ahrefs.com/blog/schema-ai-citations), vendor material, May 2026). Two observational papers find that FAQ blocks, structured data and page speed look effective only when comparing different websites, not pages within one site ([What Drives AI Citations?](https://arxiv.org/abs/2610.15033); [two million citations study](https://arxiv.org/abs/2609.35077), studies, preprints). Use markup that is accurate and useful for its own sake.
- **Citations are unstable.** Ahrefs saw 50 to 83 per cent of citations gone the next day and about three quarters of lost citations return within its 20-day window ([stability study](https://ahrefs.com/blog/how-stable-are-ai-citations), vendor material). A close leader was identified only 60 per cent of the time after 25 runs ([Ask Again](https://arxiv.org/abs/2611.30819), study, preprint).

Practical reading (opinion): give each URL one topic, state the facts and definitions on the page itself, put key information early, and keep it current. These match Bing's stated content traits and Google's advice summarised above.

## llms.txt and Markdown negotiation

Both are optional. None of the engine documentation checked for this reference describes either practice as a citation or ranking factor.

**llms.txt.** As of 2026-12-14, [llms.txt](https://llmstxt.org/) is a community proposal at v2.1, not a standard (specification, informal). Google's [guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) says you do not need such files to appear in Google Search, including its generative AI features, because Search does not use them (vendor material). Across 137,210 domains in Ahrefs Web Analytics, 97 per cent of the llms.txt files found received no requests in May 2026 ([Ahrefs llms.txt study](https://ahrefs.com/blog/llmstxt-study), vendor material). In Vercel's traced runs, agents that reached llms.txt got there through links 86 per cent of the time ([readability guide](https://vercel.com/kb/guide/make-your-site-readable-by-ai-agents), vendor material). A security evaluation warns that a manifest can steer answers: in a small pilot, models given adversarial manifest content adopted the attacker's target in 21 of 24 raw responses ([Manifest-Assisted Retrieval](https://arxiv.org/abs/2610.38361), study, preprint). Publish one if coding agents read your documentation, link it from pages, and keep instructions aimed at models out of it (opinion). See [llms.txt](../standards/llms-txt.md).

**Markdown negotiation.** A server can return Markdown when a client sends `Accept: text/markdown`, with `Vary: Accept` so caches keep the variants apart. Cloudflare's [Markdown for Agents](https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/) does this at the edge on Pro, Business and Enterprise plans and, when the origin response has no `Content-Signal` header, adds `Content-Signal: ai-train=yes, search=yes, ai-input=yes` to converted responses (vendor material, as of 2026-12-14). Set your own header if that default does not match your robots.txt decisions. Test with:

```sh
curl -sI -H "Accept: text/markdown" https://www.example.com/docs/page | grep -i -E "content-type|vary|content-signal"
```

Vercel reports that agents in its study harnesses requested Markdown in 65.1 per cent of web fetches, and that adding llms.txt, JSON-LD or Markdown mirrors did not change retrieval when the answer was already in server-rendered HTML (vendor material). See [Markdown content negotiation](../standards/markdown-content-negotiation.md).

## Measurement sources

This section lists where evidence comes from. For how to run a baseline, change a defined set of pages and compare against unchanged pages, follow the measured improvement cycle in [Search and AI visibility](search-and-ai-visibility.md#run-a-measured-improvement-cycle); it also gives a record format and a check of whether citations support the claim.

| Source | What it shows | Limits stated by the source |
| --- | --- | --- |
| Google [Generative AI performance report](https://support.google.com/webmasters/answer/16984139?hl=en) (vendor material, as of 2026-12-14) | Clicks, impressions and CTR from AI Overviews and AI Mode; rolled out to all properties as of 31 August 2026 | Excludes Search Labs experiments and the Gemini app |
| Bing [AI Performance report](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c) (vendor material, as of 2026-12-14) | Citations, cited pages and grounding queries across Microsoft Copilot, AI-generated summaries in Bing and select partners, with Citation Share in preview | Data is sampled, citations do not represent clicks, and trends "cannot be attributed to a specific cause or event" |
| Server logs | Requests by user agent, verified against each operator's IP list | Agentic browsers running inside a person's own Chrome look exactly like that person |
| Referrals | Referrer and landing page parameters you actually observe for each engine | This reference lists no engine-specific tracking parameters, because none were confirmed in operator documentation on 2026-12-14 |
| Prompt sampling | Whether and how an answer cites you on sampled runs | Answers vary between runs, places and days |

Notes on each:

- **Logs.** Mintlify's open [agent-traffic](https://github.com/mintlify/agent-traffic) dataset and classifier separate agents fetching for a person, AI crawlers, search crawlers and other bots, flag impersonators outside published ranges and use the `Accept` header to spot agents with browser user agents. Log the `Accept` header if you can, and keep crawler requests out of human visit totals.
- **Referrals.** Keep unknown referrers as their own bucket.
- **Prompt sampling.** Ask each prompt more than once: one paper shows that at least two draws per query per occasion are needed to separate noise from change ([Measuring AI Search Visibility](https://arxiv.org/abs/2611.36697), study, preprint), and a location audit found ChatGPT follows the location an application declares while Gemini follows the network's country ([Location, Location, Generation](https://arxiv.org/abs/2610.24081), study, preprint). Report frequency over a window with intervals, not a single rank (opinion).

## Myths and unproven claims

| Claim | Status as of 2026-12-14 | Basis |
| --- | --- | --- |
| A provider can guarantee you rank first in AI answers | False | Microsoft and OpenAI disclaim guarantees; first items change between runs ([Ask Again](https://arxiv.org/abs/2611.30819)); once citation slots are full, optimisation redistributes exposure rather than adding it ([Who Gets Cited?](https://arxiv.org/abs/2612.00972), study) |
| Blocking GPTBot removes you from ChatGPT search | False on OpenAI's description | OAI-SearchBot and GPTBot settings are independent |
| Blocking Google-Extended removes you from AI Overviews | False on Google's description | Google-Extended applies outside Search; AI Overviews and AI Mode follow the Search Console control and snippet rules |
| robots.txt keeps AI agents out | Not reliably | User-triggered fetchers may ignore it; one study found search APIs that did not honour it |
| llms.txt raises AI citations | Unproven | Google Search does not use it; most published files go unread |
| Adding schema raises AI citations | Not supported by the controlled evidence found | Ahrefs difference-in-differences study; within-site comparisons |
| Hidden instructions to models improve your treatment | Harmful | Manifest and page text can act as prompt injection ([Manifest-Assisted Retrieval](https://arxiv.org/abs/2610.38361)) |
| Paid placements on third-party platforms are a safe shortcut | Risky | One paid network on Chinese platforms accounted for 4.5 to 20 per cent of retrievable cited pages ([GEOHunter](https://arxiv.org/abs/2611.26564), study), but Google lists seeking inauthentic mentions among tactics that do not help, and Bing lists manipulation as grounds for lost grounding eligibility |

## Configuration checklist

1. For each operator above, a written decision exists for training, search indexing and user-triggered fetch, with the date checked.
2. `curl https://<your-site>/robots.txt` returns 200, contains a group for every crawler you named, and each named group repeats shared exclusions.
3. The robots.txt URL never returns 5xx in monitoring.
4. Search Console shows the intended **Search generative AI** setting on every property, including child properties that inherit.
5. Any `nosnippet`, `max-snippet`, Bingbot `ai-grounding` or `ai-training` rules are deliberate and listed per URL pattern.
6. Requests with each search crawler's user agent return the same status and main content as a browser request for five key URLs.
7. Firewall allow rules match user agent and published IP range together, and IP lists refresh automatically.
8. The key answer on each priority page is present in `curl` output without JavaScript.
9. A random non-existent path returns 404.
10. An IndexNow key file is live at the root and a test submission returned 200 or 202, with later crawl status checked separately.
11. Any Markdown response sends `Vary: Accept` and a `Content-Signal` header that matches your robots.txt decisions.
12. Server logs classify agents, AI crawlers and search crawlers separately, with IP verification and the `Accept` header recorded.
13. No page or llms.txt file contains instructions addressed to models.

## Sources and further reading

Operator documentation (vendor material, opened 2026-12-14):

- [Overview of OpenAI crawlers](https://developers.openai.com/api/docs/bots) and [Searching the web with ChatGPT](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt)
- [Anthropic crawlers and website owner controls](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)
- [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)
- Google: [AI optimisation guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [Google-Extended](https://developers.google.com/crawling/docs/google-extended), [common crawlers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers), [AI training control announcement](https://developers.google.com/search/blog/2026/10/ai-training-control), [user-triggered fetchers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers), [verifying Google requests](https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests), [Web Bot Auth (experimental)](https://developers.google.com/crawling/docs/crawlers-fetchers/web-bot-auth), [robots meta tag rules](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag), [Search generative AI control](https://support.google.com/webmasters/answer/16908024?hl=en), [Generative AI performance report](https://support.google.com/webmasters/answer/16984139?hl=en)
- Microsoft: [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a), [training and grounding preferences](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/), [AI Performance report](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c)
- [About Applebot](https://support.apple.com/en-us/119829)
- [Meta web crawlers](https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers)
- [Cloudflare Markdown for Agents](https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/) and [Vercel: Make your site readable by AI agents](https://vercel.com/kb/guide/make-your-site-readable-by-ai-agents)

Specifications and drafts:

- [RFC 9309: Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html)
- [draft-kelley-aipref-training-preference-signal](https://datatracker.ietf.org/doc/draft-kelley-aipref-training-preference-signal/), [draft-ietf-aipref-vocab](https://datatracker.ietf.org/doc/draft-ietf-aipref-vocab/), [draft-ietf-aipref-attach](https://datatracker.ietf.org/doc/draft-ietf-aipref-attach/)
- [Content Signals Policy](https://contentsignals.org/), [IndexNow documentation](https://www.indexnow.org/documentation), [llms.txt v2.1](https://llmstxt.org/)

Studies (preprints):

- [What Drives AI Citations?](https://arxiv.org/abs/2610.15033), [two million citations study](https://arxiv.org/abs/2609.35077), [Large language models cite what they can find and read](https://arxiv.org/abs/2612.08965)
- [Ask Again](https://arxiv.org/abs/2611.30819), [Measuring AI Search Visibility](https://arxiv.org/abs/2611.36697), [Location, Location, Generation](https://arxiv.org/abs/2610.24081), [Who Gets Cited?](https://arxiv.org/abs/2612.00972)
- [Fetch, Read, Reuse](https://arxiv.org/abs/2611.30546), [When 200 OK Is Not an Answer](https://arxiv.org/abs/2611.00884), [Agent-Targeted Cloaking on the Web](https://arxiv.org/abs/2611.38549)
- [Manifest-Assisted Retrieval](https://arxiv.org/abs/2610.38361), [GEOHunter](https://arxiv.org/abs/2611.26564)

Vendor research (vendor material): Ahrefs on [schema](https://ahrefs.com/blog/schema-ai-citations), [citation stability](https://ahrefs.com/blog/how-stable-are-ai-citations) and [llms.txt requests](https://ahrefs.com/blog/llmstxt-study).

Tools: [mintlify/agent-traffic](https://github.com/mintlify/agent-traffic).

Curated list sections: [Search visibility and publisher controls](../../../README.md#search-visibility-and-publisher-controls), [GEO and AI search (adjacent)](../../../README.md#geo-and-ai-search-adjacent), [Discovery and agent-readable web](../../../README.md#discovery-and-agent-readable-web).

## Related pages

- [Search and AI visibility](search-and-ai-visibility.md): the tutorial, with the measured improvement cycle, record format and citation support check
- [Measure whether agents find, choose and use a product](measure-agent-choice.md): testing choice and correct use once a page or tool is found
- [Product discovery for shopping agents](product-discovery.md): merchant channels and product offers for shopping agents
- [Agent experience best practices: a checklist by surface](best-practices-checklist.md)
- [GEO and AI search](../concepts/geo-and-ai-search.md)
- [Agent-ready websites](../concepts/agent-ready-websites.md)
- [Agent analytics and observability](../concepts/agent-analytics-and-observability.md)
- [Content Signals and aipref](../standards/content-signals-and-ai-preferences.md)
- [Web Bot Auth](../standards/web-bot-auth.md)
- [llms.txt](../standards/llms-txt.md)
- [Markdown content negotiation](../standards/markdown-content-negotiation.md)
