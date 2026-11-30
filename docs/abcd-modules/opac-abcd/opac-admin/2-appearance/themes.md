---
title: OPAC Themes
sidebar_label: Themes
sidebar_position: 5
---

# OPAC Themes

Starting with the version after v4.1.0, the OPAC has a **theme system**, similar to the one used by Omeka or WordPress. A theme is a folder under `opac/templates/` that holds the files responsible for the look of the portal (page parts, CSS, images and small PHP hooks). The search engine, the ISIS/WXIS calls and the configuration stay outside the theme, so the same catalogue can be presented as a traditional library OPAC, a museum collection, an archive or a photo album just by switching the theme.

:::info Work in progress
The foundation is in place: theme selection, inheritance and the functions that themes use. The current OPAC layout is now the **`default`** theme. The page header and footer are already in the theme; the other parts (results, record display, secondary pages) are being moved into the theme folder step by step, without visual changes. A new theme can already override the CSS, the page skeleton (`layout/`), the search box and modals (`partials/`), the views in `views/`, and add hooks.
:::

## 1. Choosing the theme

**Access:** **OPAC Configuration** > **General** > **Parameters** > **Appearance** panel > **Theme**

The list shows every folder in `opac/templates/` that contains a `theme.def` file, using the name and description declared in it. The choice is saved in `bases/opac_conf/opac.def`:

```ini
OPAC_THEME=default
```

If the key is missing, or points to a folder that does not exist, the OPAC uses `default`.

:::tip Theme per context
Each OPAC context (`?ctx=...`) has its own `opac_conf/opac.def`, so different contexts of the same installation can use different themes (for example, the library catalogue with `default` and the museum collection with another theme).
:::

## 2. Folder structure

```
opac/templates/
├── default/                 ← traditional OPAC (always present, never delete)
│   ├── theme.def
│   ├── functions.php        ← optional: hooks of the theme
│   ├── assets/
│   │   └── css/theme.css    ← optional: loaded automatically
│   ├── layout/              ← page skeleton (html_head, page_start, page_end)
│   ├── partials/            ← search box and modals
│   └── views/               ← page parts (record_card.php, nav_pages.php, ...)
└── museum/                  ← your theme
    ├── theme.def
    └── assets/css/theme.css
```

Theme folder names may contain only lowercase letters, digits, `-` and `_` (up to 64 characters).

### `theme.def`

A plain `KEY=VALUE` file describing the theme:

```ini
NAME=Museum
DESCRIPTION=Collection view with large images
VERSION=1.0
AUTHOR=My Institution
PARENT=default
```

* **`NAME`** and **`DESCRIPTION`**: shown in the theme selector.
* **`VERSION`** and **`AUTHOR`**: information for whoever maintains the theme.
* **`PARENT`**: the theme this one inherits from. Leave it empty to inherit directly from `default`.

## 3. Inheritance (fallback)

A theme only needs the files it wants to change. When the OPAC looks for a file, it searches in this order:

1. the active theme;
2. its `PARENT` (and the parent's parent, up to 5 levels);
3. `default`;
4. the old location of the file in the OPAC (compatibility with installations that still have customised files there).

So a theme with only `theme.def` and `assets/css/theme.css` already works: it is the default OPAC with a different stylesheet.

## 4. CSS of the theme

If the active theme (or one of its parents) has `assets/css/theme.css`, the OPAC loads it automatically after the base stylesheets, with a version suffix (`?v=...`) that changes whenever the file is edited, so browsers do not keep an old copy.

The colours and CSS defined in **Appearance** keep working with any theme. If a theme rule and an Appearance setting style the same element, normal CSS precedence decides, so test both together.

## 5. Updating ABCD with your own theme

Keep your themes in their own folders and do not edit `templates/default/`. Updates replace `default`, but your theme folder is left untouched, and anything it does not override comes from the new `default`.

For developers: see [Creating OPAC Themes](../../../../abcd-advanced/web-architecture/opac-themes.md).
