---
id: opac-performance
title: OPAC Performance and Session
sidebar_label: OPAC Performance
---

# OPAC Performance and Session

Every request the OPAC makes to the ISIS databases goes through WXIS. Depending on `$postMethod`, each call is either an HTTP POST to the `cgi-bin` (`$postMethod=1`, required on most commercial hosts) or a local process execution (`$postMethod=0`). In both cases the fixed cost of a call is much higher than the work done inside it: on Linux a call takes a few milliseconds, while on Windows with Apache it can take from 0.3 to more than 2 seconds. **The number of WXIS calls per page is what decides how fast the OPAC feels.**

## What changed after v4.1.0

| Area | Before | Now |
|---|---|---|
| Facets | one WXIS call per facet, per database | **one call per database**, all facets in the same call |
| Result cards | one or two calls per record (record + restriction check) | **one call per database** for all records of the page (`unique_list.xis`), restriction read in the same call |
| Relevance cache | written but never read (format mismatch) | read back; pages 2, 3... reuse the sorted list |
| Cache lifetime | `RELEVANCE_CACHE_TTL` ignored (always 1 hour) | TTL honoured per entry |
| Facet counts | recalculated on every page | cached with the search (`RELEVANCE_CACHE_*`) |
| Autocomplete | a request on every keystroke | 500 ms delay, previous request cancelled |
| Session lock | held during the whole search | released early on the results page and in `json.php` |

With the example databases, a search for `maria` went from 58 WXIS calls to 11 on the first page, and to one or two when moving between pages. The HTML produced is the same as before.

### Developer notes

* **Facets** (`opac/components/facets.php`): the formats of all facets are joined in one PFT, each prefixed with a marker line `@@FACET:n@@`; the response is split back per facet.
* **Cards** (`templates/default/views/record_card.php` + `central/dataentry/wxis/opac/unique_list.xis`): `opac_prefetch_cards()` sends the list of MFNs (`Mfns=1,2,3`) and receives every record separated by `@@REC:mfn@@`. When the database has a restriction tag, its value comes in a `@@RESTRICTION@@...@@` line and is checked by `opac_check_restriction()`. If no prefetched data is available, the old one-record call (`unique.xis`) is used.
* **Cache** (`opac/functions/opac_cache.php`): `opac_cache_set($key, $data, $ttl = null)` accepts a lifetime per entry. Files live in `opac/cache/` and are removed by **Clean Cache** in the administration.
* **Autocomplete** (`assets/js/autocompletar.js`): the endpoint is built from the JavaScript constant `OpacBaseUrl`, printed by the page header from `OpacHttp`. This makes it work when the OPAC is the root of the domain.

## Session shared with Central

The OPAC and Central share the same PHP session cookie (`PHPSESSID`): `config_opac.php` starts the session before `session_name()` is set for the OPAC. Because of this, **OPAC code must never call `session_destroy()` or `session_unset()`**, otherwise a librarian logged in to Central in the same browser is logged out.

Since the version after v4.1.0:

* the OPAC inactivity timeout and `logout.php` remove only the OPAC keys (`user_id`, `user_name`, `user_photo`, `user_type`, `captcha_validated`) and the OPAC activity timestamp (`OPAC_LAST_ACTIVITY`);
* pages that only read the session (the search results page, `json.php`) call `session_write_close()` early, so parallel requests (autocomplete, facets, record details) do not wait for each other.

When writing new OPAC code that changes the session, clear only your own keys and do not keep the session open longer than needed.
