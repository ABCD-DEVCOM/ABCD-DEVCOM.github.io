---
title: Robots, Crawlers and Indexing
sidebar_label: Robots and Indexing
sidebar_position: 11
---

# Robots, Crawlers and Indexing

A public catalogue is visited by people and by programs. Some programs are welcome: the search engines (Google, Bing and others) bring readers to the collection. Others are not: crawlers that copy whole sites to train AI models, marketing (SEO) crawlers that sell link reports, and scrapers that read every record of a database, one after the other, from many addresses at once.

Each page of the OPAC runs one or more queries on the ISIS databases (WXIS). A person opens a few pages per minute; a crawler can ask for dozens per second, and a few of them are enough to leave the catalogue slow or out of service for everybody.

The OPAC protects itself in four layers:

| Layer | What it does | Who it stops |
| :--- | :--- | :--- |
| **1. Indexing rules** | `robots.txt`, robots meta tags, canonical links and sitemap tell search engines what to read. | Well-behaved crawlers. |
| **2. Crawler barrier** | Before any session or database query, the OPAC checks who is asking and answers `403` to crawlers that must stay out. | Crawlers that ignore `robots.txt` but say who they are. |
| **3. Limits** | Pages per minute for each address and pages built at the same time. | Scrapers that pretend to be a common browser. |
| **4. Self-cleaning cache** | Popular answers are kept for a while, and the cache folder cleans itself. | Repeated work and a full disk. |

All of this is configured on one page:

**Access:** **OPAC Configuration** > **General** > **Robots and indexing** (`settings/opac/robots.php`).

:::info New after v4.1.0
The indexing rules, the crawler barrier, the limits and the automatic cleaning of the cache are new in the version after v4.1.0. Older versions served every crawler as a visitor, created a session file for each of their requests and never cleaned `opac/cache`.
:::

:::tip Protect the server too
These protections run inside ABCD, in PHP. Some attacks wear the web server out before PHP is even called (for example, thousands of slow connections that are never finished). The settings of Apache, Nginx, PHP-FPM and of services such as Cloudflare are explained in [Protecting the Server Against Bots](../../../../abcd-install/server-protection.md). Both pages are meant to be used together.
:::

---

## 1. Status of the page

The top of the page shows the current state:

![Robots and indexing](../../../../media/abcd-modules/opac-abcd/opac-admin/settings/robots-indexing.png)

| Line | Meaning |
| :--- | :--- |
| **robots.txt matches the settings below** | The file in that folder is the same as the text the page builds now. |
| **There is no robots.txt in this folder** | The file does not exist yet. Click **Save** with that folder selected in **Write robots.txt in**. |
| **The robots.txt of this folder differs from the text below** | The file exists, but its content is not the text the page builds from the current settings. See [The file "differs"](#the-file-differs) below. |
| **The OPAC cache folder is writable** | `opac/cache/` can be written by the web server. If it cannot, every record shown goes to the database again, and crawlers weigh much more. See [Fixing File Permissions](../../../../abcd-install/fixing-permissions-linux.md). |
| **No public address given** | `OPAC_URL` is empty, so the address of the current access is used. Fill it in when Central is reached by another address or port (see section 2.4). |

---

## 2. Indexing rules (robots.txt, meta tags and sitemap)

### 2.1 What can be indexed

Only the pages that describe the collection should appear in a search engine. Every search, facet or page of results is a new address, so a crawler that follows them would never finish and would query the databases thousands of times for nothing.

| Page | Robots meta tag | In search engines? |
| :--- | :--- | :--- |
| Home page of the site | `index, follow` | Yes |
| Home page of a database (`index.php?base=marc`) | `index, follow` | Yes |
| Permanent link of a record | `index, follow` | Yes |
| Search results, facets, pages 2, 3... | `noindex, follow` | No |
| Alphabetical index, selection, advanced search | `noindex, follow` | No |
| User area (`myabcd`) | `noindex, nofollow` | No |
| Any page, when the OPAC requires a login (`RESTRICTED_OPAC=Y`) | `noindex, nofollow` | No |

The indexable pages also get a **canonical link**: one address per record, without the language and the other parameters of the visit, so the same record does not appear several times in Google.

The JSON answers of the OPAC (record details, autocomplete, counts of external sources) are sent with the header `X-Robots-Tag: noindex`.

### 2.2 Indexing

* **Allow search engines to index the OPAC** (`ROBOTS_INDEX`): ticked by default. Unticked, every page gets `noindex, nofollow` and `robots.txt` asks every crawler to stay out. Use it for test servers and for catalogues that must not appear in search engines.

### 2.3 robots.txt

`robots.txt` is a text file at the root of the domain (`https://library.example.org/robots.txt`). Well-behaved crawlers read it before anything else and obey it. It is a request, not a lock: crawlers that ignore it are handled by the barrier (section 3).

| Option | Result |
| :--- | :--- |
| **Recommended** (default) | Search engines come in, but do not follow searches, facets, the alphabetical index or the user area. Central, `upgrade/` and `update_manager.php` are always excluded. |
| ↳ **Block crawlers that collect pages to train AI** | Adds a group with GPTBot, ClaudeBot, CCBot, Google-Extended, GoogleOther, Bytespider, meta-externalagent and other AI crawlers, with `Disallow: /`. |
| ↳ **Block marketing and SEO crawlers** | Adds a group with AhrefsBot, SemrushBot, MJ12bot, DotBot and others, with `Disallow: /`. |
| ↳ **Delay asked between requests** | `Crawl-delay` in seconds (default `5`, `0` = none). Bing, Yandex and others respect it; Google ignores it. |
| **Allow every crawler** | Only Central and the update scripts are excluded. |
| **Ask every crawler to stay out** | `Disallow: /` for everybody. |

Agents that fetch a page **because a person asked for it** (ChatGPT-User, Claude-User, Perplexity-User) are not blocked: they act like a browser and bring readers to the collection. Search engines run by AI companies to send people to sites (OAI-SearchBot, Claude-SearchBot) are treated like search engines.

**Rules of the institution:** lines added at the end of the file, stored in `bases/opac_conf/robots_extra.txt`. Example, to keep an image folder out of search engines:

```text
User-agent: *
Disallow: /docs/private/
```

The box **Text of robots.txt** at the end of the page shows the file exactly as it will be written.

### 2.4 Public address of the OPAC

**Public address of the OPAC** (`OPAC_URL`) is the address readers use, for example `https://library.example.org/opac/`. It is used in the sitemap, in the canonical links and in the paths of `robots.txt`.

Fill it in whenever Central is opened by another address than the public one: another port (`http://server:9090`), an internal name, or a VPN.

### 2.5 Where robots.txt is written

Crawlers only read `robots.txt` at the **root of the domain**. Where that is depends on how the server publishes ABCD:

| How the site is published | Public address of the OPAC | Write robots.txt in |
| :--- | :--- | :--- |
| The domain points to `htdocs/` (standard installation) | `https://library.example.org/opac/` | `.../htdocs/robots.txt` |
| The domain points only to the `opac/` folder (Central on another port or name) | `https://library.example.org/` | `.../htdocs/opac/robots.txt` |
| ABCD is in a subfolder of another site, or behind another server | any | **Do not write** and copy the text to the root of that site |

When the public address ends in `/` right after the domain, the page understands that the domain points to the `opac/` folder: it offers that folder first and writes the paths without `/opac/` (`Disallow: /buscar_integrada.php` instead of `Disallow: /opac/buscar_integrada.php`).

Check the result by opening the link shown on the page (for example `https://library.example.org/robots.txt`) in a browser.

#### The file "differs"

The page keeps no record of changes. Each time it opens, it builds the text from the current settings and compares it with each file, ignoring line endings (Windows or Linux) and spaces at the start and at the end. Any other difference shows **differs**. The usual causes:

* the file is the one shipped in the installation package, written before the settings of your site were saved;
* the public address was changed after the file was written (the paths change);
* the file was copied from another folder, made for another public address;
* the file was really edited by hand.

Compare the file with the box **Text of robots.txt**, then click **Save** with the right folder selected. A folder the public cannot reach (for example `htdocs/` when the domain points to `opac/`) can be left as it is.

### 2.6 Sitemap

**Publish the sitemap of the records** (`SITEMAP=Y`, off by default) turns on `opac/sitemap.php`, a list of the permanent link of each visible record. With it, search engines find the records without walking the searches, which is the lightest way to have a catalogue indexed.

* Only databases that have the **permanent link** button and no IP restriction are listed.
* Large databases are split into pages (`sitemap.php?base=marc&page=2`), each one built with a single query.
* The lists are kept in `opac/cache` for 24 hours.
* The address of the sitemap is added to `robots.txt` (`Sitemap: https://.../sitemap.php`). You can also send it in Google Search Console and Bing Webmaster Tools.

---

## 3. Crawler barrier

`robots.txt` only works with crawlers that want to obey it. The barrier is the first thing that runs on every page of the OPAC, **before the session is opened and before any database query**. It looks at the `User-Agent` of the request (the name the program gives itself) and decides:

| Verdict | Answer | Session |
| :--- | :--- | :--- |
| **Blocked** (AI crawler, SEO crawler, automation tool, no User-Agent, impossible browser, own list) | `403 Forbidden`, 14 bytes of text, no theme | No |
| **Known crawler** (search engines, web archives, agents of a person) | The page, as usual | No |
| **Visitor** | The page, as usual | Yes, when needed |

A blocked request costs the server almost nothing: no PHP session, no theme, no WXIS.

![Crawler barrier](../../../../media/abcd-modules/opac-abcd/opac-admin/settings/robots-barrier.png)

### 3.1 Groups that can be blocked

| Option | Blocks | Default |
| :--- | :--- | :--- |
| **Turn on the crawler barrier** | Switch of the whole barrier. | On |
| **AI crawlers** | The same list used in `robots.txt` (GPTBot, ClaudeBot, CCBot, Google-Extended, GoogleOther, Bytespider...). | On |
| **Marketing and SEO crawlers** | The same list used in `robots.txt` (AhrefsBot, SemrushBot, MJ12bot...). | On |
| **Automation tools** | HeadlessChrome, PhantomJS, SlimerJS, Puppeteer, Playwright, Selenium, Scrapy. | On |
| **Requests without a User-Agent** | Every browser sends one; scripts often do not. | On |
| **Impossible browsers** | Chrome or Firefox with a version number that does not exist yet (see 3.2). | On |
| **Log the blocks** | Writes each block in the daily log (section 5). | On |

:::note Automated tests
If your institution uses Selenium, Playwright or another tool to test the OPAC, add its name to **Always allow**, or untick **Automation tools** while the tests run.
:::

### 3.2 Impossible browsers

Scrapers often invent a browser name with a random version, for example `Chrome/199.0.0.0`. ABCD knows a recent version of Chrome and of Firefox and its release date, and computes from today's date the highest version that can exist, counting a new version every two weeks (the pace of Chrome since September 2026; Firefox is slower) plus a safety margin. Anything above it is an invented version.

The limit moves with the date, so the list never needs updating, and a real browser is never blocked: the margin is generous on purpose.

:::caution What this rule does not catch
A scraper that copies the name of a real, current browser passes this check. Those are held by the limits (section 4) and by the server (see [Protecting the Server Against Bots](../../../../abcd-install/server-protection.md)).
:::

### 3.3 Crawlers that are always served

These crawlers are recognised and served **without a session**: Googlebot, Google-InspectionTool, Storebot-Google, bingbot, DuckDuckBot, Applebot, YandexBot, Qwantbot, Baiduspider, SeznamBot, Yeti, archive.org_bot, ia_archiver, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User and Perplexity-User.

Any other program whose name looks like a crawler (`bot`, `crawler`, `spider`...) and is not in a blocked group is also served without a session.

:::info Googlebot and GoogleOther
Google uses several names. **Googlebot** indexes the pages for Google Search and is always served. **GoogleOther** is used by Google for research and product development, and **Google-Extended** controls the use of the content to train AI: both are in the AI group. A line with an address of Google (for example `66.249.x.x`) and `GoogleOther` in the log is therefore expected.
:::

### 3.4 Lists of the institution

| Field | Use |
| :--- | :--- |
| **Also block** | One name per line, compared with any part of the User-Agent, without case. Example: `ExampleScraper`. |
| **Always allow** | One name per line, checked **before any other rule**. Use it for the monitoring tool of the institution, a harvester of a partner, or a test tool. |

A User-Agent can be faked by anybody. **Always allow** therefore opens the barrier to anyone who uses that name: prefer names that are specific to your tool.

### 3.5 Trusted proxies

The barrier and the limits need the real address of the visitor. When the OPAC is behind a reverse proxy, a load balancer or a service such as Cloudflare, every request seems to come from the proxy.

Proxies send the address of the visitor in the header `X-Forwarded-For`. That header can be written by anybody, so ABCD **ignores it** unless the request comes from an address listed in **Trusted proxies** (one IP or range per line, IPv4 or IPv6, for example `10.0.0.0/8` or `2400:cb00::/32`). The page shows the address your own request came from, which helps to find the address of the proxy.

| Situation | What to fill in |
| :--- | :--- |
| No proxy (Apache or IIS answers the visitors directly) | Nothing. |
| Load balancer of a cloud provider, Nginx in front of Apache | The internal range of the proxy. |
| Cloudflare | The ranges published at [cloudflare.com/ips](https://www.cloudflare.com/ips/), or configure `mod_remoteip` (see the server page) and leave this field empty. |

Invalid lines are listed and ignored when you save.

---

## 4. Limits

Some scrapers pretend to be a common browser and spread their requests over hundreds of addresses. No name gives them away, but they need many more pages than a person. The limits hold them without affecting readers.

![Limits](../../../../media/abcd-modules/opac-abcd/opac-admin/settings/robots-limits.png)

### 4.1 Pages per minute

| Field | Default | Meaning |
| :--- | :--- | :--- |
| **Limit the pages per minute of each address** | On | Switch of the limit. |
| **Per IP address** | `120` | Pages of the OPAC that one address can open in a minute. |
| **Per network** | `600` | The same for the whole network of the address (IPv4 `/24`, IPv6 `/48`), which catches scrapers that rotate addresses inside the same provider. |

Above the limit the visitor gets `429 Too Many Requests` with a `Retry-After` header until the end of the minute. Only the PHP pages of the OPAC are counted: images, styles and scripts are not. A reader rarely opens more than 20 pages in a minute.

**No limit per minute:** addresses or networks that must never be limited, one per line. Add here:

* the public address of the library network, when all its computers (reading room, staff) go out to the Internet through a single address;
* laboratories and classrooms that use the catalogue in group activities;
* monitoring tools of the institution.

### 4.2 Pages at the same time

| Field | Default | Meaning |
| :--- | :--- | :--- |
| **Limit the pages built at the same time** | On | Switch of the limit. |
| **Slots** | `0` (automatic) | How many pages can be built at the same moment. Automatic means 4 per processor of the server, between 4 and 64. When PHP cannot read `/proc` (`open_basedir`), tell the number of processors in Apache with `SetEnv NUMBER_OF_PROCESSORS 2`. |

When all the slots are taken, the OPAC gives priority to the people already using it:

| Visitor | Waits for a free slot | Then |
| :--- | :--- | :--- |
| Has a session (was already browsing) | up to 5 seconds | `503` |
| New visitor | up to 1.5 seconds | `503` |
| Known crawler (search engines) | does not wait | `503` |

The answer `503 Service Unavailable` carries `Retry-After: 10`. Search engines understand it and come back later, without removing the pages from their index. The line **Taken now** shows how many slots are in use when the page was opened.

Raise the number of slots on servers with fast disks and several processors when the log shows `Server busy` at times of normal use; lower it on small servers that become slow before the slots run out.

### 4.3 How the counters work

The counters use **APCu** when the PHP extension is installed and on, otherwise small files in the temporary folder of the system. The slots use file locks, released by PHP at the end of each request, even when a page fails. If the counters cannot be written for any reason, the OPAC lets the request through: a problem in the protection never takes the catalogue down.

### 4.4 Answers sent by the protection

| Code | When | Body |
| :--- | :--- | :--- |
| `403 Forbidden` | Blocked by the barrier | `403 Forbidden` |
| `429 Too Many Requests` | Above the pages per minute | `429 Too Many Requests`, `Retry-After` until the end of the minute |
| `503 Service Unavailable` | No free slot | `503 Service Unavailable`, `Retry-After: 10` |

All three are plain text of a few bytes, with `Cache-Control: no-store` and `X-Robots-Tag: noindex`.

---

## 5. Blocks of the day

**Blocked today** shows, for the current day, the total of blocked requests and the five most frequent reasons, User-Agents and addresses. It answers the first question of any slowness: *is it a crawler, and which one?*

| Reason | Meaning |
| :--- | :--- |
| AI crawler | Name in the AI group. |
| SEO crawler | Name in the SEO group. |
| Automation tool | Headless browser or scraping framework. |
| No User-Agent | Request without a name. |
| Impossible browser | Version of Chrome or Firefox that does not exist yet. |
| Own list | Name in **Also block**. |
| Limit per minute | Address or network above the limit (one line per address and minute, not one per request). |
| Server busy | No free slot (one line per address and minute). |

The log is a text file per day, `bases/opac_conf/logs/bots_YYYY-MM-DD.log`, next to the search logs. Files older than 14 days are removed automatically. Each line has the time, the address, the reason and the User-Agent, separated by `|`:

```text
10:42:07|203.0.113.14|ai:GPTBot|Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)
10:42:31|198.51.100.9|rate:ip 198.51.100.9|Mozilla/5.0 (Windows NT 10.0; Win64; x64) ... Chrome/160.0.0.0 Safari/537.36
```

To count the reasons of a day on Linux:

```bash
cut -d'|' -f3 bases/opac_conf/logs/bots_2026-12-20.log | cut -d: -f1 | sort | uniq -c | sort -rn
```

The [Diagnostics](../4-tools/diagnostics.md) page shows whether the barrier is on, how many requests it refused today and the limits in use.

---

## 6. Cache of the OPAC

The OPAC keeps answers that are asked often in `opac/cache/`: record details, search results, facets, counts of external sources, sitemaps and the records sections of the home pages (10 minutes). A record already in the cache is shown without any database query.

Since the version after v4.1.0 the folder cleans itself: at most every 15 minutes, the expired files are removed, and when the folder is larger than **Maximum size of the cache** (`CACHE_MAX_MB`, default 256 MB) the oldest files are removed too, until it is at 80% of the limit. The size and the button to clear the cache are in **General** > **Parameters** (see [Cache Management](general.md#2-cache-management)).

The cache folder must be writable by the web server. Without it, the OPAC works, but every page goes to the databases and crawlers weigh much more.

---

## 7. The settings file: bot_guard.json

The settings of the barrier and of the limits are saved in `bases/opac_conf/bot_guard.json`. The file is optional: without it, the defaults below apply. Use the page to change it; the reference is useful for automated installations and for copying the settings to another server.

```json
{
    "enabled": true,
    "block_ai": true,
    "block_seo": true,
    "block_tools": true,
    "block_empty_ua": true,
    "impossible_browsers": true,
    "log": true,
    "rate_limit": true,
    "ip_per_minute": 120,
    "subnet_per_minute": 600,
    "busy_limit": true,
    "slots": 0,
    "blocked": [],
    "allowed": [],
    "trusted_proxies": [],
    "rate_exempt": []
}
```

| Key | Type | Page field |
| :--- | :--- | :--- |
| `enabled` | true/false | Turn on the crawler barrier |
| `block_ai`, `block_seo`, `block_tools`, `block_empty_ua`, `impossible_browsers` | true/false | Groups of section 3.1 |
| `log` | true/false | Log the blocks |
| `blocked`, `allowed` | list of texts | Also block, Always allow |
| `trusted_proxies` | list of IPs or ranges | Trusted proxies |
| `rate_limit`, `ip_per_minute`, `subnet_per_minute` | true/false, numbers (`0` = no limit) | Pages per minute |
| `rate_exempt` | list of IPs or ranges | No limit per minute |
| `busy_limit`, `slots` | true/false, number (`0` = automatic) | Pages at the same time |

The keys of the indexing rules are in `opac.def`:

```ini
ROBOTS_INDEX=Y
ROBOTS_TXT=recommended
ROBOTS_BLOCK_AI=Y
ROBOTS_BLOCK_SEO=Y
ROBOTS_CRAWL_DELAY=5
SITEMAP=N
OPAC_URL=https://library.example.org/opac/
CACHE_MAX_MB=256
```

| Key | Values |
| :--- | :--- |
| `ROBOTS_INDEX` | `Y` (default) or `N` |
| `ROBOTS_TXT` | `recommended` (default), `allow_all` or `block_all` |
| `ROBOTS_BLOCK_AI`, `ROBOTS_BLOCK_SEO` | `Y` or `N` |
| `ROBOTS_CRAWL_DELAY` | seconds, `0` to `60` |
| `SITEMAP` | `Y` or `N` (default) |
| `OPAC_URL` | public address of the OPAC, or empty |
| `CACHE_MAX_MB` | size limit of `opac/cache` in MB, `0` = no limit |

---

## 8. Questions and problems

**A reader says the catalogue answers "429 Too Many Requests".**
The address of the reader went over the pages per minute. This usually means many people share one public address (library network, university, mobile operator). Add that address or network to **No limit per minute**, or raise **Per IP address**.

**The log shows "Server busy" at normal times.**
All the slots were taken. Check first whether a crawler is behind it (the other lines of the log, the access log of the server). If the traffic is real, raise **Slots** or improve the server (see the server page).

**Our monitoring or harvesting tool is blocked.**
Add a specific part of its User-Agent to **Always allow**. If it does not send a User-Agent, configure one in the tool.

**Google stopped indexing the catalogue.**
Check that **Allow search engines to index the OPAC** is ticked, that `robots.txt` at the root of the domain is the one of this page, and that `RESTRICTED_OPAC` is `N`. Publishing the sitemap helps Google find the records.

**The protection is on, but the server is still slow or does not answer.**
Look at the access log of the web server and at the number of open connections. If requests do not even reach PHP, the problem is at the server level: follow [Protecting the Server Against Bots](../../../../abcd-install/server-protection.md).

**Can I turn everything off?**
Yes. Untick **Turn on the crawler barrier**, **Limit the pages per minute** and **Limit the pages built at the same time**, then save. The OPAC then behaves like older versions, except that crawlers still get no session.
