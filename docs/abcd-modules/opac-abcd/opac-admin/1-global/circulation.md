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

The page checks the paths used to call the circulation module of Central (`$ABCD_scripts_path`, `$CentralPath`, `$CentralHttp` in `central/config_opac.php`), that the online statement is on and that `WEBRENOVATION` is set.

:::note
The renewal from the OPAC is being reviewed together with the circulation module. The check of `opac_statment_call.php` fails in current versions because that file is not part of the package.
:::

## 3. Web reservations

The page checks that the online statement and `WEBRESERVATION` are on, and the database `reserve` with its `.par` file.

Reserved items and the rules of the reservations (how many, for how long) are managed in the circulation module of Central.
