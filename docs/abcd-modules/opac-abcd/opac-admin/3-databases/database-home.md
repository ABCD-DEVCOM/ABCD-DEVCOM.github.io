---
title: Database Homepage
sidebar_label: Database Homepage
sidebar_position: 5
---

# Database Homepage

When the visitor selects a database (`opac/?base=<base>`), the OPAC can show a home page of its own, made of **sections** in the order you choose: featured slides, a presentation text, the opening hours, a carousel of records, an external page. A museum can present its new acquisitions while the library shows its opening hours and a welcome text, each one on its own database.

![Home page of a database](../../../../media/abcd-modules/opac-abcd/opac-admin/themes/database-home-slides.jpg)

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
| **Featured slides** | Large images with a heading, a text and a link, that change by themselves (see below). |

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

### Featured slides section

Large images with a heading, a short text and an optional link, as on the home pages of many libraries and museums: news, exhibitions, new services.

![Featured slides in the editor](../../../../media/abcd-modules/opac-abcd/opac-admin/themes/slides-editor.png)

For each slide:

| Field | Description |
|---|---|
| **Image** | Send a JPG, PNG, GIF or WebP file, or type the address of an image (`https://...`). Wide images, about 1600 x 500 pixels, look best. |
| **Heading** and **Text** | Shown over the bottom of the image. Both are optional. |
| **Link** | Address opened when the slide is clicked: a page of the OPAC (`buscar_integrada.php?base=spectrum&...`) or of another site (`https://...`). Optional. |

Use **Add slide** for more slides and ▲ ▼ ✕ to order or remove them. A slide without image is dropped when saving.

| Option | Description |
|---|---|
| **Seconds between slides** | 0 to 30. With **0** the slides change only by the arrows. Default 6. |
| **Height** | 150 to 800 pixels. Default 380. |

In the OPAC the visitor changes the slides with the arrows, the dots below them, the arrow keys or, on phones, by sliding a finger. The automatic change stops while the mouse or the keyboard is on the slides, and is off for visitors who asked their system for reduced motion.

Images sent in the editor are saved with a new name in `content/opac/uploads/home/` (outside the folders of the ABCD package, so updates keep them) and kept in the `.json` as `uploads/home/<file>`. SVG files are not accepted. The web server must be able to write in that folder.

:::tip
Old images are not deleted when a slide is removed. Remove the files you no longer use from `content/opac/uploads/home/` from time to time.
:::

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
        {"type": "slides", "enabled": true, "title": "", "interval": 6, "height": 380,
         "rows": [{"image": "uploads/home/museum-quartz.jpg", "heading": "Minerals of the collection",
                   "text": "Samples with photos and labels.", "link": ""}]},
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

The home page of the site is made with the same editor and the same sections; see [Content & Layout](../2-appearance/cms-layout.md).

:::info Older home page file
Older versions saved the home page of a database in `opac_conf/<lang>/<base>_home.info`, with one line `[LINK]`, `[TEXT]` or `[MFN]`. When there is no `.json`, that file is still read and shown as one section. Saving in the editor writes the new `.json`; the old file is not changed.
:::

## 3. Themes

The home page is part of the theme (`views/base_home.php` and one partial per section type in `partials/base_home/`: `text.php`, `hours.php`, `records.php`, `link.php`, `slides.php`), so a theme can change how each section looks. See [Creating OPAC Themes](../../../../abcd-advanced/web-architecture/opac-themes.md).
