---
title: Suspensions Database (suspml)
sidebar_label: Suspensions & Fines
---

# Suspensions Database (`suspml`)

The **suspml** database records the sanctions of the readers: fines and suspensions. A reader with an active one cannot borrow, renew or reserve. See [Fines and Suspensions](../../abcd-modules/circulation/transactions/sanctions.md).

## Fields

| Tag | Name | Description |
| :-- | :--- | :--- |
| **1** | Record type | `S` suspension, `M` fine. |
| **10** | Status | `0` active, `1` cancelled, `2` paid. |
| **20** | User code | Reader. |
| **30** | Date | Date of the sanction (`YYYYMMDD`). |
| **40** | Concept | Reason. For a late return: `Overdue (<inventory>)`. |
| **50** | Amount | Amount of the fine. |
| **60** | Expiry | End of the suspension (`YYYYMMDD`). |
| **100** | Observations | Free text. For a late return, the reference of the item. |
| **110** | Cancellation | Operator and date of the payment or cancellation. |
| **120** | Operator | Operator and date of creation. |

## Index (`suspml.fst`)

| Key | Content |
| :--- | :--- |
| `TR_S_<user>` / `TR_M_<user>` | Active suspensions / fines of a reader (only records with status `0`). |
| `TRANS_<type>_<user>` | All the sanctions of a reader. |
| `ST_<status>`, `RE_<type>` | Status and record type. |
| `DA_<date>`, `DV_<date>`, `DC_<date>` | Date of the sanction, of the expiry and of the cancellation. |
