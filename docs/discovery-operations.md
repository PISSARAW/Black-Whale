# Search and AI discovery operations

## Publication and visibility checks

Run `node scripts/visibility/check.mjs --export` from the repository root with Node 22.
The command writes `visibility-report.json` and `visibility-panel.json` in the current
directory. Keep these snapshots outside version control. The Black Whale visibility
workflow runs on relevant pull requests and each Monday at 06:17 UTC. Scheduled and
manual runs also check the public site. Download the dated run's artifact to compare
snapshots for up to 90 days.

When a new voyage chapter appears in the catalogue, add the English and French
summaries, French title and scene labels, and highlights in the ten other guide
languages. Review affected questions, journeys and evidence links. The tests derive
the expected chapter and scene totals from the manga catalogue independently of
the guide. The last chapter and its predecessor are useful spoiler boundaries.

After deployment, run `node scripts/visibility/check.mjs --live` to check every
voyage chapter link in the sitemap and both full text guides, plus canonical and
indexing metadata on the latest chapter in both languages. These checks detect
publication gaps. They cannot establish that an engine indexed a URL.

### Automated ranking and citation collection

Use the **Black Whale visibility** workflow on the default branch. The existing
audit runs without any paid credentials. External measurements are opt-in.
Configure the following under **Settings → Secrets and variables → Actions**.

| Setting                 | Storage  | Value                                       |
| ----------------------- | -------- | ------------------------------------------- |
| SERPAPI_KEY             | Secret   | SerpApi key for Google and Bing             |
| OPENAI_API_KEY          | Secret   | OpenAI Responses API key                    |
| PERPLEXITY_API_KEY      | Secret   | Perplexity Agent API key                    |
| VISIBILITY_PROVIDERS    | Variable | `google,bing,openai,perplexity` or a subset |
| VISIBILITY_MAX_REQUESTS | Variable | Maximum outbound provider requests per run  |
| VISIBILITY_WEEKLY       | Variable | Set to `true` to enable full Monday runs    |

1. Select the providers and add their credentials. For four providers, set
   the cap to 8 and use **Run workflow → sample**. Check the first FR and EN
   observations for each provider in the artifact.
2. Check billing and quotas for the selected services. The cap counts HTTP
   requests. API token charges and web search calls inside an answer vary.
3. For all 500 targets, allow 500 requests per selected provider (2,000 for
   four). Run **full** once or enable the weekly variable. The default manual
   choice **audit** never calls the providers. Pull requests only run tests
   and local checks. A failed publication audit blocks external calls.
4. Review the run summary and download **black-whale-measurements**. Each
   completed run includes the panel, individual observations, failed IDs and
   totals by service, language and topic. Download the artifacts before their
   90-day expiry for long-term comparisons. A partial run fails visibly and
   retains completed observations. Re-running a campaign can incur new charges.

Search uses the first organic results page from SerpApi, with France for French
and the US for English. A missing rank means absence within the returned depth.
The AI prompts add the Black Whale arc and request web sources in the panel
language. They do not give the expected URL. API answers can differ from the
consumer apps. OpenAI URL annotations and Perplexity numbered references
identify cited links. Unreferenced search results never count. Each answer
counts at most once even when it cites several matching URLs.

Inspect the `citations` URLs before changing `supported` from `null` to a
boolean and rescoring. This field records a separate editorial review.
HTTP errors, missing search evidence and malformed responses go into
`failures.json`. Throttling, authorization or billing failures stop that provider,
as do three consecutive failures. Other providers continue independently.

### Measuring search positions and citations

Each panel entry pairs one search query with one AI prompt, its language, a stable
identifier and the relevant question URL. Keep the region, search depth and model
settings consistent. Record the first organic result from the Black Whale site
for each search. For AI prompts, inspect the linked page and check whether it
supports the answer. Save observations privately in a JSON array, one per date,
service, measurement kind and panel identifier. These sample records are fictional.

```json
[
  {
    "date": "2026-12-14",
    "service": "Example search FR",
    "kind": "search",
    "id": "morena/q1/fr",
    "rank": null,
    "url": null
  },
  {
    "date": "2026-12-14",
    "service": "Example assistant FR",
    "kind": "ai",
    "id": "morena/q1/fr",
    "url": "https://exploreblackwhale.com/fr/questions/morena#q1",
    "supported": true
  }
]
```

Use a positive integer rank and the observed URL for a match. Use two nulls
for a completed search with no match. For an answer without a link, use
`"url": null` and `"supported": false`. Omit untested prompts entirely.
Run `node scripts/visibility/score.mjs /path/to/observations.json` to group
coverage, first places, top ten results, links and supported citations by date,
service, topic and language. Compare like panels across runs. A theme reaches
the search target when at least ten distinct queries rank first in that group.

The private analytics dashboard compares recognised search and AI referrers in
Umami's top 100 over adjacent 7 or 30 day periods. It shows site-wide traffic.
Use the voyage panel for arc-specific measurements. Missing referrers may be
omitted by the browser or fall below the reporting cutoff.

## Weekly report

The web process writes one privacy-minimised JSON line for recognised AI
crawlers and referrals. It records the source, locale, path and HTTP status; it
does not record an IP address, query string, cookie or full referrer URL.

```sh
docker compose --env-file .env.production -f infrastructure/docker/docker-compose.prod.yml logs web --since 168h \
  | sed -n 's/^[^{]*\({.*"message":"discovery visit".*}\)$/\1/p' \
  | jq -s 'group_by([.sourceType,.source,.path,.locale,.status]) | map({sourceType:.[0].sourceType,source:.[0].source,path:.[0].path,locale:.[0].locale,status:.[0].status,visits:length}) | sort_by(-.visits)'
```

Review non-200 responses first, then compare the most crawled entity pages with
Search Console and Bing Webmaster Tools impressions.

## Launch checklist

1. Verify `exploreblackwhale.com` in Google Search Console and Bing Webmaster
   Tools using DNS ownership.
2. Submit `https://exploreblackwhale.com/sitemap.xml` to both services.
3. Confirm that `/robots.txt`, `/llms.txt`, the sitemap, one ability page and one
   event page return 200 to GPTBot, OAI-SearchBot, ClaudeBot and PerplexityBot.
4. Configure the public IndexNow key, deploy it, and submit only URLs whose
   catalogue `modifiedAt` changed.
5. Record baselines on launch day, then repeat at 30, 60 and 90 days: discovered
   and indexed URLs, impressions, queries, crawler visits, AI referrals and
   third-party mentions.

## Community outreach

Publish one useful artefact at a time and adapt the message to each community:

- **Reddit:** invite corrections on one sourced dossier or chronology finding;
  disclose that Ginks maintains the site.
- **Fan forums:** explain the evidence or reconstruction method and link the
  exact source register, not only the homepage.
- **Discord:** share a concise visual or question with the directly relevant
  entity URL; do not repeat the same post across channels.
- **Wikis:** propose factual corrections with chapter citations. Add a Black
  Whale link only where editors consider the archive a useful external source.

Do not exchange links, automate submissions or imply endorsement by a
community. Ranking and model citations are observations, never guarantees.

## Check whether readers can find the archive

Use the same questions in a fresh session with web search enabled. Leave the
domain and project name out of the prompt. Record the date, service, language,
exact question, linked URL and whether the page supports the answer. Keep a
recommendation, a citation, a search result and a visit in separate columns.

| Question                                                                                  | Relevant page         |
| ----------------------------------------------------------------------------------------- | --------------------- |
| Où suivre la guerre de succession de Hunter x Hunter chapitre par chapitre sans spoiler ? | /fr/war               |
| Who are the 14 Kakin princes and their guardian spirit beasts in Hunter x Hunter?         | /war/kakin-princes    |
| Hunter x Hunter Silent Majority suspects evidence by chapter                              | /war/mysteries#silent |
| Hunter x Hunter interactive ship map with rooms and passenger locations                   | /ship                 |
| Hunter x Hunter Succession Contest who knows what character knowledge tracker             | /war/who-knows-what   |

On 14 December 2026, before this release, a one-off web search returned
exploreblackwhale.com in the first ten results for the map and Silent Majority
questions. Count only the site and its subdomains. The repository and videos
can be measured separately. Repeat after the next crawl. Results vary with
language, service and date.

### After deployment

- Check that the production title and the first line of both plain-text guides
  use Explore Black Whale. Compare the public sitemap and guide against the
  six paths defined in `apps/web/src/lib/war/pages.ts`.
- Inspect a French and an English analysis in Google Search Console and Bing
  Webmaster Tools. Check the selected canonical URL against the public path,
  including the language prefix. A filtered or legacy link such as
  `/fr/war?view=council&chapter=400` should declare `/fr/war/kakin-princes`.
- Check the HTTP response without a cookie and then with `userSpoilerLimit=0`.
  The restricted response must keep hidden names out of HTML and JSON-LD.
- Review search crawler visits separately from user-triggered fetches
  (`ChatGPT-User`, `Claude-User`, `Perplexity-User`) and training crawlers.
  Treat user agents and referrers as unverified hints. Some clients omit
  referrers. Only a link observed in an answer confirms a citation.

## Arabic 3D tour rankings by market

Select `arabic-countries` via `VISIBILITY_PANEL` to repeat the same 12 Arabic
tour queries in 22 requested markets. To compare a subset, use a value such
as `arabic-countries:SA,EG,MA`. This works with the existing visibility
workflow and local collector. Leave the panel unchanged to keep the current
weekly campaign. The AI providers do not supply comparable organic ranks.

For a local two-request sample, supply `SERPAPI_KEY` through the environment.
The collector uses the provider quota even for samples.

```sh
VISIBILITY_PANEL=arabic-countries:SA,EG VISIBILITY_PROVIDERS=google \
  VISIBILITY_SAMPLE=true VISIBILITY_MAX_REQUESTS=2 node scripts/visibility/collect.mjs
```

A full run costs 12 requests per selected market per engine, up to 264 for
Google or 528 for `google,bing`. The two ranks come from the same response.
The country parameter selects a search market. It does not establish a
visitor's physical location or guarantee local engine coverage.

Save `arabic-countries.json` from each measurement artifact before comparing
two runs. Local runs overwrite the file in `visibility-results/`.

```sh
node scripts/visibility/country-trends.mjs earlier.json later.json > changes.json
```

- Site rank uses the highest eligible domain result. Tour rank covers
  `/ar/tour`, `/ar/black-whale/tour` and its descendants.
- A missing result applies only to the recorded organic depth. Failed and
  skipped requests have separate counts. A mismatched market fails validation.
  Rows without an echoed market remain visible but do not count toward national
  ranks or rank changes.
- A positive delta means a better rank. Only matching engine, market, ID and
  question text are compared. A change in returned depth can make an entry
  or exit impossible to establish. Such changes are reported as `unknown`.

## Fan theories and creator profiles

The JSON catalogue at `/theories/catalog.json` includes creator profiles, visible
theories and original publication credits. The corresponding RSS feed is
`/theories/feed.xml`. Use the `/fr` prefix for French. Both honour the reading
cookie and the optional `?chapter=410` ceiling. RSS orders entries by source date,
which is distinct from the date a theory entered the archive. A new revision has
its own GUID. These are fan hypotheses, not manga facts.

After deploying both catalogues, select a panel with the repository variable
`VISIBILITY_PANEL` or the environment variable of the same name when running
`node scripts/visibility/collect.mjs` locally.

- An empty value or `questions` keeps the original 500 queries.
- `theories` loads both live catalogues and measures one query per profile and
  theory per language. At 69 creators and 139 theories this is 416 per provider.
- `all` combines both panels. At 916 queries per provider, four providers require
  a request cap of 3,664. Counts can grow. Check the cap before enabling a run.

The two-query sample takes the first bilingual pair of the selected panel.
The collector rejects inconsistent translations or a stale chapter before
calling providers. For creators and theories only the target page in the requested
language counts. The first matching organic result sets the rank. AI citations
still need manual review. See the groups by topic and language in summary.json.
To rescore a campaign use `node scripts/visibility/score.mjs observations.json panel.json`
with files from the same artifact.

## Theory and creator page audit

On the default branch, the weekly visibility workflow and manual runs check the
public site independently of provider campaigns. Run
`node scripts/visibility/audit-theories.mjs` after deployment for the same check.
No provider credentials are needed. The audit never follows redirects and only
requests the public site. It uses three workers with a 300 ms pause per page.

The bilingual JSON catalogues define the expected pages and publication credits.
The audit checks sitemap and RSS membership, discovery links in llms.txt, response
status, indexing directives, canonical and language links, social image URLs
and author attribution in structured data. It inspects the server HTML before
hydration. It does not download the images or measure actual search indexing.

Open the **black-whale-theory-seo** artifact for the full list of URLs and
issues in `theory-seo.json`. Check catalogue and deployment consistency first if
the run stops before checking any pages. A failing audit does not block the
existing campaign job. Changes to the generated HTML or XML format may require
updating the checks.

## Citing a theory or creator

Start at `/theories/sources.md` or `/fr/theories/sources.md`. Both versions
of llms.txt link to this index. The JSON catalogue also includes a `markdown`
URL for the index, each creator and each theory. The corresponding HTML
pages advertise their Markdown representation with an alternate link.

Append `/source.md` to a theory or creator path before the query string.
The reading cookie and `?chapter=` apply to every document, including the
index. Links on historical documents carry the reading limit. An unavailable
profile or theory returns 404. The Markdown response points to the HTML page
for citation and carries the same private cache policy as the JSON export.

Use the publication link and date for attribution. A creator may be discussing
someone else's hypothesis. Preserve source caveats, including missing
transcripts. Related chapters are reading references, not proof of a claim.
The documents omit popularity, plausibility scores and verdicts.

## Short answers with direct links

The theory and creator pages expose two editorial questions each. The same
answers appear in HTML, JSON-LD, the Markdown documents and
`/theories/answers.json` or `/fr/theories/answers.json`. Find this export via
the catalogue's `answers` link or the Markdown index. Each answer has a
localized URL with a fragment and a list of publication URLs in `citations`.
Keep the chapter query before the fragment when sharing historical links.

Theory answers summarize a fan hypothesis and identify the dated source.
Creator answers show up to three examples in source-date order and count
distinct publication URLs separately from theory entries. These counts apply
to the visible catalogue only. A publication credit does not establish who
first proposed the theory. No visitor state or plausibility score is used.

## Exploring the theory knowledge graph

Use `/theories/graph.jsonld` or `/fr/theories/graph.jsonld` for the localized
Schema.org graph. The public JSON catalogue, Markdown directory, llms.txt and
HTML pages point to this export. The optional chapter query and reading cookie
apply before graph construction. Internal IDs in a historical snapshot carry
the same chapter ceiling. The graph omits votes, verdicts and scores.

Index the entries in `@graph` by `@id`. A creator collection groups theory
articles with `hasPart`. Each article links to characters and abilities through
`about`, to visible scenes through `mentions`, and to source works and chapters
through `citation`. A cited work identifies the creator of the publication.
The publication key combines platform, author, date and URL so that a shared
forum thread can carry several credits. Dates alone do not establish priority.
A scene link supplies context without claiming the hypothesis is true.

## Short theory editions (GEO P11)

The full theory documents, creator tools and exports remain in English and
French. The other ten voyage guide languages offer short HTML editions.
For example, use `/ja/theories/silent-majority-kurapika` or prepend `/pt-br`
to an English creator path. Traditional Chinese uses `/zh` and `zh-Hant`.
Each edition includes a localized hypothesis title, original publication
links and dates, embedded JSON-LD and links to both full analyses. The
supporting summary and credit notes remain explicitly marked as English.

When publishing a revision, add a concise title under `id/version` in each
JSON file in `apps/web/src/lib/server/theories/editions`. Keep the old keys
for earlier chapter views. Preserve handles and avoid presenting predictions
as confirmed events. Run `editions.test.ts` to check coverage, source URLs,
language links and chapter limits. Only the clean URLs belong in the sitemap.

## Citing international answers (GEO P12)

Follow the answers link in either short discovery guide. Each
`/theories/answers.json` response includes an `alternates` array of language
tags and absolute feed URLs. Use those URLs directly to retain the effective
chapter and the correct route prefix. For instance, Traditional Chinese uses
`/zh/theories/answers.json`. Treat each language as an edition of the same
records and join on theory ID or creator slug when comparing languages.

The ten short editions expose two answers per page in HTML, JSON-LD and
JSON. Cite the answer URL including its fragment, and retain the original
source URLs in `citations`. Theory entries include source details and the
available English and French credit notes. An unavailable transcript is
flagged in the local language. A title alone does not establish authorship
of an idea. Creator totals count distinct primary publication URLs separately
from theory entries. The counts reflect the reader's chapter limit.

Run `editionAnswers.test.ts` to compare the short editions with their
visible answers, structured data and historical links.

## International Markdown sources (GEO P13)

Follow the `markdown` field of any of the twelve answer feeds to find the
directory, or use the same field on an item or creator for its document.
For instance, `/ja/theories/sources.md` lists the Japanese edition by
creator. Each short HTML edition links to its Markdown document in the
page and through a `text/markdown` alternate.

The short documents include the localized answers, their HTML fragments,
the cited publications and links to the other languages. Supporting
summaries and credit notes marked EN remain in English. A date refers
to a publication and cannot establish priority for an idea. Cite the
HTML page or answer fragment. The exports are private, non-indexable
responses that preserve the effective reading chapter across links.

Run `editionSources.test.ts` to check the directory, individual documents,
answer feeds and chapter boundaries together.

## International theory graphs (GEO P14)

Each of the twelve answer feeds links to its Schema.org graph through
the `graph` field. For example, `/pt-br/theories/graph.jsonld` serves
Brazilian Portuguese. The short HTML editions and Markdown documents
also point to the graph.

Match articles across languages by `identifier` and `version`. Follow
`citation` to distinguish dated publications from manga chapters. A
creator's collection links to its articles through `hasPart`. In short
editions, `encoding.contentUrl` opens the matching Markdown document.
Titles and genre labels use the selected language. English summaries
and credit notes carry an explicit language tag. Archive records and
mystery pages link to the existing English edition.

Use `editionGraph.test.ts` to check internal references, publication
credits, missing translations and chapter limits. For a historical
view, keep the chapter query before any fragment in a node identifier.

## Community links

Use `/cite/links` and `/fr/cite/links` for direct links to public tools.
For a specific plot claim, cite the original chapter and use the relevant brief on
`/cite`. Follow each community’s rules on external links and self-promotion.

In the weekly report, filter on `sourceType == "community"` for document requests
from Reddit, YouTube, GitHub, Fandom and TikTok. Only the matched domain is retained
from the referrer. Missing headers, redirects and apps can hide visits. Repeated
requests can inflate counts. Verify actual links separately in Search Console
and on the referring page before counting a backlink.

For the Arabic tour, use the [sharing guide and manual review log](arabic-community-links.md).
Document referrals also recognise Telegram, X, Discord, Facebook, Instagram and
YouTube short links. Filter the destination path for `/ar/` and check the response status.

### Reading acquisition and returns

Use Umami pageviews for traffic. Filter section_enter on source for document
landings by section and locale. Internal navigation in the same document has
no source. The hostname allowlist is approximate. Unknown includes direct
visits and suppressed referrers. No campaign strings are collected.

For each UTC day, divide events with gap 1d, 2-7d, 8-30d or 31d+ by those
events plus first. Exclude same_day and missing gaps. This estimates the
share of returning browsers, not cohort retention or unique people. Only the
last UTC day is stored locally (ebw.visit.utcDay) after analytics gating.
Clearing storage, concurrent tabs and blocked requests can skew counts.
