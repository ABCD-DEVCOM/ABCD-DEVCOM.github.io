---
title: Reservations Configuration
sidebar_label: Configuration
sidebar_position: 1
---

# Reservations Configuration

A **reservation** is made for a **title** (database + control number), not for a copy: the reader gets the first copy of the title that comes back. Readers wait in a **queue**, in the order of their reservations. The reservations are kept in the [`reserve`](../../../abcd-administration/system-databases/reserve.md) database.

## 1. Turning the reservations on

The reservations are on by default. The key `RESERVATION` of `abcd.def` (**Administration** > **ABCD Configuration** > **System wide settings (abcd.def)**) turns them off with `N`: the **Reserve** buttons disappear, and the renewals no longer check the queue.

## 2. Who can reserve what

| Setting | Where | Effect |
| :--- | :--- | :--- |
| **Reserv?** | Object loan policy, column 11 | `Y` for the pairs (item type x borrower type) that can be reserved. When no row has `Y`, Central allows every title and the OPAC none. See [Loan Policies](../configuration/policies.md#how-the-reservations-column-works). |
| **Max. Web reservation** | Borrower type, 4th column | Active reservations a reader of this type can have, in Central and in the OPAC together. Empty: 3. |
| **Days wait** | Object loan policy, column 18 | Days to pick up a copy set aside for the reader, in opening days. Empty: 2. |

Besides these settings, a reservation is refused when:

* the reader has a pending fine, a suspension, overdue loans or an expired registration;
* the title has no copy that can be lent, or its catalogue is not a loan source;
* the reader already has a copy of the title on loan, or already reserved it;
* a plugin refuses it (hook `circulation_reserve_check`, see [Plugins](../../../abcd-advanced/plugins/plugins.md#reservation-events)).

The same checks run in Central and in the OPAC.

## 3. Pickup deadline

When a copy comes back and someone is waiting, the copy is **assigned** to the first reader of the queue, who has **Days wait** opening days to pick it up. After that date, the reservation is cancelled and the copy goes to the next reader. See [Managing Reservations](./management.md#3-pickup-deadline).

## 4. Notice e-mail

*(New after v4.1.0)*

When a copy is assigned, ABCD can e-mail the reader at once.

### Settings

**Access:** **Administration** > **ABCD Configuration** > **Configure e-mail** (file `bases/correo.ini`, operators with `CENTRAL_ALL` only)

![E-mail settings of Central](../../../media/abcd-modules/circulation/email-settings.png)

* Fill in the SMTP server (see [Email Configuration](../../../abcd-administration/email-configuration.md)).
* **RESERVE_NOTICE**: `Y` (default) sends the notice; `N` turns it off. The envelope icon of the reservation lists still sends it by hand.
* **TEST**: while filled, every e-mail goes to this address instead of the readers. Use it to try the notice, then empty it.

The e-mail address of the reader comes from the `users` database (field 160 in the example databases).

### The message

The text is the format `reserve/pfts/<lang>/reserve_assigned.pft`, one per language. Besides the text, the format writes tags that ABCD removes from the body:

| Tag | Content |
| :--- | :--- |
| `#TO:address#` | Recipient. Required: without it the notice is not sent. |
| `#FROM:address#` | Ignored: the sender is the one of `correo.ini`. |
| `#SUBJECT:text#` | Subject of the e-mail. Without it, the `SUBJECT` of `correo.ini`. |
| `#REFER#` | Replaced by the reference of the title (format `loans_display.pft` of the catalogue). |

Example (English):

```
'#SUBJECT: Your reservation is ready for pickup#'/
ref(['users']l(['users']'CO_'v10),'Dear 'v30,"#TO:"v160"#")/
'<p>The title you reserved is waiting for you at the loan desk:</p>'/
'<p><b>#REFER#</b></p>'/
'<p>You can pick it up until ',v40*6.2,'/',v40*4.2,'/',v40.4,'.</p>'/
```

The fields of the reservation are available in the format: `v10` reader, `v15` database, `v20` control number, `v40` last day for the pickup, `v60` date of the assignment.

:::note
The example databases ship `reserve_assigned.pft` with a Spanish text in every language folder. Translate it in each `reserve/pfts/<lang>/` before turning the notice on.
:::

## 5. Reservations in the OPAC

The OPAC uses the same rules. It also needs the online statement and the web reservations turned on in the OPAC settings. See [Circulation in the OPAC](../opac-user/my-account.md).
