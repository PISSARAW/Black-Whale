# Search and AI discovery operations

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

| Question                                                                                  | Relevant page                               |
| ----------------------------------------------------------------------------------------- | ------------------------------------------- |
| Où suivre la guerre de succession de Hunter x Hunter chapitre par chapitre sans spoiler ? | /fr/war                                     |
| Who are the 14 Kakin princes and their guardian spirit beasts in Hunter x Hunter?         | /war/kakin-princes                          |
| Hunter x Hunter Silent Majority suspects evidence by chapter                              | /war/mysteries#silent                       |
| Hunter x Hunter interactive ship map with rooms and passenger locations                   | /ship                                       |
| Hunter x Hunter 3D Greed Island fan game online browser                                   | https://greed-island.exploreblackwhale.com/ |
| Hunter x Hunter Succession Contest who knows what character knowledge tracker             | /war/who-knows-what                         |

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
