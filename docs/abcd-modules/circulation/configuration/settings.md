---
title: Configuration Page
sidebar_label: Configuration Page
sidebar_position: 1
---

# Configuration Page

*(New after v4.1.0)*

**Access:** **Loan** > **Administration** > **Configuration**

The configuration page opens with a **dashboard**: the state of the circulation and the problems of the setup, each one with a link to the page that fixes it. The **side menu** on the left gives all the configuration pages, so you can go from one to the other without coming back to the menu.

![Configuration dashboard](../../../media/abcd-modules/circulation/config-dashboard.png)

## 1. The side menu

| Group | Page | What it sets |
| :--- | :--- | :--- |
| **Loan policy** | **Source databases** | Catalogues whose items can be lent, and the formats used to show them at the desk. |
| | **Borrowers database configuration** | How the borrowers are found and shown (`users/loans/<lang>/`). |
| | **Borrower type** | Categories of readers, the number of loans and of reservations of each one. |
| | **Items type** | Categories of materials. |
| | **Object loan policy** | The rules for each pair of item type and borrower type. See [Loan Policies](./policies.md). |
| | **Currency, working days and working hours** | Currency, decimals and the opening hours of each weekday. See [Calendar](./calendar.md). |
| | **Calendar** | Holidays. See [Calendar](./calendar.md). |
| | **Reading room loan** | Settings of the reading room loans. |
| **Receipts and reports** | **Recibos y constancias** | Receipts printed at the desk. |
| | **Reports transactions database**, **Reports suspentions and fines database**, **Report borrowers database** | Output formats of the reports. See [Reports](../reports.md). |

When the inter-library loan is on, **Inter-library Loan** also appears in the first group.

## 2. The dashboard

### Summary cards

| Card | Shows |
| :--- | :--- |
| **Diagnosis** | Number of errors and warnings found in the setup. |
| **Active loans** | Loans not yet returned, and how many are overdue. |
| **Reserves waiting** | Reservations in the queue, and how many are waiting for pickup. |
| **Active suspensions** | Suspensions in force, and the unpaid fines. |

### Checks

Below the cards, each problem found is listed with a **Fix** link:

| Message | What to do |
| :--- | :--- |
| *No type of user defined* / *No type of item defined* | Fill in **Borrower type** / **Items type**. |
| *The loan policy is empty: no loan will be allowed* | Create the rows of **Object loan policy**. |
| *Types of users without policy (cannot borrow)* | These readers cannot borrow anything. Add policy rows for them, or ignore the warning when that is intended. |
| *Types of items without policy (cannot be lent)* | Same, for types of materials. |
| *The policy uses types that no longer exist* | A row of the policy refers to a type that was removed. Remove the row or create the type again. |
| *No database configured for the loans* | Configure at least one catalogue in **Source databases**. |
| *The database ... does not exist* / *missing ...* | A database of the module (`trans`, `suspml`, `reserve`, `users`...) is missing or incomplete. |
| *The local currency is not defined* / *No opening day defined* | Fill in **Currency, working days and working hours**. |
| *No holiday marked in the calendar* | Mark the holidays of the year in **Calendar**. |
| *The e-mail (correo.ini) is not configured* | Optional. Without it, the readers do not receive the "ready for pickup" e-mail. See [Reservations](../reservations/configuration.md#4-notice-e-mail). |

### Settings cards

| Card | Shows |
| :--- | :--- |
| **Calendar** | One month at a time, with holidays, closed days and today. The arrows move through the next 12 months. It also gives the next holiday. |
| **Source of the copies** | `loanobjects + copies`, or the databases of `loans.dat` when the copies are kept in the catalogue records. |
| **Currency** | The currency and its decimals. |
| **Opening days and hours** | The hours of each day of the week. |
| **Object loan policy** | Number of policy rows, types of users and types of items. |
| **E-mail** | Whether `correo.ini` is configured. |

Each card has a **Change** link to its page. The e-mail links are only shown to operators with the `CENTRAL_ALL` permission, who can edit `correo.ini`.
