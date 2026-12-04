---
title: Content & Layout (CMS Features)
sidebar_label: Content & Layout
sidebar_position: 3
---

# Content & Layout Management

The ABCD OPAC acts as a lightweight Content Management System (CMS). Instead of storing page content in a database, it uses small HTML snippets (extension `.info` or `.html`) located in `bases/opac_conf/[lang]/`.

You can edit these files via the **OPAC Configuration** interface or directly with a text editor.

![Content & Layout Management](../../../../media/abcd-modules/opac-abcd/opac-admin/cms-layout.png)


<a id="1-the-home-page-home_1html"></a>

## 1. The Home Page

**Access:** **OPAC Configuration** > **Appearance** > **First page** (`pagina_inicio.php`)

The home page of the OPAC is made of **sections**, in the order you choose, with the same editor used for the [home page of a database](../3-databases/database-home.md):

| Type | Content |
|---|---|
| **Featured slides** | Large images with a heading, a text and a link, that change by themselves. |
| **Text** | Free text written with the HTML editor (welcome message, news, links). |
| **Opening hours** | Rows of days and hours, and a note. |
| **Records** | Records of a database chosen in the section (the latest, the result of a search or a range of MFNs), as a list/grid or a carousel. |
| **External page** | An address (URL) shown inside the page. |

See [Database Homepage](../3-databases/database-home.md#1-sections) for the options of each type. **Save** keeps the form open; **View in the OPAC** opens the home page in a new tab.

The sections are saved in `bases/opac_conf/<lang>/site_home.json`: each language has its own home page (change the language of Central to edit another one).

:::info Older home page (`site.info`)
Before the sections editor, the home page was set in `opac_conf/<lang>/site.info`, usually pointing to an HTML file (`[TEXT]home_1.html`) or to an address (`[LINK]...`). While there is no `site_home.json`, the OPAC still shows that page, and the editor loads it as one section. When you save, the sections are used; `site.info` is not changed.
:::

## 2. Sidebar Widgets (`side_bar.info`)
The sidebar (usually on the left or right) is constructed from the `side_bar.info` file.

**Access:** **OPAC Configuration** > **Appearance** > **Footer**: the links of the sidebar are edited on the same page as the footer.

![Add link blocks](../../../../media/abcd-modules/opac-abcd/opac-admin/sidebar.info.png)

**Syntax:**
```text
Heading Title
[LINK]Label|URL|target
[HTML]<div class="widget">Custom Content</div>

```

* **Links:** Create simple navigation menus.
* **HTML:** Embed widgets like "Chat with a Librarian" or social media feeds.

## 3. Footer and Header



* **Footer (`footer.info`):** Allows you to insert HTML columns for addresses, contact info, and copyright notices.
![Footer editor](../../../../media/abcd-modules/opac-abcd/opac-admin/editor-footer.png)


* **Top Bar (`menu.info`):** Controls the links in the top navigation bar (e.g., "Home", "Help", "Contact").
![Top Bar](../../../../media/abcd-modules/opac-abcd/opac-admin/editor-top-menu.png)
