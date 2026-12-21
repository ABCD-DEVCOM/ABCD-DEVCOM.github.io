---
title: "Circulation: How It Works"
sidebar_label: How It Works (Technical)
sidebar_position: 7
---

# Circulation: How It Works

This page is for developers and for technicians who maintain an installation: where the circulation code is, how the databases are read and written, and how a plugin connects another loan system. The hooks themselves are listed in the [Hook Reference](../../abcd-advanced/plugins/plugins.md#5-hook-reference).

## 1. Where the code is

All the circulation code of Central is in `htdocs/central/circulation/`. *(After v4.1.0, the old folders `output_circulation` and `reserve` were merged into it.)*

| File | Role |
| :--- | :--- |
| `inc_access.php` | `circ_access($perms)`: permission check of every page; with `true` as second argument it also refuses requests sent from other sites. |
| `inc_search.php` | Helpers to search the databases with WXIS: `circ_search_run($base, $expression, $pft, $count)`, `circ_search_term()`, `circ_search_pft()`, `circ_search_conf()`, `circ_search_catalogs()`. |
| `item_search.php` | JSON used by the search boxes of the desk (`type=item`, `type=user`, `type=title`). |
| `functions.php` | `ProcesarPrestamo()`: the loan. |
| `devolver_ex.php` | The return: closes the loan, applies the sanctions, assigns the copy to the queue. |
| `sanctions_inc.php` | `Sanciones()`: fines and suspensions of a late return. |
| `inc_reserve.php` | Everything about reservations: rules, queue, creation, cancellation, assignment, expiry, notice e-mail. |
| `reserve_add.php`, `inc_reserve_box.php`, `loan_search.js` | The reservation box of the reader's page (JSON). |
| `inc_renew.php` | `circ_renew($mfn, $options)`: the renewal, used by `renovar_ex.php` (desk) and by the OPAC. |
| `inc_mail.php` | `circ_mail_config()` and `circ_mail_send()`: e-mail with the settings of `bases/correo.ini`. |
| `fecha_de_devolucion.php` | `FechaDevolucion($length, $unit, $start)`: due dates with the calendar. |
| `inc_config_menu.php`, `inc_config_dashboard.php` | Side menu and dashboard of the configuration. |

In the OPAC, `htdocs/opac/myabcd/` holds the reader's side:

| File | Role |
| :--- | :--- |
| `my-functions.php` | `getUserStatus()`: loans, sanctions and reservations of the logged-in reader. |
| `prepare_reservation.php` | JSON: can this title be reserved, and the place in the queue. |
| `reserve_action.php` | Creates the reservation (`POST`). |
| `cancelreservation.php` | Cancels a reservation of the reader (`POST`). |
| `loanrenovation.php`, `myabcd_services.php` | Renewal of a loan of the reader (`POST`), with `circ_renew()`. |

The OPAC includes `central/circulation/inc_reserve.php` and `inc_renew.php`: there is one copy of the rules.

## 2. Reading and writing the databases

* **Reading** goes through the indexes, with WXIS (`circ_search_run()`): a search expression and an inline format. Nothing reads a whole database.
* **Writing** uses the WXIS scripts of `central/dataentry/wxis/` (`crear_registro.xis`, `actualizar_registro.xis`), which update the inverted file at once. A reservation made in the OPAC is visible at the desk on the next search.

The index keys used by the circulation:

| Database | Keys |
| :--- | :--- |
| `trans` | `TR_P_<inventory>` (copy on loan), `TRU_P_<user>` (loans of a reader), `TR_X_` / `TRU_X_` (returned). |
| `suspml` | `TR_S_<user>` / `TR_M_<user>` (active suspensions / fines only), `ST_<status>`. |
| `reserve` | `ST_<status>`, `CU_<user>`, `CN_<database>_<control number>`. |
| `users` | The prefix of `users/loans/<lang>/loans_uskey.tab` (`CO_` in the examples), `NO_` (name words). |
| `loanobjects` | `IN_<inventory>`, `CN_<DATABASE>_<control number>`. |

The fields are described in the pages of the [system databases](../../abcd-administration/system-databases/reserve.md).

:::warning Variable names
`common/wxis_llamar.php` uses the variable `$out` in the scope where it is included. A function that includes it must not have a local `$out`.
:::

## 3. Life of a reservation in the code

```
circ_reserve_check()          rules + filter circulation_reserve_check
        |
circ_reserve_create()         status 0                    -> event circulation_reserve_created
        |
devolver_ex.php (return)      first of the queue: status 3, v40 = pickup deadline
circ_reserve_assign_next()                                -> event circulation_reserve_assigned
circ_reserve_notice()         e-mail reserve_assigned.pft
        |
   +----+-------------------------------+--------------------------------+
   |                                    |                                |
loan (ProcesarPrestamo)     circ_reserve_cancel()            circ_reserve_expire()
status 4, v200              status 1, v130 -> event          status 1, operator AUTO
                            circulation_reserve_cancelled    -> event circulation_reserve_expired
                                                             -> next reader assigned
```

`circ_reserve_housekeeping()` calls `circ_reserve_expire()` at most every 10 minutes (a stamp file in the system temporary folder). It is called by the reader's page and the configuration page of Central and by **My Account** in the OPAC. A library that wants an exact schedule can call the same function from a cron job with a small PHP script that loads `central/config.php`.

## 4. Renewal in the code

`circ_renew($mfn, ["user" => ..., "operator" => ..., "source" => "ABCD"|"OPAC"])` reads the loan, its saved policy (field 85, else `typeofitems.tab`), checks the rules (see [Renewal](./transactions/loans-returns.md#3-renewal)), computes the new due date and writes it with the previous dates in field 200. It returns `["ok" => bool, "code" => message key, "due" => new date]` and fires `circulation_loan_renewed`.

With `"user"`, only a loan of that reader is renewed: this is how the OPAC prevents a reader from renewing someone else's loan.

## 5. Extending the circulation with plugins

ABCD keeps its loans in ISIS databases. Some libraries keep part of the collection in another system (equipment, a relational loan system, a former EmpWeb installation). A [plugin](../../abcd-advanced/plugins/plugins.md) can connect it without changing the core:

| Need | Hook |
| :--- | :--- |
| Refuse or allow a reservation with your own rules | `circulation_reserve_check` (filter) |
| Copy the loans, returns, renewals, sanctions and reservations to another system | `circulation_loan_created`, `circulation_item_returned`, `circulation_loan_renewed`, `circulation_sanction_applied`, `circulation_reserve_*` (events) |
| Show loans or reservations of the other system in the OPAC | `opac_user_status` (filter) |
| Add a section to **My Account** | `opac_account_sections` (filter) |
| Add buttons to the reader's page at the desk | `circulation_user_panel` (filter) |
| Deliver notices by SMS or another channel | `circulation_mail_send` (filter) |

Step by step:

1. Create the plugin folder `htdocs/content/plugins/my_loans/` with `plugin.json` and `plugin-bootstrap.php` (see [Plugins](../../abcd-advanced/plugins/plugins.md)).
2. In `plugin-bootstrap.php`, register the hooks you need. Examples 4 to 8 of the plugins page show events, notices, panels, reservation rules and OPAC data.
3. Keep the callbacks fast: they run inside the loan or the page of the reader. Use short timeouts, or write to a queue and process it later.
4. Activate the plugin in **Administration** > **ABCD Configuration** > **Plugins**, then test a loan, a return and a reservation, at the desk and in the OPAC.

An exception thrown inside an event callback is written to the PHP error log and does not stop the loan. A filter must always return a value of the type it received.
