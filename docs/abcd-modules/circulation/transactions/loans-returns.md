---
title: Loans, Returns and Renewals
sidebar_label: Loans, Returns & Renewals
sidebar_position: 2
---

# Loans, Returns and Renewals

## 1. Loan (check-out)

**Access:** **Loan** > **Borrow**

1. **Reader**: type or read the code in **Borrower number**, or search by name with the magnifying glass (see [The Circulation Desk](./index.md#1-finding-the-reader)). The reader's page opens on the right.
2. **Items**: read the barcodes or type the inventory numbers in **Accession number**, one per line, or search by words of the title and pick the copy.
3. **Comments** (optional): a note saved with the loan.
4. Click **Borrow** or press **Enter**.

![The reader's page after the loan](../../../media/abcd-modules/circulation/loan-panel.png)

For each copy, ABCD finds the row of the [loan policy](../configuration/policies.md) for the item type and the borrower type, checks the limits and computes the due date with the [calendar](../configuration/calendar.md). The loan is written to the `trans` database with a copy of the policy row, so a later change of the policy does not change the loans already made.

### Lending a reserved title

* When the copy is **set aside for this reader** (the reservation is ready for pickup), the loan closes the reservation: its status becomes `4` (loaned).
* When it is set aside for **another reader**, the loan is refused.
* When the title has as many active reservations as available copies, the loan is shorter: it lasts the **Length (res)** of the policy row, or **2 days** when that column is empty. This also applies to the reader who picks up a reserved copy.

## 2. Return (check-in)

**Access:** **Loan** > **Return**

1. Read or type the inventory numbers in **Accession number**, one per line. The **List** button opens the index of the copies on loan.
2. Click **Return** or press **Enter**.

The reader does not need to be identified. For each copy ABCD:

1. closes the loan in `trans` (status `X`, date of return);
2. when the copy is late, applies the fine and/or the suspension of the policy (see [Fines and Suspensions](./sanctions.md));
3. when readers are waiting for the title, sets the copy aside for the first of the queue and shows it under **Assigned reservations**.

![Return of a reserved title](../../../media/abcd-modules/circulation/return-assigned.png)

When a copy is assigned:

* put it on the hold shelf with the slip (printer icon);
* the reader has the **Days wait** of the policy to pick it up (2 by default, counted in opening days, see [Reservations](../reservations/management.md#3-pickup-deadline));
* the notice e-mail is sent automatically when `correo.ini` is configured; the envelope icon sends it again.

## 3. Renewal

A loan can be renewed:

* in Central, on the reader's page: check the loans and click **Renew**, or with **Loan** > **Renew** and the inventory number;
* by the reader in the OPAC, under **My Account** (see [Circulation in the OPAC](../opac-user/my-account.md)).

Both use the same rules. The renewal is refused when:

| Rule | Message |
| :--- | :--- |
| The loan has reached the **Renew** limit of its policy row. | *This item cannot be renewed. Limit reached* |
| **Deadline users** or **Deadline object** of the policy has passed. | *This users has reached the date limit for loans* / *This item has reached the date limit for loans* |
| Other readers are waiting for the title (except inter-library loans, or when the reservations are off). | *Reserved title. Cannot renew* |
| The loan is overdue and **Allow renew overdue** is not `Y`. An empty column keeps the old behaviour (allowed). | *Loan overdue. Cannot be renewed* |
| The reader has a pending fine or a suspension. | *The user has pending fines or is suspended* |

The new due date is counted from the day of the renewal, with the length of the policy row saved with the loan. Each renewal is kept in field 200 of the loan (previous dates) with the operator (`OPAC` when the reader renewed it online).

## 4. Other desk operations

| Button | Use |
| :--- | :--- |
| **Reading room loan** | Loans for use inside the library. |
| **State of an item** | Find a copy by inventory number or title words: where it is, who has it, the reservations of the title. |
| **Borrower statment** | The reader's page, without lending. |
| **Borrower history** / **Item history** | Past loans of a reader, or of a copy (from the returned loans kept in `trans`). |
