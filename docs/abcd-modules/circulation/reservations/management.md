---
title: Managing Reservations
sidebar_label: Managing Reservations
sidebar_position: 2
---

# Managing Reservations

## 1. The life of a reservation

| Status (field 1) | Meaning | Next step |
| :---: | :--- | :--- |
| `0` | **Waiting** in the queue of the title. | A copy comes back: the first reader of the queue goes to `3`. |
| `3` | **Ready for pickup**: a copy is set aside for the reader, until the pickup deadline. | The reader borrows it: `4`. The deadline passes or the reader cancels: `1`. |
| `4` | **Loaned**: the reservation ended with a loan. | |
| `1` | **Cancelled**, by the reader, by the library or by the end of the pickup deadline. | |

The reservations are made for titles. Readers are served in the order of their reservations, whoever made them (desk or OPAC).

## 2. Reserving at the desk

Use it when the reader asks at the desk or by phone.

1. Click **Reserve** on the circulation home page or in the toolbar.
2. Find the reader (code, or search by name) and click **Search**.
3. In **Reserve a title**, type words of the title or an inventory number. The list shows, for each title, its database, control number, number of copies and copies on loan.

   ![Searching a title to reserve](../../../media/abcd-modules/circulation/reserve-search.png)

4. Pick the title (click or **Enter**). ABCD checks the [rules](./configuration.md#2-who-can-reserve-what) and shows the place the reader will have in the queue, or the reason why the title cannot be reserved.
5. Click **Reserve**. The reservation appears on the reader's page, with the place in the queue.

   ![Reservation made at the desk](../../../media/abcd-modules/circulation/reserve-done.png)

The same reader's page (the **Borrow** and **Statement** pages too) lists the active reservations of the reader. The icons of each row cancel the reservation, send the notice e-mail again and print the slip.

## 3. Pickup deadline

When a copy is returned and readers are waiting, the copy is **assigned** to the first of them:

1. The **Return** page shows the reservation under **Assigned reservations**. Put the copy on the hold shelf.
2. The reservation goes to status `3`, with the date of the assignment (field 60) and the last day for the pickup (field 40): the **Days wait** of the policy, in opening days (2 by default).
3. The notice e-mail is sent, when it is configured (see [Notice e-mail](./configuration.md#4-notice-e-mail)).
4. While the copy is set aside, it cannot be lent to another reader, and the loans of the title cannot be renewed.

When the reader comes, lend the copy as usual: the reservation goes to status `4`.

### When the reader does not come

After the last day, ABCD:

1. cancels the reservation (status `1`, date and time of the cancellation, operator `AUTO`);
2. assigns the copy to the next reader of the queue, with a new deadline, and sends the notice e-mail;
3. when nobody else is waiting, the copy can go back to the shelf.

ABCD has no scheduler: this check runs, at most once every 10 minutes, when someone opens a reader's page or the configuration page in Central, or the **My Account** page in the OPAC. In a library with daily activity this is enough. The **Overdued reservations** report lists the reservations whose deadline has passed.

## 4. Cancelling

* **At the desk**: on the reader's page, the cancel icon of the reservation.
* **In the OPAC**: the reader clicks **Cancel** in **My Account**.

A cancelled reservation keeps its record, with the date, the time and the operator (`OPAC` when the reader cancelled it). When the cancelled reservation was ready for pickup, the copy goes to the next reader of the queue.

## 5. Lists and reports

**Access:** **Loan** > **Reserve** (left side, below the reader search)

![Reservation reports](../../../media/abcd-modules/circulation/reservations-menu.png)

| Button | Lists |
| :--- | :--- |
| **Reserves assigned today** | Copies set aside today: what to put on the hold shelf. |
| **Active reservations** | Reservations waiting in the queues. |
| **Assigned reservations** | Copies on the hold shelf, with their deadline. |
| **Overdued reservations** | Assigned reservations whose deadline has passed. |
| **Attended reservations** | Reservations that ended with a loan. |
| **Cancelled reservations** | Cancelled reservations. |

Choose the order (name, reservation date, assignment date or loan date) before clicking a button.

:::tip Daily routine at the hold shelf
1. Open **Reserves assigned today** and put the copies on the shelf with their slips.
2. Open **Assigned reservations** and check that every copy listed is on the shelf.
:::

## 6. Database maintenance

The `reserve` database can be opened in the data entry from **Loan** > **Databases** > **Reservation**, to look at a record or fix it by hand. Do not delete records: change the status instead, so the history and the queue stay right.
