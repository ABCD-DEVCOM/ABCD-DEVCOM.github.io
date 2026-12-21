---
title: Patrons Database (users)
sidebar_label: Patrons (Users)
---

# Patrons Database (`users`)

The **users** database (`bases/users/`) stores the borrowers of the circulation module. The operators of Central are in another database, `acces`.

## Fields of the example database

| Tag | Name | Description |
| :-- | :--- | :--- |
| **10** | User type | Type of borrower (`^a` code, `^b` description), linked to `typeofusers.tab`. Decides the [loan policy](../../abcd-modules/circulation/configuration/policies.md). |
| **12** | Sex | |
| **15** / **18** | Expiration date | End of the registration (`18` in ISO format `YYYYMMDD`, used by the loans). |
| **20** | User code | Code (barcode) used at the desk. |
| **30** | Name | Full name. |
| **35** | ID no. | Identity document. |
| **40** | Unit | Department, course... |
| **45** to **150** | Addresses and phones | Address, administrative levels, city, country, phone, fax. |
| **160** | E-mail | Used for the notices (reservation ready for pickup) and to log in to the OPAC. |
| **600** / **610** | Login / Password | Login of the reader in the OPAC (**My Account**). |
| **620** | Photo | File of the photo shown at the desk. |

The fields used by the circulation are set in the formats of `users/loans/<lang>/`: `loans_uskey.tab` (prefix of the code, `CO_`), `loans_ustype.pft` (type), `loans_usvig.pft` (expiry), `loans_usdisp.pft` (display at the desk).
