---
title: External Sources (SRU)
sidebar_label: External Sources
sidebar_position: 9
---

# External Sources (SRU)

ABCD can search the catalogues of other libraries over the Internet with **SRU** (Search/Retrieve via URL), the web successor of Z39.50. The same list of sources is used in two places:

* **Cataloguing:** the **import by SRU**, next to Z39.50, copies records of other catalogues into a database (see [Import by SRU](../../../cataloguing/manual/sru-import.md)).
* **OPAC:** after a free search, the **Other sources** block shows how many records each source has for the same words, with a link to the source and a preview of its first records.

SRU works over plain HTTP(S): it needs **no PHP extension** other than the ones ABCD already uses (no YAZ).

Each use has its own page, because the cataloguing and the OPAC are often managed by different people:

| Page | Access | Turns sources on for |
| :--- | :--- | :--- |
| SRU sources of the cataloguing | **Cataloguing** > **Configure Z39.50 client** > **SRU sources of the cataloguing** | The import by SRU |
| External sources | **OPAC Configuration** > **General** > **External sources** | The "Other sources" block of the OPAC |

Each page changes only its own use. The keys of the sources and the servers added by the institution are shared by both pages.

## 1. The list of sources

![SRU sources of the cataloguing](../../../../media/abcd-modules/external-sources/sru-sources-catalog.png)

Each row is a source:

| Column | Description |
| :--- | :--- |
| **On for cataloguing** / **On for the OPAC** | Tick to turn the source on for this use, then click **Save**. *Also on for* tells whether the other page uses it too. |
| **Source** | Name, SRU version, record format (MARC 21 or UNIMARC), the date the ABCD team last made a real search with it (*checked on*), a link **about** the service, and notes. |
| **Country** | Country of the source, in the language of the interface. |
| **Key** | Only for sources that need the key of a contract. The key is kept in the settings; type a new one to change it. |
| **Test** | Searches the source and shows the result (see below). |

Turn on only the sources your institution may use. Sources with a contract are searched only after their key is given.

### Sorting and filtering

The list has more than twenty sources. Click the headers **On for…**, **Source** or **Country** to sort the table; a second click reverses the order. The **Filter** box keeps only the rows that contain the text typed, for example `germany`, `spain` or `music`.

![Sources filtered by country](../../../../media/abcd-modules/external-sources/sru-sources-filter.png)

### Testing a source

Type a word in **Search term of the tests** and click **Test** on a source. The test searches the title index, in MARC and in Dublin Core, and shows how many records were found, how long it took, the first titles and the address that was called. It works with the source on or off, so a source can be tried before it is turned on.

![Test of a source](../../../../media/abcd-modules/external-sources/sru-sources-test.png)

Sources added by the institution also have an **Explain** button, which asks the server which record schemas and indexes it offers.

## 2. Sources shipped with ABCD

The catalogue of known sources is `central/common/external/sources.json`. It is part of ABCD and is replaced by updates: do not edit it, add your own servers on the page instead (section 3).

| Source | Country | Records | Offered for |
| :--- | :--- | :--- | :--- |
| Library of Congress | US | MARC 21 | cataloguing, OPAC |
| Bibliothèque nationale de France | FR | UNIMARC | cataloguing, OPAC |
| Deutsche Nationalbibliothek | DE | MARC 21 | cataloguing, OPAC |
| Deutsches Musikarchiv (DNB music: scores and recordings) | DE | MARC 21 | cataloguing, OPAC |
| ZDB - Zeitschriftendatenbank (serials) | DE | MARC 21 | cataloguing, OPAC |
| K10plus (GBV and SWB union catalogue) | DE | MARC 21 | cataloguing, OPAC |
| Biblioteca Nacional de España | ES | MARC 21 | cataloguing, OPAC |
| CCUC - Catalan university libraries | ES | MARC 21 | cataloguing, OPAC |
| Universities of Santiago de Compostela, A Coruña and Vigo | ES | MARC 21 | cataloguing, OPAC |
| Universidade Estadual Paulista (Unesp) | BR | MARC 21 | cataloguing, OPAC |
| Universidad de Santiago de Chile | CL | MARC 21 | cataloguing, OPAC |
| British Library | GB | MARC 21 | cataloguing, OPAC |
| University of Oxford (Bodleian Libraries) | GB | MARC 21 | cataloguing, OPAC |
| swisscovery (Swiss Library Service Platform) | CH | MARC 21 | cataloguing, OPAC |
| Bibliotheksverbund Graubünden | CH | MARC 21 | cataloguing, OPAC |
| Bibliothèque nationale du Luxembourg (bibnet.lu) | LU | MARC 21 | cataloguing, OPAC |
| BIBSYS - Norwegian university libraries | NO | MARC 21 | cataloguing, OPAC |
| LIBRIS - Swedish union catalogue | SE | MARC 21 | cataloguing, OPAC |
| Princeton University Library | US | MARC 21 | cataloguing, OPAC |
| Boston University Libraries | US | MARC 21 | cataloguing, OPAC |
| Tel Aviv University Libraries | IL | MARC 21 | cataloguing, OPAC |
| OBV - Austrian Library Network | AT | short records | OPAC |
| National Diet Library (Japan) | JP | Dublin Core only | OPAC |

:::note UNIMARC sources
The Bibliothèque nationale de France sends UNIMARC records. Copy them only to UNIMARC databases.
:::

## 3. Adding an SRU server of the institution

Open **Add an SRU server of the institution** at the bottom of either page. It is meant for catalogues such as Koha, Evergreen or FOLIO, which have an SRU server.

| Field | Description |
| :--- | :--- |
| **Id** | Lowercase letters, digits, `-` and `_`. |
| **Name** | Name shown in the lists. |
| **Address** | The SRU address, starting with `http://` or `https://`. |
| **SRU version and MARC** | 1.1 or 1.2, and MARC 21 or UNIMARC. |
| **Record schemas** | Names of the MARCXML and Dublin Core schemas of the server. |
| **Indexes** | CQL indexes for any word, title, author and subject. The usual ones are filled in; see the documentation of the server or use **Explain**. |
| **Search page** | Optional: address of the catalogue's own search, with `{term}` where the words go. The OPAC uses it for the **open the source** links. |

A new source is added **off**. Test it, then turn it on. A source added by the institution can be removed only when it is off in both pages.

## 4. The "Other sources" block of the OPAC

At the bottom of the **External sources** page of the OPAC configuration, the **OPAC** box turns the block on or off (key `EXTERNAL_SOURCES=Y` in `opac.def`).

![The OPAC box of the External sources page](../../../../media/abcd-modules/external-sources/external-sources-opac.png)

After a free search, the results page shows a box with each source turned on for the OPAC:

* the number of records the source has for the same words;
* **see records**, which opens the first five records of the source in the page;
* **open the source**, which opens the search of the source's own catalogue.

![Other sources in the OPAC](../../../../media/abcd-modules/external-sources/opac-other-sources.png)

The numbers are requested after the page is shown, so the local results never wait for the external sources. Each answer is kept in the OPAC cache for one hour (five minutes when the source did not answer). A source that does not answer in a few seconds is shown as *did not answer*.

The preview uses the partials `partials/external/list.php` and `card.php` of the theme, so a theme can change how the records look.

## 5. Settings file

The choices of both pages are saved in `bases/external_sources.json` (in the databases folder, not in `htdocs`):

```json
{
    "sources": {
        "loc": { "enabled": true, "uses": ["catalog", "opac"] },
        "bnf": { "enabled": true, "uses": ["opac"] }
    },
    "custom": [],
    "harvest": []
}
```

* `sources`: shipped sources turned on, with their uses (`catalog`, `opac`) and, when needed, the key.
* `custom`: SRU servers added by the institution.
* `harvest`: OAI-PMH repositories (see [OAI-PMH Harvest](./oai-harvest.md)).

Without this file no external source is searched. The web server must be able to write it.

Only the sources listed in the settings are searched: an address never comes from the browser.

## 6. Requirements and diagnostics

* PHP must be able to open Internet addresses: the **curl** extension or, without it, `allow_url_fopen` in `php.ini`.
* The **openssl** extension, for `https` sources (almost all of them).
* Recommended: the **intl** extension, for the country names in the language of the interface and to normalise accented letters of some sources (Deutsche Nationalbibliothek).

**OPAC Configuration** > **Check configuration** has an **External sources** section: it checks the settings file, Internet access, the sources turned on for each use, missing keys and whether the OPAC block is on.
