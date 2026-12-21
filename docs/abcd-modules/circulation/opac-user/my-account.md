---
title: Circulation in the OPAC
sidebar_label: Circulation in the OPAC
sidebar_position: 1
---

# Circulation in the OPAC

The readers can follow their account in the OPAC: loans, reservations, fines and suspensions. They can also renew loans and reserve titles. The OPAC reads and writes the databases of the circulation module directly, with the same rules as the desk: a reservation made in the OPAC enters the same queue as one made by phone.

This page is for the library. The guide for the readers is [My Account](../../opac-abcd/opac-user/my-account.md).

## 1. Turning it on

1. **Readers' login**: the readers log in with the e-mail (field 160) or the login (field 600) of the `users` database, and the password of field 610. Fill them in the readers' records.
2. **OPAC settings**: in **OPAC Configuration** > **General** > **Parameters**, set:

   | Option | Key in `opac.def` | Effect |
   | :--- | :--- | :--- |
   | On line Statment | `ONLINESTATMENT=Y` | The **My Account** page. |
   | Web Renovations | `WEBRENOVATION=Y` | The **Place Renewal** button of the loans. |
   | Web Reservations | `WEBRESERVATION=Y` | The **Reserve** buttons of the records and of the selection. |

   The pages of [Circulation Services](../../opac-abcd/opac-admin/1-global/circulation.md) check what each service needs.
3. **Loan policy**: put `Y` in the **Reserv?** column for the pairs (item type x borrower type) that can be reserved online. Without any `Y`, the OPAC refuses every reservation. See [Loan Policies](../configuration/policies.md#how-the-reservations-column-works).

## 2. What the reader sees

![My Account in the OPAC](../../../media/abcd-modules/circulation/opac-my-account.png)

| Section | Content |
| :--- | :--- |
| **User data** | Code, name, category and the end of the registration. |
| **My loans** | Inventory number, title, type of material, loan date and due date, with the **Place Renewal** button. |
| **My reservations** | Title, situation (**Waiting** with the place in the queue, or **Ready for pickup** with the last day), date, and the **Cancel** button. |
| **Suspensions** / **My Fines** | The suspensions in force (only when there is one) and the pending fines. |

The badge beside each heading gives the number of items. Plugins can add their own sections at the end of the page (hook `opac_account_sections`) or add data of another loan system to the lists (hook `opac_user_status`). See [Plugins](../../../abcd-advanced/plugins/plugins.md#opac-hooks-opac).

## 3. Reserving in the OPAC

### One title

When the reader is logged in, the **Reserve** icon in the toolbar of a record opens a window with the title and the place the reader will have in the queue. The reader can say how many days they can wait (the default is 30, kept in field 41 of the reservation for the library's information) and confirms.

![Reserving a title in the OPAC](../../../media/abcd-modules/circulation/opac-reserve.png)

When the title cannot be reserved, the window gives the reason (same messages as at the desk).

### Several titles

*(New after v4.1.0)*

The reader selects records in the results, opens **Records selected** and clicks the **Reserve** icon of its toolbar. A single window lists the titles:

![Reserving the selected titles](../../../media/abcd-modules/circulation/opac-reserve-selection.png)

* each title that can be reserved shows the place in the queue;
* the others show why they cannot (already reserved, on loan to the reader, not allowed...) and are skipped.

After **Confirm**, a summary says how many reservations were made.

## 4. Renewing in the OPAC

**Place Renewal** applies the same rules as the desk (renewals left, deadlines, queue of the title, overdue, sanctions; see [Renewal](../transactions/loans-returns.md#3-renewal)). The renewal is recorded with the operator `OPAC`. The reader can only renew their own loans.

## 5. Security

* Every action of the reader (reserve, cancel, renew) is sent by `POST` from the OPAC's own pages, and only for the logged-in reader: a reader cannot cancel or renew someone else's loan.
* The OPAC writes the databases through WXIS, with the indexes updated at once: a reservation made online is seen at the desk immediately.
* The reservation housekeeping (expired pickups) also runs when readers open **My Account**, so the queues move even on days when the desk is quiet.
