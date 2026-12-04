---
title: Theme of a Database
sidebar_label: Theme of the Database
sidebar_position: 5
---

# Theme of a Database

A database can be shown with a theme different from the theme of the OPAC. A museum collection, for example, can show its objects as labels with images (theme **Museum**) while the library catalogue keeps the traditional look.

**Access:** **OPAC Configuration** > select the database > **Theme of the database** (`edit_theme.php`)

![Theme of the database](../../../../media/abcd-modules/opac-abcd/opac-admin/settings/database-theme.png)

Choose one of the enabled themes, or **Same theme as the OPAC**, and click **Save**. The choice is saved in `bases/<base>/opac/theme.def`:

```ini
OPAC_THEME=museum
```

* The pages of the database (its [home page](./database-home.md), its search results, its records) use its theme.
* In the search of all databases, the records of this database are shown with the templates and formats of its theme, while the rest of the page follows the theme of the OPAC.
* A database with a theme of its own does not offer the theme selector of the visitors on its pages.

The theme looks for its display formats in the database (for example `museum_list` and `museum` for the Museum theme). When the database does not have them, its usual formats are used. See [OPAC Themes](../2-appearance/themes.md#themes-and-display-formats).

A theme chosen by a database cannot be disabled in the [theme manager](../2-appearance/themes.md#5-theme-manager) until the database chooses another one.
