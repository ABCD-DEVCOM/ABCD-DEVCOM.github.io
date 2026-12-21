---
title: Loan Policies
sidebar_label: Loan Policies
sidebar_position: 2
---

# Loan Policies

The **loan policy** says what each kind of reader can do with each kind of material: how long a loan lasts, how many renewals, the fines and suspensions for late returns and whether the title can be reserved. It is a table with one row for each pair of **item type** and **borrower type**.

**Access:** **Loan** > **Configuration** > **Loan policy**

## 1. Borrower types

**Page:** **Borrower type** (file `circulation/def/<lang>/typeofusers.tab`)

![Borrower types](../../../media/abcd-modules/circulation/borrower-types.png)

| Column | Description |
| :--- | :--- |
| **Borrower type** | Code of the type, as stored in field 10 of the `users` database (for example `st`, `pr`). |
| **Description** | Name shown at the desk and in the OPAC. |
| **Number of allowed loans** | Total number of loans of the reader, all materials together. Empty: only the limits of the policy rows apply. |
| **Max. Web reservation** | Number of active reservations a reader of this type can have, made in Central or in the OPAC. Empty: 3. |

Use the arrows to change the order, the copy button to duplicate a row and **Update** to save.

## 2. Item types

**Page:** **Items type** (file `circulation/def/<lang>/items.tab`)

The codes of the types of materials (for example `L` books, `V` videos, `R` reference). The code must be the one stored in the copies (`copies` or `loanobjects`), in the subfield of the type of object.

## 3. The policy table

**Page:** **Object loan policy** (file `circulation/def/<lang>/typeofitems.tab`)

![Loan policy](../../../media/abcd-modules/circulation/loan-policy.png)

Click **Create** to add a row, or a green button (item type x borrower type) to edit one. The table scrolls sideways; the first column stays visible. **Update** saves the whole table.

| Column (screen) | Position in the file | Description |
| :--- | :---: | :--- |
| **Mat. Type** / **Bor. Type** | 0 / 1 | The pair of the row. |
| **Lim loans** | 2 | Loans of this item type that the reader can hold at once. |
| **Length (norm)** | 3 | Length of the loan. |
| **Length (res)** | 4 | Length of the loan when the title has as many active reservations as available copies. Empty: 2. |
| **Unit** | 5 | `D` days, `H` hours, `F` a fixed date. |
| **Renew** | 6 | Number of renewals allowed. |
| **Fine** / **Fine (reserv)** | 7 / 8 | Amount per day overdue, normal and when the title is reserved (`0.50` for half a unit). Empty **Fine**: the default fine of the [Currency page](./calendar.md). `0`: no fine. |
| **Days susp** / **Days susp (reserv)** | 9 / 10 | Days of suspension per day overdue, normal and when the title is reserved. |
| **Reserv?** | 11 | `Y`: the titles of this type can be reserved by these readers. See below. |
| **Allow loan overdue** | 12 | `Y`: the reader can borrow even with overdue loans. |
| **Allow renew overdue** | 13 | `Y`: an overdue loan can still be renewed. |
| **Multiple copies** | 14 | `Y`: the reader can borrow more than one copy of the same title. |
| **Deadline users** / **Deadline object** | 15 / 16 | Last date (`YYYYMMDD`) for loans of this row, for example the end of the term. No loan or renewal goes beyond it. |
| **Addit. inf.** | 17 | Ask for additional information at the loan. |
| **Days wait** | 18 | Days the reader has to pick up a reserved title once a copy is set aside for them. Empty: 2. *(Used after v4.1.0)* |

### How the reservations column works

* **No row has `Y`**: in Central, every title can be reserved (the old behaviour). The OPAC does not allow reservations.
* **Some rows have `Y`**: only those pairs can be reserved, in Central and in the OPAC.

A title can have copies of several types. It can be reserved when at least one of its types allows it for the reader.

### Practical example

| Mat. Type | Bor. Type | Lim loans | Length | Unit | Renew | Fine | Reserv? | Days wait |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `L` Books | `pr` Professors | 10 | 30 | D | 3 | 0.50 | Y | 3 |
| `L` Books | `st` Students | 3 | 7 | D | 1 | 1.00 | Y | 2 |
| `V` Videos | `st` Students | 1 | 48 | H | 0 | 2.00 | | |

* A professor takes a book for 30 days and renews it 3 times.
* A student takes a book for 7 days, renews once and reserves it when it is out.
* A video is lent to a student for 48 hours, without renewal or reservation.
* There is no row for reference works (`R`): they cannot be lent to anybody.

:::tip
Use the [configuration dashboard](./settings.md) after changing the policy: it lists the types of users and of items that have no row, and rows that use types that no longer exist.
:::

## 4. How the due date is computed

The length of the loan is counted in **opening days**: the days marked as holidays in the [calendar](./calendar.md) and the weekdays without opening hours are skipped. The day of the loan counts as the first day, and a due date never falls on a day when the library is closed.

Loans in hours (`H`) are counted from the time of the loan.
