---
title: Circulation Services in the OPAC
sidebar_label: Circulation Services
sidebar_position: 8
---

# Circulation Services in the OPAC

The OPAC can give the readers access to their loan account: the **online statement** (loans, reservations, fines and suspensions), the **renewal** of loans and the **reservation** of items. These services use the databases of the circulation module of Central.

**Access:** **OPAC Configuration** > **Statment, renovation and reserve configuration**

The three pages of this menu only **check** what each service needs; nothing is saved there. The services are turned on in **General** > **Parameters**:

| Option | Key in `opac.def` | Description |
| :--- | :--- | :--- |
| On line Statment | `ONLINESTATMENT` | `Y` shows a login box where readers enter to see their account statement. |
| Web Renovations | `WEBRENOVATION` | `Y` lets the reader renew loans from the statement. Requires the online statement. |
| Web Reservations | `WEBRESERVATION` | `Y` shows the reserve button on the records. Requires the online statement. |

The **Online services** card of the [dashboard](../index.md#what-the-dashboard-shows) shows which of them are on.

![Online statement checks](../../../../media/abcd-modules/opac-abcd/opac-admin/settings/circulation.png)

## 1. Online statement

The page checks:

* that `ONLINESTATMENT` is set;
* the full path of the OPAC (`Web_Dir`);
* the folder `circulation` and the databases `trans` (loan transactions), `suspml` (suspensions and fines) and `users`, each one with its `.par` file;
* for each database of the OPAC, whether it is configured in the loans system (files in `<base>/loans/<lang>/`). Databases without that configuration can be searched, but their items cannot be lent or reserved.

## 2. Web renewals

The page checks the paths of the OPAC and of Central (`$ABCD_scripts_path`, `Web_Dir`, `$CentralPath`), the file `circulation/inc_renew.php` of Central (the OPAC renews with it), that the online statement is on and that `WEBRENOVATION` is set.

The renewal uses the rules of Central (renewals left, deadlines, queue of the title, overdue, sanctions). See [Loans, Returns and Renewals](../../../circulation/transactions/loans-returns.md#3-renewal).

## 3. Web reservations

The page checks that the online statement and `WEBRESERVATION` are on, and the database `reserve` with its `.par` file.

The reservations made in the OPAC follow the rules of Central and enter the same queue. Only the pairs (item type x borrower type) with `Y` in the **Reserv?** column of the loan policy can be reserved online. See [Circulation in the OPAC](../../../circulation/opac-user/my-account.md).
