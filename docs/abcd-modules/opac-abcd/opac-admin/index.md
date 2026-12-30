---
title: OPAC Configuration Overview
sidebar_label: Overview
sidebar_position: 1
---

import Video from '@site/src/components/Video';

# OPAC Configuration Overview

The **ABCD OPAC** (Online Public Access Catalog) is the public face of your library. While cataloging happens in the Central module, the OPAC is where users search and retrieve information.

## The Configuration Dashboard
The OPAC is highly customizable. Almost every aspect—from the logo to the search filters—can be managed without writing code.

**Access:**

<Video src="https://www.youtube.com/embed/iQQDEAl5MP4" />


1.  Log in to the **Central Module** with a user that has the **CENTRAL_ALL** permission (system administrator) or, since v4.2.0, the permission **Configure the OPAC** (`CENTRAL_OPACCONF`). See [Who can configure the OPAC](#who-can-configure-the-opac).

![Central Module](../../../media/abcd-modules/opac-abcd/opac-admin/opac-admin-001.png)

2.  Go to **OPAC Configuration**: the **OPAC** button in *Configure ABCD*, or in the *Administration* box of the home page when the profile is not `adm`.

![OPAC Configuration](../../../media/abcd-modules/opac-abcd/opac-admin/opac-admin-002.png)


3.  This opens the **OPAC Back-Office**, starting with the dashboard (`settings/opac/index.php`).

![OPAC dashboard](../../../media/abcd-modules/opac-abcd/opac-admin/settings/dashboard.png)

### What the dashboard shows

| Area | Content |
| :--- | :--- |
| **Open the OPAC** | Opens the public OPAC in a new tab. |
| **OPAC Configuration Diagnosis** | Number of errors and warnings found by the [Diagnostics](./4-tools/diagnostics.md), with the first problems and a link to the full report. |
| **Theme** | Theme of the OPAC, with a link to the [theme manager](./2-appearance/themes.md#5-theme-manager). |
| **Available databases** | Databases published in the current language. |
| **Available interface languages** | Languages offered to the visitors. |
| **Online services** | Whether the online statement, renewals and reservations are on (see [Circulation Services](./1-global/circulation.md)). |
| **Setup e-mail** | Whether the [e-mail settings](./1-global/email-config.md) were saved. |
| **Shortcuts** | The most used pages: Parameters, Themes, Styles, First page, top menu, footer, databases, analytics and this documentation. |
| **Databases of the OPAC** | One line per database: its theme, whether it has a [home page](./3-databases/database-home.md), the result of the diagnostics, a **Configure** button and a link to the database in the OPAC. |
| **Latest changed files** | The configuration files changed most recently, useful to see what was edited and when. |

The menu on the left gives access to every page.

## Key Configuration Areas

The configuration menu is divided into logical sections:

1.  **[General Configuration](./1-global/general.md):** Define the visual identity (Logo, Title) and global behavior (Languages, Charsets). The same group has [Robots and indexing](./1-global/robots.md), which protects the OPAC against crawlers.
2.  **[Databases](./3-databases/databases.md):** Select which databases are published to the OPAC and define their paths.
3.  **Search & Display:** Configure how users find records (Facets, Advanced Search) and how results look (PFTs).
4.  **Info & Layout:** Manage the [home page](./2-appearance/cms-layout.md), the sidebar menus, footer and the [themes](./2-appearance/themes.md).

:::info
Changes made in this module affect the `opac.def` and `*.def` files located in the `bases/opac_conf/` folder, and the `opac/` folder of each database.

:::

<a id="who-can-configure-the-opac"></a>

### Who can configure the OPAC

A profile with **Configure the OPAC** (`CENTRAL_OPACCONF`) can take care of the OPAC without the other rights of the administrator. It is marked in the *Administration* tab of the [profile](../../../abcd-administration/access-management/profiles.md).

* The operator configures only the databases of the profile. In **Available databases** the other databases are not shown and stay as they are.
* Pages about the whole server still require **CENTRAL_ALL** and are not shown in the menu: e-mail, external sources, robots and indexing, OAI-PMH harvest, diagnostics, themes and theme of a database.

:::note Security
Every page of the OPAC settings checks these permissions, and forms are saved only when they come from the same session (a hidden token is sent with them). If you see *"Not saved: the form did not come from this session"*, open the page again and repeat the change.
:::
