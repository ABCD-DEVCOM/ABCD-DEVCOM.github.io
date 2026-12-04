---
title: OPAC Themes
sidebar_label: Themes
sidebar_position: 5
---

# OPAC Themes

Starting with the version after v4.1.0, the OPAC has a **theme system**, similar to the one used by Omeka or WordPress. A theme is a folder that holds the files responsible for the look of the portal: page layout, page parts, CSS and images. The search engine, the ISIS/WXIS calls and the configuration stay outside the theme, so the same catalogue can be presented as a traditional library OPAC, a museum collection, an archive or a photo album just by switching the theme.

## 1. Themes included

| Theme | Folder | For | Example database |
|---|---|---|---|
| **Default** | `default` | Traditional library OPAC (the ABCD layout) | all |
| **Album** | `album` | Photo album: results in a grid of images, record details with a gallery | `biblo` |
| **Museum** | `museum` | Museum collection: each result is an object label with image, name, maker, date, material and accession number | `spectrum` |
| **Archive** | `archive` | Archival description (ISAD(G)): each result is an entry of a finding aid, the details show the ISAD(G) areas and the levels above and below | `isadg` |

`default` is the main theme and the last fallback of every other theme. Never delete it.

![Album theme](../../../../media/abcd-modules/opac-abcd/opac-admin/themes/theme-album.png)

![Museum theme](../../../../media/abcd-modules/opac-abcd/opac-admin/themes/theme-museum.png)

![Archive theme](../../../../media/abcd-modules/opac-abcd/opac-admin/themes/theme-archive.png)

### Themes and display formats

The album, museum and archive themes need display formats of their own in the database. Each theme declares the formats it prefers in its `theme.def` (see below):

| Theme | Results list | Record details |
|---|---|---|
| Album | `album_list` | `album` |
| Museum | `museum_list` | `museum` |
| Archive | `archive_list` | `archive` |

The formats are registered in `<base>_formatos.dat` like any other format. When a database has them, the theme uses them; when it does not, the records are shown with the formats of the database (the ones marked `Y` in `<base>_formatos.dat`), so a theme never leaves a database without display.

The format used for a record is chosen in this order:

1. the format chosen by the visitor in the format selector;
2. the first format of the theme (`RECORD_FORMAT` or `RECORD_DETAIL_FORMAT`) that the database has;
3. the format marked `Y` in `<base>_formatos.dat` (3rd column for the results list, 4th column for the record details);
4. the first format of the list.

The example databases `biblo`, `spectrum` and `isadg` already come with these formats.

## 2. Choosing the theme of the OPAC

**Access:** **OPAC Configuration** > **Appearance** > **Themes** > **Use in the OPAC**, or **General** > **Parameters** > **Appearance** panel > **Theme**

The list shows the themes of the ABCD package (`opac/templates/`) and the themes you installed (`content/opac/themes/`), using the name and description declared in their `theme.def`. Disabled themes are not offered. The choice is saved in `bases/opac_conf/opac.def`:

```ini
OPAC_THEME=default
```

If the key is missing, or points to a folder that does not exist, the OPAC uses `default`.

:::tip Theme per context
Each OPAC context (`?ctx=...`) has its own `opac_conf/opac.def`, so different contexts of the same installation can use different themes (for example, the library catalogue with `default` and the museum collection with `museum`).
:::

## 3. Theme of a database

**Access:** **OPAC Configuration** > select the database > **Theme of the database** (see [Theme of a Database](../3-databases/theme.md))

A database can have a theme of its own, different from the theme of the OPAC. The choice is saved in `bases/<base>/opac/theme.def`:

```ini
OPAC_THEME=museum
```

"Same theme as the OPAC" removes the key, and the database follows `OPAC_THEME` of `opac.def` again.

* The pages of the database (its home page, its search results, its records) use its theme.
* In the search of all databases, the records of this database keep the templates and formats of its theme, while the rest of the page follows the theme of the OPAC. This allows, for example, a library catalogue where the museum objects are still shown as object labels.

In the examples, `spectrum` uses `museum` and `isadg` uses `archive`.

## 4. Theme chosen by the visitor

**Access:** **OPAC Configuration** > **General** > **Parameters** > **Appearance** panel

| Option | Key in `opac.def` | Description |
|---|---|---|
| Visitors can choose the theme | `THEME_SWITCH` | `Y` shows a theme selector (palette icon) in the top bar, next to the language selector. Default `N`. |
| Themes offered to visitors | `THEME_SWITCH_LIST` | Themes offered, separated by commas. None checked: every installed theme. The theme of the OPAC is always offered and listed first. |

![Theme selector](../../../../media/abcd-modules/opac-abcd/opac-admin/themes/theme-switch.png)

The choice is kept in the visitor's session (one per context). A few rules keep the selector useful:

* a theme is only offered when a database of the page can show its records with it. On the pages of a database without album formats, for example, the album theme is not offered;
* when there is nothing to choose, the selector is hidden;
* a database with a theme of its own keeps it, and its pages do not show the selector.

The theme of a page is decided in this order: theme of the database of the page > theme chosen by the visitor > `OPAC_THEME` > `default`.

## 5. Theme manager

**Access:** **OPAC Configuration** > **Appearance** > **Themes** (`themes.php`)

![Theme manager](../../../../media/abcd-modules/opac-abcd/opac-admin/settings/themes.png)

Each installed theme has a card with its screenshot (`screenshot.png` in the theme folder), name, description, folder, version, author, license, the theme it is based on, its display formats, the databases that have those formats and the databases that chose it. Problems are shown on the card, for example a `PARENT` that is not installed or formats that no database has.

| Button | What it does |
| :--- | :--- |
| **Preview** | Opens the OPAC with the theme **only for you** (you must be logged in to Central). A yellow bar at the top of the OPAC says which theme you are seeing and ends the preview. Visitors keep seeing the normal theme. **Preview with** opens the preview on a database that fits the theme. |
| **Use in the OPAC** | Makes it the theme of the OPAC (`OPAC_THEME`). |
| **Enable** / **Disable** | A disabled theme cannot be chosen for the OPAC, for a database or by the visitors. It still gives its files to the themes based on it. `default`, the theme of the OPAC and themes chosen by a database cannot be disabled. |
| **Remove** | Deletes an installed theme and its files. Only for disabled themes you installed; themes of the ABCD package cannot be removed. |

The disabled themes are saved in `opac.def`:

```ini
THEMES_DISABLED=album,mytheme
```

## 6. Installing a theme

Themes made by you or by other institutions are installed in `content/opac/themes/`, outside the folders of the ABCD package, so updates of ABCD do not touch them.

1. In **Install a theme**, choose the zip of the theme and click **Install**.
2. The theme is installed **disabled**. Use **Preview** to check it with your databases.
3. Click **Enable**, and then **Use in the OPAC** or choose it for a database.

The zip must have `theme.def` at the root or in one folder; the folder (or the name of the zip, when `theme.def` is at the root) is the name of the theme. Only files used by themes are accepted (PHP, CSS, JavaScript, images, fonts, `.def`, `.json`, `.txt`, `.md`, `.html`, `.pft`), up to 2000 files and 30 MB unpacked; hidden files, links and paths outside the folder are refused. A theme cannot have the name of a theme of the package.

A zip of a theme already installed **updates** it when its `VERSION` is higher. The previous version is kept in `content/opac/themes/.backup/`. When `REQUIRES_ABCD` is higher than the installed ABCD version, the theme is refused.

You can also copy the folder of a theme into `content/opac/themes/` by hand. The PHP `zip` extension is needed to install from the page, and the web server must be able to write in `content/opac/themes/`.

:::tip Changing a theme of the package
Do not edit the folders of `opac/templates/`: an update of ABCD replaces them. Create a theme with another name in `content/opac/themes/`, with `PARENT=<theme>` in its `theme.def`, and put in it only the files you change.
:::

## 7. Folder structure

```
opac/templates/              ← themes of the ABCD package
├── default/                 ← traditional OPAC (always present, never delete)
│   ├── theme.def
│   ├── layout/              ← <head>, start and end of the page
│   ├── views/               ← pages (results, advanced search, my account, ...)
│   ├── partials/            ← parts of the pages (result card, facets, record, ...)
│   └── assets/              ← CSS, JS and images (optional)
├── album/
│   ├── theme.def
│   ├── assets/css/theme.css
│   ├── assets/css/records.css
│   └── partials/results/card.php
content/opac/themes/         ← themes installed by you
└── mytheme/                 ← only what changes
    ├── theme.def
    ├── screenshot.png       ← shown on the card of the theme manager
    └── assets/css/theme.css
```

Theme folder names may contain only lowercase letters, digits, `-` and `_` (up to 64 characters).

### `theme.def`

A plain `KEY=VALUE` file describing the theme. Lines starting with `#` are comments.

```ini
NAME=Museum
DESCRIPTION=Museum collection: object labels with image
VERSION=1.0
AUTHOR=My Institution
LICENSE=GPL-3.0
URL=https://example.org/abcd-themes
REQUIRES_ABCD=4.1
PARENT=default
RECORD_FORMAT=museum_list
RECORD_DETAIL_FORMAT=museum
```

* **`NAME`** and **`DESCRIPTION`**: shown in the theme selectors.
* **`VERSION`** and **`AUTHOR`**: information for whoever maintains the theme. `VERSION` also decides whether a zip updates an installed theme.
* **`LICENSE`** and **`URL`**: license and site of the theme, shown on its card.
* **`REQUIRES_ABCD`**: lowest version of ABCD the theme works with.
* **`PARENT`**: the theme this one inherits from. Leave it empty to inherit directly from `default`.
* **`RECORD_FORMAT`**: display formats preferred for the results list, in order of preference, separated by commas (names of `<base>_formatos.dat`, with or without `.pft`). Empty: always the format of the database.
* **`RECORD_DETAIL_FORMAT`**: the same for the record details.

## 8. Inheritance (fallback)

A theme only needs the files it wants to change. When the OPAC looks for a file, it searches in this order:

1. the active theme (in `opac/templates/`, then in `content/opac/themes/`);
2. its `PARENT` (and the parent's parent, up to 5 levels);
3. `default`;
4. the old location of the file in the OPAC (compatibility with installations that still have customised files there).

So a theme with only `theme.def` and `assets/css/theme.css` already works: it is the default OPAC with a different stylesheet. The album theme, for example, has only its CSS and the result card.

## 9. CSS of the theme

* **`assets/css/theme.css`**: if the active theme (or one of its parents) has it, the OPAC loads it after the base stylesheets. Only **one** `theme.css` is loaded, the first one found: a theme with its own `theme.css` **replaces** the `theme.css` of its parent. To keep the rules of the parent, copy them into your file or import the parent's stylesheet at the top of it, for example `@import url("/opac/templates/museum/assets/css/theme.css");`.
* **`assets/css/records.css`**: rules for the records only. It is loaded on pages that mix databases (search of all databases) when a database has this theme as its own, so its records keep their look inside the theme of the OPAC.

Both are loaded with a version suffix (`?v=...`) that changes whenever the file is edited, so browsers do not keep an old copy.

The colours and CSS defined in **Appearance** keep working with any theme. If a theme rule and an Appearance setting style the same element, normal CSS precedence decides, so test both together.

## 10. Updating ABCD with your own theme

Keep your themes in `content/opac/themes/` and do not edit `opac/templates/`. Updates replace `default` and the themes that come with ABCD, but `content/` is left untouched, and anything your theme does not override comes from the new version of its parent and of `default`.

If your theme overrides a file of `default` (a view or a partial), compare it with the new version after each update, since the variables it receives may change.

For developers: see [Creating OPAC Themes](../../../../abcd-advanced/web-architecture/opac-themes.md).
