---
title: Reservations Database (reserve)
sidebar_label: Reservations
---

# Reservations Database (`reserve`)

One record per reservation of a **title**. The records are never deleted: a reservation that ends (loan or cancellation) keeps its record with the new status, as history. How the reservations work is described in [Managing Reservations](../../abcd-modules/circulation/reservations/management.md).

## Status codes (field 1)

| Code | Meaning |
| :---: | :--- |
| `0` | Waiting in the queue of the title. |
| `3` | Ready for pickup: a copy is set aside for the reader until the date of field 40. |
| `4` | Loaned: the reservation ended with a loan (field 200). |
| `1` | Cancelled (fields 130 to 132), by the reader, by the library or by the end of the pickup deadline (operator `AUTO`). |

## Fields

| Tag | Name | Description |
| :-- | :--- | :--- |
| **1** | Status | See above. |
| **10** | User code | Reader who made the reservation. |
| **12** | User type | Type of the reader, at the time of the reservation. |
| **15** | Catalog database | Database of the title (for example `marc`). |
| **20** | Control number | Control number of the title in that database. |
| **30** / **31** | Date / time of reservation | `YYYYMMDD` and `HH:MM:SS`. |
| **32** | Reservation operator | Login of the operator, or `OPAC`. |
| **40** | Pickup deadline | Last day to pick up the copy (`YYYYMMDD`), filled when the copy is assigned. |
| **41** | Days the reader can wait | Given by the reader in the OPAC (for the library's information). |
| **60** / **61** / **62** | Assignment | Date, time and operator of the assignment of a copy. |
| **130** / **131** / **132** | Cancellation | Date, time and operator of the cancellation. |
| **200** / **201** / **202** | Loan | Date, time and operator of the loan that ended the reservation. |

## Index (`reserve.fst`)

| Key | Content |
| :--- | :--- |
| `ST_<status>` | Status (`ST_0` waiting, `ST_3` ready for pickup...). |
| `CU_<user>` | Reservations of a reader. |
| `CN_<database>_<control number>` | Reservations of a title (its queue). |
| `FR_<date>` | Date of the reservation. |
| `FA_<date>` | Date of the assignment. |
