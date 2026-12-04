---
title: Database Homepage
sidebar_label: Database Homepage
sidebar_position: 5
---

# Database Homepage

When the visitor selects a database (`opac/?base=<base>`), the OPAC can show a home page of its own, made of **sections** in the order you choose: a presentation text, the opening hours, a carousel of records, an external page. A museum can present its new acquisitions while the library shows its opening hours and a welcome text, each one on its own database.

![Home page of a database](../../../../media/abcd-modules/opac-abcd/opac-admin/themes/database-home.png)

**Access:** **OPAC Configuration** > select the database > **Database homepage**

![Sections editor](../../../../media/abcd-modules/opac-abcd/opac-admin/themes/database-home-editor.png)

## 1. Sections

Use **Add section** to add a section of one of the types below. Each section has:

* an optional **title**;
* **Show**: unchecked, the section is kept but not shown (useful to prepare a section in advance);
* the buttons ▲ ▼ to change the order and ✕ to remove it.

| Type | Content |
|---|---|
| **Text** | Free text written with the HTML editor (formatting, links, images, tables). |
| **Opening hours** | Rows of *days* and *hours* (for example "Mon to Fri" / "9 am to 5 pm") and a note. Use **Add row** for more rows. |
| **Records** | Records of the database, shown as a list/grid or as a carousel (see below). |
| **External page** | An address (URL) shown inside the page, with the height in pixels (100 to 5000). |

The same type can be used more than once, for example two carousels with different searches.

**Save** keeps the form open and shows a confirmation message. **View in the OPAC** opens the home page of the database in a new tab.

### Records section

| Option | Description |
|---|---|
| **Records** | **The latest** (highest MFNs), **Result of a search expression** (for example `TIP_MINERALOGIA`, with the prefixes of the database), or **Range of MFNs** (from / to). |
| **How many** | 1 to 50 records. |
| **Display** | **List / grid**, as in the search results, or **Carousel**, a row that scrolls sideways with arrows. |

The records are shown with the cards of the results list, using the theme and the list format of the database, so a museum database with the museum theme shows object labels with images. The restriction settings of the database ([Restricted Records](restricted-access.md)) are applied as in the search results.

With a search expression, the latest records found (highest MFNs) come first.

## 2. Where the configuration is saved

```
bases/<base>/opac/<lang>/<base>_home.json
```

The file stays inside the folder of the database, so it travels with it when the database is copied to another installation. As with the other files of `opac/<lang>/`, each language has its own home page: change the language of Central to edit the home page of another language.

Example (`spectrum`):

```json
{
    "version": 1,
    "sections": [
        {"type": "records", "enabled": true, "title": "New acquisitions",
         "source": "latest", "count": 12, "display": "carousel"},
        {"type": "text", "enabled": true, "title": "",
         "html": "<p>Welcome to the museum collection.</p>"},
        {"type": "hours", "enabled": true, "title": "Opening hours",
         "rows": [["Mon to Fri", "9 am to 5 pm"], ["Sat", "9 am to 12 pm"]],
         "note": "Closed on holidays"}
    ]
}
```

When no section is marked to show, or the file does not exist, the OPAC shows the home page of the site.

:::info Older home page file
Older versions saved the home page of a database in `opac_conf/<lang>/<base>_home.info`, with one line `[LINK]`, `[TEXT]` or `[MFN]`. When there is no `.json`, that file is still read and shown as one section. Saving in the editor writes the new `.json`; the old file is not changed.
:::

## 3. Themes

The home page is part of the theme (`views/base_home.php` and one partial per section type in `partials/base_home/`), so a theme can change how each section looks. See [Creating OPAC Themes](../../../../abcd-advanced/web-architecture/opac-themes.md).
