---
title: System Architecture & Global Config
sidebar_label: Architecture & Global Config
sidebar_position: 2
---
import Video from '@site/src/components/Video';

# System Architecture & Global Configuration

The ABCD OPAC is controlled by a hierarchy of configuration files. While advanced users can edit these files directly, the system provides a robust **Graphic Interface (GUI)** to manage global parameters, visual identity, and system cache.

<Video src="https://www.youtube.com/embed/0rhztRm5uTI" />

## 1. Global Parameters (GUI)
**Access:** **General** > **Parameters** (`parametros.php`)

This interface is the primary way to configure the behavior and look of your portal. It saves changes directly to the `opac.def` file without requiring manual text editing.

![Parameters](../../../../media/abcd-modules/opac-abcd/opac-admin/editor-opac-def.png)

### Visual Identity
* **Theme (`OPAC_THEME`):** The first option of the *Appearance* panel. Choose which theme the portal uses: the themes of the package (`opac/templates/`) and the ones you installed (`content/opac/themes/`), except the disabled ones; `default` keeps the traditional OPAC look. The themes are installed, previewed and disabled in the [theme manager](../2-appearance/themes.md#5-theme-manager) (`THEMES_DISABLED`).

* **Visitors can choose the theme (`THEME_SWITCH`, `THEME_SWITCH_LIST`):** `Y` shows a theme selector in the top bar, with the themes checked below it (none checked: every installed theme). Default `N`. See [OPAC Themes](../2-appearance/themes.md#4-theme-chosen-by-the-visitor).

* **Logo:** You can upload an image file (PNG, JPG) directly through the interface to replace the site logo.
![Logo](../../../../media/abcd-modules/opac-abcd/opac-admin/opac-layout-logo.png)

* **Favicon (ShortIcon):** Upload the small icon displayed in the browser tab.
![Favicon](../../../../media/abcd-modules/opac-abcd/opac-admin/opac-layout-favicon.png)

* **Styles (CSS):** Select the color scheme (e.g., `styles.css`, `dark.css`) from the dropdown menu.
![alt text](../../../../media/abcd-modules/opac-abcd/opac-admin/opac-layout-darkmod.png)

* **Link Logo:** Define the URL where users are redirected when clicking the logo (usually the library homepage).

### Content & Text
* **Page Title:** The text displayed in the browser's title bar (e.g., "Central Library Catalog").
* **Footer Text:** A short text line for copyright or contact info appearing at the bottom of every page.

### Security & Technical
* **CAPTCHA:** Enable Google reCAPTCHA integration to protect forms against bots.
* **Charset:** Select the character encoding (UTF-8 or ISO-8859-1).
    * *Note:* This must match your database encoding to avoid character display errors (like `Ã£`).

### Search Engine (Performance & Ranking)
To ensure system stability and prevent server timeouts (`max_execution_time`) when searching very large databases, the OPAC includes an intelligent **Relevance Gate**. Calculating keyword relevance across tens of thousands of records is highly CPU-intensive. This mechanism limits heavy text-scoring algorithms on massive result sets while ensuring the total number of hits remains accurate.

Here is what each parameter controls:

* **`SHOW_ALL_RECORDS` (Y/N):** 
  Search with no term. With `N` (default), an empty search or `$` asks the user for a search term. With `Y` it lists every record of the databases, which is slow on large databases.
* **`RELEVANCE_GATE_ENABLED` (Y/N):** 
  Activates the volume protection mechanism. When set to `Y`, the system will monitor the total number of results found before attempting to score them.
* **`RELEVANCE_MAX_SCORED` (Integer):** 
  The threshold limit (default is `3500`). If a broad search returns more records than this limit, the system bypasses the heavy relevance scoring and performs a fast fallback sort by MFN (chronological order of entry). 
  *Important:* This does **not** hide records or truncate the total count. The user will still see the exact total (e.g., "12,015 records found"), but a transparent warning message will appear suggesting they refine their search with more specific keywords to enable relevance ranking.
* **`RELEVANCE_CACHE_ENABLED` (Y/N):** 
  Enables the temporary storage of the heavy sorting operations for search results. This drastically speeds up pagination, sorting changes, and format switching within the same search session by preventing the server from recalculating the entire array on every page click. Since the version after v4.1.0, the facet counts of a search are cached under the same switch, so changing pages does not recount the facets either.
* **`RELEVANCE_CACHE_TTL` (Integer):** 
  Cache Time-To-Live in seconds (default is `300`, which equals 5 minutes). Determines how long the sorted cache remains valid before the system discards it and forces a fresh database query. This value is honoured per entry (older versions always used the general one-hour cache lifetime). The same TTL applies to cached facets.
* **`CACHE_MAX_MB` (Integer):** 
  Maximum size of the `opac/cache/` folder in MB (default `256`, `0` = no limit). Above it, the automatic cleaning removes the oldest entries (see [Cache Management](#2-cache-management)).

---

## 2. Cache Management
**Access:** **Global Parameters** > **Cache Management** (Bottom of the page)

To improve performance, the OPAC caches search results (including relevance scoring arrays), facet calculations, record details, counts of external sources, sitemaps and the records sections of the home pages in the `opac/cache/` directory.

![Cache Management](../../../../media/abcd-modules/opac-abcd/opac-admin/settings/cache-management.png)

The panel shows how many files the cache holds, its size, the size limit and the time of the last automatic cleaning.

### Automatic cleaning

The cache cleans itself. At most every 15 minutes, a new entry triggers a cleaning that:

1. removes the expired files (older than one hour, or than the lifetime of the entry);
2. removes temporary files left by an interrupted write;
3. when the folder is still larger than **Maximum size of the cache**, removes the oldest files until it is at 80% of the limit.

The limit is set in **Search Engine (Performance & Ranking)** > **Maximum size of the cache (MB)** (`CACHE_MAX_MB` in `opac.def`, default `256`, `0` = no limit). The [Diagnostics](../4-tools/diagnostics.md) page warns when the folder is above it.

:::info Changed after v4.1.0
Up to v4.1.0 an expired file was only removed when the same entry was read again, so the folder grew without limit: a crawler that walked every record of a database left one file per record, format, language and theme. Files are now also written through a temporary file, so a visitor never reads half an entry.
:::

The cache folder must be writable by the web server. Without it, the OPAC works, but every page goes to the databases again (see [Robots, Crawlers and Indexing](robots.md#6-cache-of-the-opac)).

:::info Changed after v4.1.0
Up to v4.1.0 the relevance cache was written but never read back, because the stored data did not match the format the reader expected. It now works as described: page 2, 3... of the same search reuse the sorted list instead of querying every database again.
:::

### When to Clear Cache?
You should click the **Clear cache now** button if:
1.  You made changes to `opac.def` or `bases.dat` that are not appearing.
2.  You updated a PFT format, but records still show the old layout.
3.  The OPAC seems "stuck" on old search results after a massive database update.


* **Action:** The system deletes the cached entries (`*.cache`), temporary files and cached sitemaps, ensuring that the next user request generates fresh data.

---

## 3. The Backend: `config_opac.php` & `opac.def`
Although the GUI handles most daily tasks, understanding the underlying files is crucial for troubleshooting and advanced architecture.

### The Bootloader: `config_opac.php`
Located in the root of the OPAC, this script initializes the environment.
* **`$db_path`**: The absolute path to the `bases` folder.
* **`$lang`**: The priority logic for language detection.
* **`$restricted_opac`**: Defines if the portal requires login (`Y`) to view the home page.

### The Configuration File: `opac.def`
The GUI described above writes to this INI file located in `bases/opac_conf/opac.def`.

**Example Content:**
```ini
[OPAC]
OpacHttp=http://localhost:9090/opac/
OPAC_THEME=default
Logo=logoabcd.png
link_logo=[http://my-library.org](http://my-library.org)
TituloPagina=My Library Catalog
footer_text=© 2024 Library Systems
styles=styles.css
CAPTCHA=Y
THEME_SWITCH=N
THEME_SWITCH_LIST=
THEMES_DISABLED=

; Search Engine Performance
SHOW_ALL_RECORDS=N
RELEVANCE_GATE_ENABLED=Y
RELEVANCE_MAX_SCORED=3500
RELEVANCE_CACHE_ENABLED=Y
RELEVANCE_CACHE_TTL=300
CACHE_MAX_MB=256

```

:::warning 
URL Configuration
The parameter **`OpacHttp`** is critical. It must match your server's public URL exactly. If images break or AJAX searches fail, check this value in the file manually.

Since the version after v4.1.0, the search autocomplete also uses `OpacHttp` to find its endpoint. Installations where the OPAC is the root of the domain (for example `https://catalog.example.org/` with Central on another port or subdomain) only need `OpacHttp=https://catalog.example.org/`; editing `autocompletar.js` by hand is no longer necessary. If `OpacHttp` is empty, the script falls back to the old behaviour (everything before `/opac` in the address).
:::

---

## 4. The `opac_conf` Directory Structure

The `bases/opac_conf/` folder contains the "Global Configuration" assets that apply to all databases.

* **`bases.dat`**: The master list of databases available in the OPAC.
* **`lang.tab`**: Maps language codes (en, es, pt) to human-readable names.
* **`formatos.dat`**: Defines the output options (ISO, Word, Print) available in the toolbar.
* **`record_toolbar.tab`**: Controls which icons appear above records (Print, Reserve, etc.).

```
