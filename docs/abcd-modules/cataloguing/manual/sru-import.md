---
sidebar_position: 8
title: Import by SRU
---

# Import by SRU

**SRU** (Search/Retrieve via URL) is the web successor of Z39.50: the catalogue is searched over HTTP(S) and answers with MARCXML records. ABCD imports these records with the same **conversion tables** as Z39.50, so a database already configured for Z39.50 needs nothing else.

Unlike Z39.50, SRU needs **no PHP extension** (no YAZ): it works in any installation that can open Internet addresses.

## Before you start

An administrator turns the sources on in **Cataloguing** > **Configure Z39.50 client** > **SRU sources of the cataloguing**. ABCD ships with more than twenty tested sources (Library of Congress, Bibliothèque nationale de France, Deutsche Nationalbibliothek, Biblioteca Nacional de España, British Library, university catalogues of Spain, Brazil, Chile and other countries) and the institution can add its own SRU servers. See [External Sources](../../opac-abcd/opac-admin/1-global/external-sources.md).

## Searching

1. In the data entry, click the **Z39.50** icon of the toolbar, as for Z39.50.
2. At the top of the window, the **Protocol** switch has two buttons: **Z39.50** and **SRU**. Click **SRU**.
3. Choose the **Source** and the **Conversion table** of the database (the tables of the Z39.50 settings, for example *MARC 21 (indicators as ^1 ^2)*).
4. Type the words in **Search for** and choose the index: any word, title, author, subject, ISBN or ISSN. The second line (**AND**) narrows the search.
5. Choose how many records to show and click **Search**.

![Import by SRU: search form](../../../media/abcd-modules/external-sources/sru-import-form.png)

## The results

The results show the source, the search, the CQL query sent to the source and the number of records. Each record has:

* **Copy to the database**: converts the record with the conversion table and puts it in the data entry form that opened the search, as Z39.50 does. Review it and save it as usual. If that window was closed, open the search again from the data entry.
* **MARC**: shows the MARC record as it came from the source.
* **Open in the source**: the page of the record in the catalogue of the source, when the source offers one.

![Import by SRU: results](../../../media/abcd-modules/external-sources/sru-import-results.png)

:::note
* Records of UNIMARC sources (Bibliothèque nationale de France) must be copied only to UNIMARC databases: the page warns about it.
* Local fields that some catalogues add to their records (tags with letters, such as `AVA` of Alma) are left out of the copy.
* In ISO-8859-1 databases, the text is converted from UTF-8 when the record is copied.
:::

If the window says that no source is turned on for the cataloguing, ask the administrator to turn them on (see above).
