---
title: The Circulation Desk
sidebar_label: Overview
sidebar_position: 1
---

# The Circulation Desk

**Access:** **Loan** > **Transactions**

All the desk pages share the same layout: a **form** on the left (who and what) and the **reader's page** on the right (loans, reservations, fines). The toolbar at the top goes to the other operations (Borrow, Renew, Return, Reserve, Reading room loan, Suspend/Fines, State of an item, Statement, Histories, Reports) in one click.

## 1. Finding the reader

Type the reader's code (or read the card with a barcode reader) in **Borrower number** and press **Enter** or the green arrow.

Without the card, click the **magnifying glass** beside the field. A search box opens: type the code or the beginning of the name and pick the reader from the list with the mouse or with the arrow keys and **Enter**. *(New after v4.1.0)*

![Searching a reader by name](../../../media/abcd-modules/circulation/loan-user-search.png)

The reader's page shows the photo, the data of the `users` database and, below, the loans, reservations, fines and suspensions.

## 2. Finding the item

The **Accession number** box accepts:

* an **inventory number**, typed or read with a barcode reader;
* **words of the title**: a list of the copies found appears; pick one and its inventory number goes to the list below. *(New after v4.1.0)*

![Searching a copy by words of the title](../../../media/abcd-modules/circulation/loan-item-search.png)

Copies already on loan are marked in the list. Several inventory numbers can be lent at once, one per line.

The same search box is used in **State of an item** (where is this copy, who has it, who is waiting for it) and, in reservation mode, to find a title to reserve (see [Reservations](../reservations/management.md)).

## 3. The reader's page

| Area | Content |
| :--- | :--- |
| **Loans** | Inventory number, reference, loan date, due date, days overdue, renewals and the estimated fine. Check loans and click **Return** or **Renew**. |
| **Reservations** | The active reservations of the reader, with the status: `0` waiting, `3` ready for pickup (with the deadline). |
| **Fines and suspensions** | Pending fines and suspensions in force. While there is one, the reader cannot borrow, renew or reserve. |
| **Plugin panels** | Plugins may add buttons or boxes below the native ones (hook `circulation_user_panel`, see [Plugins](../../../abcd-advanced/plugins/plugins.md#5-hook-reference)). |

## 4. Messages that stop an operation

| Message | Reason |
| :--- | :--- |
| *The user has pending fines or is suspended* | There is an unpaid fine or a suspension in force. See [Fines and Suspensions](./sanctions.md). |
| *User overdue. No loans permitted* | The reader has overdue loans and the policy row does not allow loans in that case (**Allow loan overdue**). |
| *This users has reached the date limit for loans* | The reader's registration has expired, or the **Deadline users** of the policy has passed. |
| *The users has already an item of the object* | The reader already has a copy of this title and the policy does not allow **Multiple copies**. |
| The copy is reserved | The copy is set aside for another reader who reserved the title (see [Reservations](../reservations/management.md)). |
| Loan limit | The reader holds the maximum number of loans of the policy row or of the borrower type. |
