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
| **Theme** | `opac/templates/<theme>/` | Prints the HTML, CSS, images and small presentation helpers |

The rule is: **the engine prepares the data, the theme only prints it.** A theme should not call WXIS, read `.def` files or touch the session. The existing views are being migrated to this contract part by part; some views in `templates/default/views/` still contain engine code and will be cleaned up in the next versions.

## Minimal theme

```
opac/templates/mytheme/
├── theme.def
└── assets/css/theme.css
```

`theme.def`:

```ini
NAME=My theme
DESCRIPTION=Short text shown in the selector
VERSION=1.0
AUTHOR=My Institution
PARENT=default
```

Select it in **Parameters > Appearance > Theme** (or set `OPAC_THEME=mytheme` in `opac_conf/opac.def`). Every file the theme does not have is taken from its parent and finally from `default`.

## How files are resolved

The active theme is read from `OPAC_THEME` and validated (folder name `^[a-z0-9_-]{1,64}$`, folder must exist). The resolution chain is:

```
active theme → PARENT → PARENT's PARENT (up to 5 levels) → default → legacy path in opac/
```

Paths containing `..` are rejected.

## Functions available to themes

All of them are defined in `opac/functions/theme.php` and loaded with the OPAC.

### `get_template_file($path)`

Returns the absolute path of a file following the chain above. Used with `include`:

```php
<?php include get_template_file("views/nav_pages.php"); ?>
```

If no theme has the file, it returns the legacy path inside `opac/`, so files that were not moved yet keep working.

### `theme_asset_url($path, $cache_bust = true)`

Returns the public URL (based on `OpacHttp`) of a CSS, JS or image file of the theme chain, with `?v=<modification time>` appended. Returns an empty string if no theme has the file, so the caller can skip the tag:

```php
<?php $logo = theme_asset_url('assets/img/logo-museum.svg'); ?>
<?php if ($logo !== '') : ?><img src="<?= e($logo) ?>" alt=""><?php endif; ?>
```

`assets/css/theme.css` is loaded automatically by the page header when it exists.

### `render_template($view, $vars = [], $return = false)`

Renders a view in an **isolated scope**: the template sees only the variables passed in `$vars`, plus `$msgstr` (translations) and `$lang`. With `$return = true` it returns the HTML instead of printing it.

```php
render_template('views/record_card.php', [
    'title'  => $title,
    'author' => $author,
    'mfn'    => $mfn,
]);
```

This is the function new and migrated views use. It makes the contract explicit: anything the template needs must be passed by the engine.

### `e($value)`

Escapes a value for HTML text and attributes (`htmlspecialchars` with `ENT_QUOTES | ENT_SUBSTITUTE`, UTF-8). Use it for every value printed by a template.

### `opac_active_theme()`, `opac_theme_chain()`, `opac_list_themes()`

Return the active theme name, the resolution chain (active first, `default` last) and the installed themes with their `theme.def` data.

## `functions.php` and hooks

If a theme has a `functions.php`, it is loaded at start-up, after the `functions.php` of its parents (default first, active theme last). Use it to register hooks with the same API used by plugins (`central/common/hooks.php`):

```php
<?php
// opac/templates/mytheme/functions.php
abcd_add_hook('opac_footer_end', function ($html) {
    return $html . '<p class="museum-credit">Images © My Museum</p>';
});
```

Hooks currently available in the OPAC:

| Hook | Where | Data |
|---|---|---|
| `opac_head_end` | end of `<head>` | HTML string |
| `opac_topbar_menu` | top menu | HTML string |
| `opac_sidebar_facets` | after the facets | HTML string, search expression |
| `opac_record_toolbar` | record toolbar (detail) | HTML of the native buttons |
| `opac_footer_end` | end of the footer | HTML string |

Callbacks receive the current data and must return it (modified or not). See [Plugins](../plugins/plugins.md) for priorities and more details.

## Page layout

Since part 2 (ABCD2 #804), the page skeleton is also part of the theme. `head.php` and `head-my.php` load the configuration, send the HTTP headers and check access, then include:

| File | Content |
|---|---|
| `layout/html_head.php` | `<html>`, `<head>` and the opening `<body>` (shared by `head.php` and `head-my.php`) |
| `layout/page_start.php` | top bar, main containers, sidebar (facets) and search box |
| `layout/page_end.php` | footer scripts, the `opac_footer_end` hook and the end of the document |
| `partials/search_box.php` | box with the search form chosen by the engine (`$search_form_file`) |
| `partials/modals/*.php` | `record_detail`, `reserve_confirm`, `processing`, `permalink`, `login` |

`views/footer.php` closes the containers, prints the footer and includes the modals and `layout/page_end.php`.

The data these files print is prepared by `opac/functions/layout.php`: `opac_menu_items()` (`menu.info`), `opac_footer_data()` (`footer.info` and `side_bar.info`), `opac_home_query()`, `opac_online_services_enabled()`, `opac_user_first_name()`, `opac_show_login_modal()` and `opac_turnstile_enabled()`. A theme should call these functions instead of reading the files itself.

## Views of the `default` theme

`opac/templates/default/views/` currently contains: `content_home.php`, `dropdown_db.php`, `footer.php`, `nav_pages.php`, `record_card.php`, `search_header.php`, `sidebar.php`, `sort_dropdown.php` and `topbar.php`. A theme can override any of them by placing a file with the same relative path in its own folder.

:::warning Overriding views during the migration
While the migration is in progress, some of these views still hold engine logic (for example `record_card.php` prepares the WXIS call for the result cards). If you copy one of them into your theme, keep the PHP functions it declares, and check it again after each update. Prefer overriding CSS and using hooks until the view is migrated to `render_template()`.
:::

## Roadmap

1. Foundation: theme selection, inheritance, `theme_asset_url`, `render_template`, hooks (done).
2. Page skeleton: `head.php` and `footer.php` split into layout, partials and modals (done).
3. Results list.
4. Search forms and facets.
5. Record detail and selection.
6. Secondary pages (login, loans, reservations, etc.).
7. Record format per theme (`RECORD_FORMAT` in `theme.def`) and a first new theme.
