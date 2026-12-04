---
id: opac-themes
title: Creating OPAC Themes
sidebar_label: OPAC Themes (developers)
---

# Creating OPAC Themes

This page is for developers who want to build a theme for the ABCD OPAC. For selecting a theme in the administration panel, see [OPAC Themes](../../abcd-modules/opac-abcd/opac-admin/2-appearance/themes.md).

## Engine and theme

The theme system separates two layers:

| Layer | Where | Responsibility |
|---|---|---|
| **Engine** | `opac/*.php`, `opac/functions/`, `opac/includes/`, `opac/components/` | Reads configuration, calls WXIS, applies restrictions, prepares the data |
| **Theme** | `opac/templates/<theme>/` (themes of the package) or `content/opac/themes/<theme>/` (themes installed by the user) | Prints the HTML, CSS, images and small presentation helpers |

The rule is: **the engine prepares the data, the theme only prints it.** A theme does not call WXIS, read `.def` files or touch the session. Every page of the OPAC follows this contract: the engine script builds an array of data and calls `render_template()` with a view of the theme.

## Minimal theme

```
content/opac/themes/mytheme/
├── theme.def
├── screenshot.png          (optional, shown in the theme manager)
└── assets/css/theme.css
```

Themes you write go to `content/opac/themes/`, which updates of ABCD do not touch. `opac/templates/` holds only the themes of the package; a theme of the user cannot have the name of one of them.

`theme.def`:

```ini
NAME=My theme
DESCRIPTION=Short text shown in the selector
VERSION=1.0
AUTHOR=My Institution
PARENT=default
RECORD_FORMAT=
RECORD_DETAIL_FORMAT=
```

Preview it and choose it in **OPAC Configuration > Appearance > Themes** (or set `OPAC_THEME=mytheme` in `opac_conf/opac.def`). Every file the theme does not have is taken from its parent and finally from `default`.

`RECORD_FORMAT` and `RECORD_DETAIL_FORMAT` list, in order of preference, the display formats (names in `<base>_formatos.dat`) the theme wants for the results list and for the record details. They are inherited from the parent when empty. See [Themes and display formats](../../abcd-modules/opac-abcd/opac-admin/2-appearance/themes.md#themes-and-display-formats).

## Which theme is active

`opac_active_theme()` returns the first valid theme of this list:

1. the theme of the record being rendered (`render_record_template()`, see below);
2. `$GLOBALS['active_theme']`, when set by code;
3. the theme of the database of the page: `OPAC_THEME` in `<db_path><base>/opac/theme.def`, when the page shows one database (`?base=` without `modo=integrado`);
4. the theme chosen by the visitor (`THEME_SWITCH=Y`, `?theme=<name>`, kept in the session for each `db_path`), when a database of the page fits it;
5. `OPAC_THEME` in `opac_conf/opac.def`;
6. `default`.

A theme name must match `^[a-z0-9_-]{1,64}$` and its folder must exist.

## How files are resolved

```
active theme → PARENT → PARENT's PARENT (up to 5 levels) → default → legacy path in opac/
```

Each theme of the chain is looked up first in `opac/templates/` and then in `content/opac/themes/`. Paths containing `..` are rejected.

## Functions available to themes

They are defined in `opac/functions/theme.php` and loaded with the OPAC.

### `render_template($view, $vars = [], $return = false)`

Renders a view in an **isolated scope**: the template sees only the variables passed in `$vars`, plus `$msgstr` (translations) and `$lang`. With `$return = true` it returns the HTML instead of printing it.

```php
render_template('partials/results/detail_button.php', [
    'base' => $base,
    'mfn'  => $mfn,
]);
```

Each view and partial of `default` lists the variables it receives in its header comment. A theme that overrides the file receives the same variables.

### `render_record_template($base, $view, $vars = [], $return = false)`

Same as `render_template()`, but with the theme of the database `$base` active while the file is rendered (when the database has a theme of its own). Used for the records of the search of all databases, where each record follows the theme of its database.

### `get_template_file($path)`

Returns the absolute path of a file following the chain above. If no theme has the file, it returns the legacy path inside `opac/`.

### `theme_asset_url($path, $cache_bust = true)`

Returns the public URL (based on `OpacHttp`) of a CSS, JS or image file of the theme chain, with `?v=<modification time>` appended. Returns an empty string if no theme has the file, so the caller can skip the tag:

```php
<?php $logo = theme_asset_url('assets/img/logo-museum.svg'); ?>
<?php if ($logo !== '') : ?><img src="<?= e($logo) ?>" alt=""><?php endif; ?>
```

### `e($value)`

Escapes a value for HTML text and attributes (`htmlspecialchars` with `ENT_QUOTES | ENT_SUBSTITUTE`, UTF-8). Use it for every value printed by a template.

### Other functions

| Function | Returns |
|---|---|
| `opac_active_theme()` | name of the active theme |
| `opac_theme_chain()` | resolution chain (active first, `default` last) |
| `opac_list_themes()` | installed themes with their `theme.def` data |
| `opac_theme_info($theme)` | `theme.def` of a theme |
| `opac_base_theme($base)` | theme of a database (`<base>/opac/theme.def`), or null |
| `opac_theme_record_formats($key)` | formats of `RECORD_FORMAT` or `RECORD_DETAIL_FORMAT` of the active theme chain |
| `opac_theme_pick_format($available, $key, $base)` | first preferred format the database has, or null |
| `opac_theme_fits_base($theme, $base)` | true when the database can show its records with the theme |
| `opac_theme_dir($theme)`, `opac_theme_url($theme)` | folder and URL of a theme, in the package or in `content/` |
| `opac_user_content_dir($sub)`, `opac_user_content_url($sub)` | folder and URL of `content/opac/<sub>/` (files of the user: `themes`, `uploads/home`...). `ABCD_CONTENT_PATH` and `ABCD_CONTENT_URL` in `config.php` change them |

## CSS

* `assets/css/theme.css` is loaded by the page header when the active theme chain has it. Only the first one found in the chain is loaded, so a child theme with its own `theme.css` replaces the parent's: import the parent's file at the top when you want to keep its rules.
* `assets/css/records.css` holds the rules for the records of the theme only. On pages that mix databases, it is loaded for each database that has this theme as its own (when it is not the theme of the page), so its records keep their look. The album, museum and archive themes put the result card rules there and import it from `theme.css`.

## `functions.php` and hooks

If a theme has a `functions.php`, it is loaded at start-up, after the `functions.php` of its parents (default first, active theme last). Use it to register hooks with the same API used by plugins (`central/common/hooks.php`):

```php
<?php
// opac/templates/mytheme/functions.php
abcd_add_hook('opac_footer_end', function ($html) {
    return $html . '<p class="museum-credit">Images © My Museum</p>';
});
```

Hooks available in the OPAC:

| Hook | Where | Data |
|---|---|---|
| `opac_head_end` | end of `<head>` | HTML string |
| `opac_topbar_menu` | top menu | HTML string |
| `opac_sidebar_facets` | after the facets | HTML string, search expression |
| `opac_record_toolbar` | record toolbar (detail) | HTML of the native buttons |
| `opac_footer_end` | end of the footer | HTML string |

Callbacks receive the current data and must return it (modified or not). See [Plugins](../plugins/plugins.md) for priorities and more details.

## Files of the `default` theme

### Layout

`head.php` and `head-my.php` load the configuration, send the HTTP headers and check access, then include:

| File | Content |
|---|---|
| `layout/html_head.php` | `<html>`, `<head>` and the opening `<body>` |
| `layout/page_start.php` | top bar, main containers, sidebar (facets) and search box |
| `layout/page_end.php` | footer scripts, the `opac_footer_end` hook and the end of the document |
| `views/topbar.php` | top bar (menu, language, theme selector, login) |
| `views/sidebar.php` | sidebar of the results |
| `views/footer.php` | footer; includes the modals and `layout/page_end.php` |
| `partials/search_box.php` | box with the search form chosen by the engine |
| `partials/theme_switch.php` | theme selector of the top bar (`THEME_SWITCH=Y`) |
| `partials/modals/*.php` | `record_detail`, `reserve_confirm`, `processing`, `permalink`, `login` |

Data: `opac/functions/layout.php` (`opac_menu_items()`, `opac_footer_data()`, `opac_home_query()`, `opac_online_services_enabled()`, `opac_user_first_name()`, `opac_show_login_modal()`, `opac_turnstile_enabled()`, `opac_theme_switch_data()`).

### Pages (`views/`)

| View | Page | Engine |
|---|---|---|
| `content_home.php` | home page of the site | `index.php` |
| `base_home.php` | home page of a database (sections) | `index.php?base=`, `inicio_base.php` / `functions/base_home.php` |
| `results.php` | search results | `buscar_integrada.php` / `functions/results.php` |
| `advanced.php` | advanced search | `avanzada.php` / `functions/search_forms.php` |
| `alphabetical_index.php`, `dictionary.php` | browsing by index | `views/alfabetico.php`, `diccionario_integrado.php` / `functions/browse.php` |
| `selection.php`, `print_selection.php`, `export_word.php` | selected records | `views/view_selection.php`, `components/sendto*.php` / `functions/selection.php` |
| `mail_sent.php` | records sent by e-mail | `controllers/control_mail.php` / `functions/send.php` |
| `login.php`, `my_account.php` | user area | `login.php`, `myabcd/index.php` / `functions/account.php` |

### Partials (`partials/`)

| Folder | Files |
|---|---|
| `results/` | `card.php`, `card_pft.php`, `card_restricted.php`, `detail_button.php`, `header.php`, `highlight.php`, `pagination.php`, `sort_dropdown.php` |
| `search/` | `free.php`, `detailed.php`, `detailed_form.php`, `database_menu.php`, `facets.php`, `query_terms.php` |
| `record/` | `content.php`, `toolbar.php`, `restricted.php`, `permalink_open.php`, `permalink_not_found.php` |
| `selection/` | `records.php`, `record.php`, `toolbar.php`, `float_bar.php`, `mail_form.php`, `reserve_form.php` |
| `browse/` | `dictionary_desktop.php`, `dictionary_mobile.php`, `index_script.php` |
| `account/` | `user.php`, `loans.php`, `reservations.php`, `fines.php`, `suspensions.php` |
| `base_home/` | `text.php`, `hours.php`, `records.php`, `link.php`, `slides.php` (one per section type). `slides.php` receives `$section['rows']` (`image`, `heading`, `text`, `link`, already checked and with the full address of the image), `interval` and `height` |

### The result card

The result cards are produced by WXIS in a single call for the page. `partials/results/card_pft.php` is the frame of the card written in the ISIS formatting language (PFT): HTML goes inside quotes and `mfn`, `mstname` are PFT. It includes the record format (`$content_pft`). The lines produced for each record are then printed by `partials/results/card.php` (`$base`, `$mfn`, `$lines`), where `@@@` marks the place of the details button.

A theme that changes the look of the results usually overrides only `card.php` (the album, museum and archive themes add a class to the card) and provides list formats (`RECORD_FORMAT`) for the databases.

## Example: the themes included

| Theme | Files | Formats |
|---|---|---|
| `album` | `theme.def`, `assets/css/theme.css`, `assets/css/records.css`, `partials/results/card.php`, `partials/results/card_pft.php` | `album_list`, `album` (database `biblo`) |
| `museum` | same files | `museum_list`, `museum` (database `spectrum`) |
| `archive` | same files | `archive_list`, `archive` (database `isadg`) |

They are a good starting point for a new theme: copy one of them to a new folder in `content/opac/themes/`, change its name and `theme.def`, and adjust the CSS. Or create a theme with `PARENT=museum` (for example) and only the files you change.

## Packaging a theme

A theme is distributed as a zip with `theme.def` at the root or in one folder (the name of the theme). Administrators install it in **OPAC Configuration > Appearance > Themes**; see [Installing a theme](../../abcd-modules/opac-abcd/opac-admin/2-appearance/themes.md#6-installing-a-theme).

* Raise `VERSION` in each release: a zip updates an installed theme only when its version is higher.
* Set `REQUIRES_ABCD` when the theme uses functions of a recent version.
* `LICENSE`, `URL` and `screenshot.png` are shown on the card of the theme.
* Only files used by themes are accepted (PHP, CSS, JavaScript, images, fonts, `.def`, `.json`, `.txt`, `.md`, `.html`, `.pft`), up to 2000 files and 30 MB unpacked.
