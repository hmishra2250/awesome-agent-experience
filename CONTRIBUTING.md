# Contributing

Contributions should make this library more accurate, useful, and defensible.

## Add a source when

- it is a primary paper, specification, standard, framework, dataset, benchmark, or maintained public repository;
- it directly helps practitioners design, evaluate, operate, or recover agent-facing software workflows;
- the URL is public and stable enough to cite;
- the linked work's status is clear: peer-reviewed paper, preprint, official spec, official framework, dataset, or repository;
- your annotation is original and concise.

## Do not add

- sponsored placements or affiliate links;
- generic vendor pages without technical substance;
- private traces, customer artifacts, employer data, or unpublished experiments;
- copied abstracts, copied PDFs, screenshots with unclear rights, or full-text reproductions;
- sources about unrelated meanings of "agent experience" such as call-center staffing or real-estate agents.

## Required metadata

Every new entry in `data/sources.json` needs:

- `title`
- `url`
- `sourceType`: one of `paper`, `specification`, `framework`, `dataset`, `repository`, `essay`, `documentation`, `tool`, `benchmark`, `list`
- `year`: the publication year stated by the source, or `null` when the source states none (do not infer one)
- `section`: one of the sections listed in `scripts/check-links.mjs`, kept contiguous in `data/sources.json`
- `whyItMatters`
- `limitations`

`subsection` is optional and is used where a section is large enough to split (currently discovery, documentation, tool use, publishing and distribution, identity, human control, security and evaluation). Write annotations in British English, without contractions or em dashes, and without ranking or effectiveness claims the source does not support. The offline check enforces the dash and contraction rules.

Prefer stable official URLs: arXiv abstract pages, ACL Anthology, OpenReview, standards bodies, NIST, W3C, IETF, OpenAPI, JSON Schema, or the project's canonical repository or specification site. Prefer a specification over its launch post.

Put distribution instructions under Publishing and distribution. Place publisher controls and search reporting under Search visibility and publisher controls. Reserve GEO and AI search for the research evidence and its interpretation.

Readiness scanners belong in the Readiness instruments section, and their limitation must say whether any evidence links the score to agent task success. Large neighbouring catalogues go in Related lists rather than being copied entry by entry.

## Review checklist

Before opening a pull request:

1. Regenerate with `node scripts/build-readme-sources.mjs`, then run `node --test test/*.test.mjs`, `node scripts/build-readme-sources.mjs --check`, and `node scripts/check-links.mjs`.
2. If online access is available, run `node scripts/check-links.mjs --online`.
3. Confirm the annotation is original and does not copy an abstract.
4. Confirm the source is relevant to software agent experience.
5. Confirm the contribution is not paid placement, link exchange, or SEO filler.

This project welcomes corrections and removals. A smaller accurate list is better than a large noisy one.

## Generated README protocol

Run `node scripts/build-readme-sources.mjs`, `node scripts/build-readme-sources.mjs --check`, and `node scripts/check-links.mjs`. Submit canonical public URLs, an original rationale and limitation, and verified source/version facts; do not infer dates or status.

The offline checks also run in GitHub Actions on pull requests and pushes to `main`. Online URL checks remain an explicit maintainer task; CI does not crawl external sources. See [maintenance](docs/MAINTENANCE.md) for the review cadence.

## Wiki pages

The [wiki](docs/wiki/README.md) explains the sources in the list. Improve a page when a standard changes status, a stronger source appears, or a claim no longer holds.

- Cite public sources, preferably entries already in `data/sources.json`. If a page needs a source that is not in the list, open it, check it, and consider proposing it as a list entry too.
- Tag claims where it matters as (specification), (study), (vendor material) or (opinion), and write "As of YYYY-MM-DD" next to any status or version claim about a standard.
- Update the page's "Last reviewed" date when you recheck it, and keep the standards tracker in step with the standard pages.
- Follow the same style rules as annotations: British English, no contractions outside quoted titles, no en or em dashes, no unsupported effectiveness claims.
- Use relative links between wiki pages. `node scripts/check-links.mjs` fails on broken relative links and on dashes in wiki pages.
