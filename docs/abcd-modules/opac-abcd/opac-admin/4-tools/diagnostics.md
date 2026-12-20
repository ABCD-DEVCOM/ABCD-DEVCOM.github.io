---
title: Configuration Diagnostics
sidebar_label: Diagnostics
sidebar_position: 9
---

# Configuration Diagnostics

The **OPAC Diagnostics** page checks the installation and the configuration of each database of the OPAC. Each line says what was checked, why it matters and what to do, with a button that opens the page that fixes it.

**Access:** **OPAC Configuration** > **Diagnostics** (`diagnostico.php`). The same checks feed the summary card of the [dashboard](../index.md#what-the-dashboard-shows).

![Diagnostics](../../../../media/abcd-modules/opac-abcd/opac-admin/settings/diagnostics.png)

## 1. Levels

| Level | Meaning |
| :--- | :--- |
| **Error** | Part of the OPAC does not work until it is fixed. |
| **Warning** | The OPAC works, but a feature will be missing. |
| **Optional** | File not created; only needed if you want that feature. |
| **OK** | Found and correct. |

The top of the page shows the number of errors and warnings and lists them, so you do not have to look for them in the tables.

## 2. What is checked

### Installation
* `config_opac.php`, the folder `opac_conf` and `opac.def`.
* The address of the OPAC (`OpacHttp`), with an **Open** button to check that the OPAC appears.
* The folder of the OPAC programs (`$ABCD_scripts_path` + `$opac_path`) and the WXIS scripts of the OPAC (`central/dataentry/wxis/opac/`).
* A warning when `central/config.php` still has the old lines that take the databases folder from the request. Copy the new lines from `config.php.template` (see [config.php](../../../../abcd-install/config_php.md)).

### Languages
For each language folder in `opac_conf`: `lang.tab` (the languages offered in the language menu, each one with its folder) and `bases.dat` (the databases shown in that language).

### Robots and indexing
* `robots.txt` at the root of the site, and whether it matches the settings of [Robots and indexing](../1-global/robots.md). When the public address of the OPAC is the root of a domain, the file of the `opac/` folder is checked.
* The cache folder of the OPAC (`opac/cache/`) is writable, and its size compared with **Maximum size of the cache** (warning above the limit).
* The sitemap, when it is published.
* The crawler barrier: on or off, and how many requests it refused today.
* The limits in use: pages per minute per address and slots for pages at the same time.

### Databases of the OPAC
The databases of `bases.dat` are checked **in the language selected in the menu**; change the language to check another one. For each database:

| Check | Why it matters |
| :--- | :--- |
| Folder of the database | The database is listed in `bases.dat` but its folder does not exist. |
| Parameter file (`.par`) | Says where the files of the database are. Without it no search works. |
| `dr_path.def` | Character set and CISIS version of the database. Without it the OPAC assumes ANSI (ISO-8859-1) and CISIS 16-60. |
| WXIS program of the database | The program chosen by the character set and CISIS version of `dr_path.def` must exist in `cgi-bin`. |
| Display formats (`_formatos.dat`) | Formats used to show the records. Without it the results are not shown. |
| Each format of `_formatos.dat` | The OPAC reads each format from `pfts/<lang>/` of the database, or else from `pfts/`. |
| Free search (`_libre.tab`) | Search box of the database. Without it the database cannot be searched alone. |
| Advanced search (`_avanzada.tab`) | Fields offered in the advanced search of the database. |
| Record toolbar (`record_toolbar.tab`) | Buttons of the record. Without the file of the database the general file of the language is used. |
| `autoridades_opac.pft` | Format of the lines of the alphabetical index (optional). |
| XML export and OAI-PMH | Dublin Core map and MARCXML format. Only needed to export XML or to serve OAI-PMH (optional). |

Optional files are also listed, so you can see what each database uses: facets (`_facetas.dat`), alphabetical indexes (`.ix`), record types (`_colecciones.tab`), description of the database (`.def`), [home page](../3-databases/database-home.md) (`_home.json`), relevance (`relevance.def`) and the "did you mean" dictionary (`.dic`).

## 3. Actions

The button at the end of a line depends on the problem:

| Button | What it does |
| :--- | :--- |
| **Edit** | Opens the settings page of that file. |
| **Create now** | Opens the settings page where the missing file is created (for example the advanced search editor). |
| **Open** | Opens the address being checked (for example the OPAC). |
| **Download from repository** | When WXIS scripts of the OPAC are missing, opens the folder of the ABCD repository where they can be downloaded. |

:::tip Troubleshooting Tip
If you created a new database and the Diagnostics shows errors only for one language (e.g., English), check if the files exist in `bases/[new_db]/opac/en/`. ABCD requires the configuration to physically exist for every available language.
:::
