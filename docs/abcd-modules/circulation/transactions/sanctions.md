---
title: Fines and Suspensions
sidebar_label: Fines & Suspensions
sidebar_position: 3
---

# Fines and Suspensions

A reader with a pending **fine** or a **suspension** in force cannot borrow, renew or reserve, in Central or in the OPAC. Both are kept in the [`suspml`](../../../abcd-administration/system-databases/suspml.md) database.

## 1. Sanctions of late returns

When a late copy is returned, ABCD computes the sanction with the policy row saved with the loan:

| Policy column | Result |
| :--- | :--- |
| **Fine** | Amount per day overdue. |
| **Days susp** | Days of suspension per day overdue. The suspension ends at a date computed from the day of the return. |
| **Fine (reserv)** / **Days susp (reserv)** | Used instead of the two above when the title was reserved by other readers. |

The fine and the suspension are written to `suspml` and the event `circulation_sanction_applied` is fired for the plugins (see [Plugins](../../../abcd-advanced/plugins/plugins.md#event-payloads)).

## 2. Paying or cancelling

On the reader's page, the pending fines and the suspensions in force are listed under the loans.

1. Select the fine or the suspension.
2. Choose **Pay** (fines) or **Cancel** (fines and suspensions, for example when the library forgives a delay).
3. Confirm.

The record is not deleted: its status changes (`2` paid, `1` cancelled), so it remains in the history of the reader. ABCD records the payment but does not process money.

A suspension ends by itself on its end date. Nothing has to be done.

## 3. Manual sanctions

**Access:** **Loan** > **Suspend/Fines**

For reasons other than a late return (damaged material, lost item...):

1. Type the reader's code, or pick it from the list, and click **Search**.
2. Choose the **Sanction type**: suspension or fine.
3. Fill in the date, the number of days (suspension) or of units (fine) and the reason.
4. Click **Update**.
