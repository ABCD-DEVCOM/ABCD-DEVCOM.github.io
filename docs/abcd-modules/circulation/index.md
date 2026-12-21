---
title: Circulation Overview
sidebar_label: Overview
sidebar_position: 1
---

# Circulation Overview

The **Circulation** module (the **Loan** menu of Central) manages the movement of the collection: loans, returns, renewals, reservations, fines and suspensions. The readers see the same information in the OPAC, under **My Account**, where they can renew loans and reserve titles.

The rules are the same everywhere. A reservation made by phone at the desk and one made by the reader in the OPAC go through the same checks, and they wait in the same queue.

![Circulation home page](../../media/abcd-modules/circulation/circulation-home.png)

## 1. The home page

| Group | Buttons |
| :--- | :--- |
| **Transactions** | **Borrow**, **Reserve**, **Return**, **Renew**, **Reading room loan**, **Suspend/Fines**, **State of an item**, **Borrower statment**, **Borrower history**, **Item history**, **Reports**. |
| **Databases** | Open the databases of the module (borrowers, transactions, suspensions and fines, reservations) in the data entry. |
| **Administration** | **Configuration** of the module and the statistics of the users, transactions and suspensions databases. |

The **Reserve** button and the reservation pages only appear when the reservations are on (`RESERVATION=Y` in `abcd.def`, the default).

The toolbar at the top of every circulation page has the same buttons as icons, so the operator moves from a loan to a return or to a reservation in one click.

## 2. The databases

| Database | What it keeps |
| :--- | :--- |
| [`users`](../../abcd-administration/system-databases/users.md) | The borrowers: code, name, type of user, expiry date, e-mail, photo. |
| [`trans`](../../abcd-administration/system-databases/trans.md) | One record per loan. It stays in the database after the return, as history. |
| [`suspml`](../../abcd-administration/system-databases/suspml.md) | Fines and suspensions. |
| [`reserve`](../../abcd-administration/system-databases/reserve.md) | Reservations of titles and their queue. |
| [`loanobjects`](../../abcd-administration/system-databases/loanobjects.md) / [`copies`](../../abcd-administration/system-databases/copies.md) | The copies that can be lent, with their inventory numbers and types of object. |

The catalogue databases whose items can be lent are listed in **Configuration** > **Source databases**.

## 3. Setting up the module

1. **Source databases**: choose where the copies come from (`copies`, `loanobjects` or both) and which catalogues are used.
2. **Borrower type** and **Items type**: the categories of readers and of materials.
3. **Object loan policy**: one row for each pair of item type and borrower type. It says how long a loan lasts, how many renewals, fines, suspensions and whether the title can be reserved. See [Loan Policies](./configuration/policies.md).
4. **Calendar** and **Currency, working days and working hours**: holidays and opening days, used to compute the due dates. See [Calendar](./configuration/calendar.md).
5. **E-mail** (optional): the settings of `correo.ini` in **Configure e-mail**, used for the notice "your reservation is ready for pickup". See [Reservations](./reservations/configuration.md#4-notice-e-mail).

The [configuration page](./configuration/settings.md) checks these steps and shows what is missing.

## 4. A day at the desk

1. **Borrow**: identify the reader (card, code or name) and the item (barcode, inventory number or words of the title). See [Loans and Returns](./transactions/loans-returns.md).
2. **Return**: type or read the inventory number. When someone is waiting for the title, ABCD says so and keeps the copy for the first reader of the queue.
3. **Reserve**: when the reader asks for a title that is out, reserve it from the reader's page. See [Reservations](./reservations/management.md).
4. **Renew**: from the reader's page, or by the reader in the OPAC.

## 5. In the OPAC

When the online statement is on, the readers log in to the OPAC and see their loans, reservations, fines and suspensions, renew their loans and reserve titles, one at a time or several from the selection. See [Circulation in the OPAC](./opac-user/my-account.md).

## 6. What changed after v4.1.0

*(New after v4.1.0)*

* The **Configuration** page has a side menu and a dashboard that checks the setup.
* **Borrow**, **Reserve** and **State of an item** have search boxes: find a reader by name and an item by words of the title, without a barcode reader.
* Reservations are made from the reader's page in one step, with the place in the queue.
* **Pickup deadline**: a title assigned to a reader waits a number of days (policy column **Days wait**, 2 by default). When the reader does not come, the reservation is cancelled and the title goes to the next reader.
* **Notice e-mail** when a reservation is ready for pickup.
* The OPAC reserves and renews with the same rules as Central, and can reserve several titles of the selection at once.
* The code of the old EmpWeb integration was removed. Plugins can connect other loan systems through [hooks](./developers.md#5-extending-the-circulation-with-plugins).
