---
title: Transactions Database (trans)
sidebar_label: Transactions (Loans)
---

# Transactions Database (`trans`)

One record per loan. When the copy is returned, the record stays in the database with the status `X`: the returned loans are the history used by **Borrower history**, **Item history** and the statistics.

## Fields

| Tag | Name | Description |
| :-- | :--- | :--- |
| **1** | Record type | `P` active loan, `X` returned. |
| **10** | Inventory number | Copy lent. |
| **12** / **15** | Volume / Part | Of the copy, when it has them. |
| **20** | User code | Reader. |
| **30** / **35** | Date / time of loan | `YYYYMMDD` and the time. |
| **40** / **45** | Due date / time | Computed with the policy and the calendar. Updated by each renewal. |
| **60** / **65** | Actual return | Date and time of the return. |
| **70** | User type | Type of the reader at the time of the loan. |
| **80** | Object type | Type of the copy. |
| **85** | Policy | Copy of the row of the loan policy used, so that a later change of the policy does not affect this loan (renewals, fines). |
| **90** | Classification no. | Call number. |
| **95** | Control number | Title of the copy in the catalogue. |
| **98** | Database | Catalogue database of the title. |
| **100** | Reference | Title and author, for display. |
| **120** / **130** | Operators | Operator and date of the loan and of the return. |
| **200** | Renewals | One occurrence per renewal, with the dates before the renewal: `^a` loan date, `^b` loan time, `^c` due date, `^d` due time, `^e` operator. |
| **201** | Renewal log | One occurrence per renewal: `^a` operator, `^b` date and time. |

## Index (`trans.fst`)

| Key | Content |
| :--- | :--- |
| `TR_P_<inventory>` / `TR_X_<inventory>` | Copy on loan / returned loans of a copy. |
| `TRU_P_<user>` / `TRU_X_<user>` | Active / returned loans of a reader. |
| `TC_<status>_<call number>`, `ON_<status>_<control number>` | Loans by call number and by title. |
| `CU_<user>`, `NI=<inventory>` | Reader and inventory number, any status. |
| `DA_<date>` | Loan date (also by year and by year-month). |
| `TM_<status>` | Record type. |
