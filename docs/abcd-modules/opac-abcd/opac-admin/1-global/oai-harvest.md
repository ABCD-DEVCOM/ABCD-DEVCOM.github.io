---
title: OAI-PMH Harvest
sidebar_label: OAI-PMH Harvest
sidebar_position: 10
---

# OAI-PMH Harvest

The harvest copies records of **OAI-PMH repositories** of other institutions (national libraries, institutional repositories, open access directories) into a replica database, **`extsrc`**. The OPAC searches this database like the databases of the library, with facets, display formats and relevance.

Harvested records are **not edited** in ABCD. Each harvest brings the additions, changes and deletions of the repository since the previous one.

**Access:** **OPAC Configuration** > **General** > **OAI-PMH harvest**

![OAI-PMH harvest](../../../../media/abcd-modules/external-sources/oai-harvest-result.png)

## 1. The replica database

The `extsrc` database is in `bases-examples` (folder `extsrc` and file `par/extsrc.par`). In an existing installation, copy both to the databases folder. The page then shows:

* **Create the base**, when the database has no data files yet. The button creates them and adds `extsrc` to the list of databases of Central. The first harvest also creates them.
* the number of **harvested records** and the path of the master file.

To search the records in the OPAC, add `extsrc` in **OPAC Configuration** > **Database configuration** > **Databases**.

## 2. Adding a repository

Open **Add a repository** at the bottom of the page.

![Adding a known repository](../../../../media/abcd-modules/external-sources/oai-harvest-add.png)

The easiest way is the **Known repository** list: choosing one fills in the whole form, and shows the date of the test made by the ABCD team and notes (for example, which sets exist). The list is grouped by country. Repositories marked *not verified* are in the list but could not be tested by the team; use **Look up the repository** before adding them.

| Field | Description |
| :--- | :--- |
| **OAI-PMH address** | Base address of the repository. **Look up the repository** asks the repository its name, the date of its first record, its formats and its sets. |
| **Identifier** | Lowercase letters, digits, `-` and `_`. It is stored in each harvested record and is used as a facet. |
| **Name** | Shown in the record ("Harvested from") and on this page. |
| **Metadata format** | `oai_dc`, or a MARCXML format (`MARC21-xml`, `marcxml`, `marc21`, `marcxchange`). MARCXML brings more data. Next to it, choose **MARC 21** or **UNIMARC**. |
| **Set** | Part of the repository to harvest. Empty: the whole repository. Some repositories require a set. |
| **From** | Date (YYYY-MM-DD) of the first harvest. Empty: from the beginning. Use a recent date to try a large repository. |

Click **Add a repository**, then **Harvest now**.

### Known repositories

The list is in `central/common/external/repositories.json` (part of ABCD, replaced by updates). It includes:

* **Tested:** Biblioteca Nacional de Portugal (UNIMARC), Biblioteca Nacional de España (MARC 21), CERN Document Server, National Diet Library (Japan), UFMG, Arca/Fiocruz, Universidade do Porto, DIGITAL.CSIC, SEDICI/UNLP, DOAB, DOAJ (journals), arXiv, Zenodo, HAL, OpenEdition and PubMed Central.
* **Not verified:** LUME/UFRGS, USP, UNESP, UFPR, UFRN, SciELO Brasil, RCAAP, RepositóriUM, RepHipUNR, CONICET Digital, EAFIT, ENS-PSL and DOAJ (articles).

A repository already added is no longer offered in the list.

## 3. Harvesting

| Button | Action |
| :--- | :--- |
| **Harvest now** | Brings the records changed since the last harvest. |
| **Continue** | Shown when a harvest stopped at the time limit: goes on where it stopped. |
| ↻ (**Harvest everything again**) | Forgets the date of the last harvest and brings all the records again. Use it after an update of ABCD that changes how the records are converted. |
| 🗑 (**Remove**) | Removes the repository and deletes its records from the database. |

Each click harvests for up to **40 seconds**, so the web server never times out. A large repository needs several clicks on **Continue**, or the scheduled harvest (section 4). The message at the top tells how many pages were read and how many records were added, changed and deleted.

The **Status** column shows the date of the last harvest and up to which date the repository is complete.

### What is copied

Each record is converted to a neutral record (the same one used by the OPAC preview of external sources) and saved in these fields of `extsrc`:

| Tag | Field | Tag | Field |
| :--- | :--- | :--- | :--- |
| 1 | Title | 22 | ISSN (repeatable) |
| 2 | Authors (repeatable) | 24 | DOI (repeatable) |
| 3 | Subjects (repeatable) | 98 | Link |
| 4 | Abstract | 900 | Harvest (identifier of the repository) |
| 5 | Publisher | 901 | OAI identifier |
| 7 | Year | 902 | Date in the source |
| 8 | Type | 903 | Sets (repeatable) |
| 12 | Language (repeatable, one code per occurrence) | 904 | Harvested on |
| 20 | ISBN (repeatable) | 905, 906, 907 | Metadata format, id in the source, repository name |

The OPAC of `extsrc` has facets for harvest (identifier of the repository), type, authors, subjects, language and year. The type comes as a code word (`book`, `article`, `serial`…).

![Harvested records in the OPAC](../../../../media/abcd-modules/external-sources/opac-harvested-records.png)

Deleted or changed records are emptied in the master file (the ISIS master file has no logical delete) and the new version is appended. When more than 20% of the records are empty, the database is rewritten to recover the space.

## 4. Scheduled harvest

Tick **Scheduled harvest** for the repositories that should be harvested without opening the page, and click **Save**. The page shows the command to schedule, for example every night at 2:30:

```bash
# Linux (crontab -e)
30 2 * * * php /ABCD/www/htdocs/central/common/external/tools/oai_harvest.php
```

```bat
:: Windows (Task Scheduler)
schtasks /create /tn "ABCD OAI harvest" /sc daily /st 02:30 /tr "C:\xampp\php\php.exe C:\xampp\htdocs\ABCD\www\htdocs\central\common\external\tools\oai_harvest.php"
```

The command runs only from the command line, never through the web server. A run with no time limit goes until every scheduled repository is complete.

| Option | Description |
| :--- | :--- |
| (none) | Every scheduled repository. |
| `dnb-020` | Only this repository, even if it is not scheduled. |
| `dnb-020 --restart` | Forget the last date and harvest everything again. |
| `--list` | Repositories and their state. |
| `--describe=<address>` | Formats and sets of a repository. |
| `--time=600` | Stop after 600 seconds; the next run goes on. |
| `--db_path=/ABCD/www/bases/` | Another databases folder. |

The command ends with code `0` when everything went well and `1` when a repository failed, so the scheduler can report it.

## 5. Settings and diagnostics

The repositories are saved in `bases/external_sources.json`, key `harvest` (see [External Sources](./external-sources.md#5-settings-file)). The state of each harvest (last date, resumption token) is kept in `extsrc/harvest/state.json`.

**OPAC Configuration** > **Check configuration** shows, for each repository, the date of the last harvest, whether it is unfinished and the error of the last failed harvest.
