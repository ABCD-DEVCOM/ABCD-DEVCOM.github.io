---
title: ABCD Plugin API & Hook System Documentation
sidebar_label: ABCD Plugin API & Hook
---

# Module and Plugin Development Manual for the ABCD System

Welcome to the ABCD Plugin API documentation. As ABCD evolves into a modern Library Services Platform (LSP), the architecture has been refactored to ensure that user customizations, translations, and plugins are completely isolated from the system's core engine.

This manual is intended for developers and system administrators who wish to extend the functionalities of ABCD (Automatisación de Bibliotecas y Centros de Documentación). In its latest versions, ABCD adopted a modern modular architecture and introduced an Official Plugin Ecosystem. The creation of a plugin now uses a Hooks system, JSON manifests, basic MVC routing, and utility classes (such as `PluginBridge` and `LanguageManager`) to ensure security, isolation, and ease of updating.

## 1. Architectural Overview: Core vs. Vault

To guarantee safe and seamless system updates, ABCD strictly separates its engine from its data.

* **The Core (`/central/`)**: This is the heart of ABCD. It contains the official factory files, default translations, and core scripts. **You should never modify files in this directory.** When ABCD is updated, this folder may be entirely overwritten.
* **The Vault (`/content/`)**: This is where your library lives. All local modifications, custom translations (e.g., changing "Avental" to "Jaleco"), and third-party plugins reside here. The system dynamically reads from `content/` first, and seamlessly falls back to `central/` if a customized file is not found.

All plugins must be installed inside `/content/plugins/` (or extracted automatically by the manager).

### Basic Plugin Directory Structure

Let's create an example plugin called `my_plugin`. The folder structure under `/htdocs/content/plugins/my_plugin/` should look like this:

```text
/my_plugin/
  plugin.json              # Local plugin manifest (Required)
  plugin-bootstrap.php     # Initialization and Hooks registration (Required)
  index.php                # Entry point (Router)
  form.php                 # Visual interface (Example)
  process.php              # Processing logic (Example)
  /lang/                   # Translation files (.tab)
    /en/
    /pt/
    /es/
    /fr/
  /assets/                 # CSS, JS, and Images specific to the plugin
    /css/
    /js/
```

## 2. The Local Plugin Manifest (`plugin.json`)

Every plugin requires a `plugin.json` file strictly in the root of its physical folder. It informs the ABCD core of the vital metadata required for local loading and version compatibility verification.

### Manifest Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | String / Object | Yes | Display name of the plugin (supports a string or a multilingual object). |
| `slug` | String | Yes | Unique identifier matching the plugin folder name (lowercase, numbers, hyphens, or underscores). |
| `version` | String | Yes | Semantic version of the plugin (e.g., `"1.0.0"`). |
| `requires` | String | Recommended | Minimum ABCD core version required to install and activate the plugin (e.g., `"4.1.0"`). If omitted, the Plugin Manager displays an *"Untested with your version of ABCD"* warning. If the installed ABCD version is lower than `requires`, installation and activation are blocked. |
| `description` | String / Object | Yes | Brief summary of the plugin's purpose (supports a string or a multilingual object). |
| `entry` | String | Yes | Main router file (typically `"index.php"`). |
| `settings_page` | String | No | Relative path to the plugin's administrative configuration script (e.g., `"admin/settings.php"`). |
| `load` | String | No | `"early"` loads the plugin before the databases folder is chosen. See [Early plugins](#early-plugins-and-the-databases-folder). |
| `hooks` | Array | No | List of ABCD hooks utilized by the plugin for documentation and discovery. |
| `config_bridge` | Boolean | Yes | Enables `PluginBridge` context injection (`true`). |

**Example:**
```json
{
  "name": "My Plugin",
  "slug": "my_plugin",
  "version": "1.0.0",
  "requires": "4.1.0",
  "description": "Example plugin for ABCD",
  "entry": "index.php",
  "settings_page": "admin/settings.php",
  "hooks": [
    "central_menu",
    "abcd_translation_menu",
    "dataentry_toolbar_search",
    "dataentry_footer"
  ],
  "config_bridge": true
}
```

## 3. The `PluginBridge` Class (Security and Context)

To avoid polluting the global scope and directly including the core's `config.php` in internal views or helper files, ABCD provides the `PluginBridge` class. It safely exposes essential paths and variables (such as `$db_path` and `$xWxis`).

Always start your internal PHP files (`plugin-bootstrap.php`, `ajax.php`, `process.php`, etc.) by validating that `PluginBridge` is loaded:

```php
<?php
if (!class_exists('PluginBridge')) {
    header("HTTP/1.1 403 Forbidden");
    die("Direct access forbidden.");
}

// Start session if necessary
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$bridge = PluginBridge::getInstance();
$dbPath = $bridge->get('db_path');
$abcdPath = $bridge->get('abcd_path', realpath(__DIR__ . '/../../../central'));
$pluginPath = realpath(__DIR__);
$lang = $bridge->get('lang', 'en');
?>
```

## 4. The Hook System

The ABCD Hook System allows plugins to "hook" into the core execution flow to execute custom code, inject HTML, or modify data—all without altering a single line of core code.

The `plugin-bootstrap.php` file is loaded automatically by the core whenever the plugin is active, serving to inject your plugin into the central interface using hooks.

### Registering a Hook (`abcd_add_hook`)
Use this function inside your plugin to attach a callback to a specific event.

```php
/**
 * @param string   $hook     The name of the hook to attach to.
 * @param callable $cb       The callback function to execute.
 * @param int      $priority Execution priority (lower numbers run earlier). Default is 10.
 */
abcd_add_hook(string $hook, callable $cb, int $priority = 10): void
```

### Executing a Hook (`abcd_run_hook`)
*For Core Contributors:* Use this function to create injection points within the ABCD core (filter style).

```php
/**
 * @param string $hook    The name of the hook.
 * @param mixed  $data    Optional data to pass to the callbacks (Filters).
 * @param mixed  ...$args Optional read-only context passed after $data.
 * @return mixed The modified data or output.
 */
abcd_run_hook(string $hook, mixed $data = null, mixed ...$args): mixed
```

Each callback receives the current `$data` followed by any extra context arguments, and **must return** the (possibly modified) `$data`. The extra arguments are informational only: changing them inside a callback has no effect on the core.

```php
// Core side: pass the HTML to be filtered plus a context array
echo abcd_run_hook('circulation_user_panel', '', ['user_code' => $user, 'loans' => 3]);

// Plugin side: the second parameter receives the context
abcd_add_hook('circulation_user_panel', function (string $html, array $ctx = []): string {
    return $html . '<p>Active loans: ' . (int) ($ctx['loans'] ?? 0) . '</p>';
});
```

> **Backward compatibility:** Callbacks written for older versions (with a single parameter) keep working, because PHP silently ignores extra arguments passed to user-defined functions and closures. Do not register native PHP functions (e.g., `'trim'`) directly on hooks that send context; wrap them in a closure instead.

### Firing an Event (`abcd_do_action`)
*For Core Contributors:* Use this function to notify plugins that something **has already happened** (a loan, a return, a renewal, a sanction...). It is used right after the core has written the transaction to the database.

```php
/**
 * @param string $hook    The name of the event.
 * @param array  $context Event data (see the payload tables in the Hook Reference).
 */
abcd_do_action(string $hook, array $context = []): void
```

Differences from `abcd_run_hook`:

* Callbacks receive **only** the `$context` array.
* The return value of the callbacks is **ignored**. An event cannot change or cancel the operation.
* Any exception thrown by a callback is caught and written to the PHP error log (`ABCD plugin hook '<name>' failed: ...`), and the next callbacks still run. A faulty plugin therefore never breaks the circulation flow.

Plugins register event callbacks with the same `abcd_add_hook()` function and the same priority rules.

### Hook Types at a Glance

| Type | Core function | Callback signature | Return value |
| --- | --- | --- | --- |
| **Filter** | `abcd_run_hook($hook, $data, ...$args)` | `function ($data, ...$args)` | Required: the modified `$data` (HTML, array, URL...) |
| **Action** | `abcd_run_hook($hook)` | `function ($data = null)` | Usually echoed or ignored |
| **Event** | `abcd_do_action($hook, $context)` | `function (array $context): void` | Ignored; exceptions are caught and logged |

> **Tip:** Core injection points always check `function_exists('abcd_run_hook')` / `function_exists('abcd_do_action')` before calling them, so the core keeps working even if the hook system is not loaded.

## 5. Hook Reference

Below is the current list of available hooks within the ABCD ecosystem, divided by module. *(Note: As the ABCD API expands, more hooks for cataloging and OPAC intervention will be documented here).*

### Core Hooks (`/central/`)

| Hook Name | Type | Location | Description |
| --- | --- | --- | --- |
| `abcd_header_end` | Action | `central/common/header.php` | Fires immediately before the `<!DOCTYPE html>` declaration. Ideal for injecting HTTP headers or early session logic. |
| `abcd_footer_end` | Action | `central/common/footer.php` | Fires at the very end of the footer HTML, right before the system checks for updates. Perfect for injecting custom JavaScript or tracking codes. |
| `central_menu` | Filter | Topbar Navigation | Allows plugins to inject new menu items into the main ABCD top navigation bar. |
| `config_menu` | Filter | `/central/settings/conf_abcd.php` | Allows plugins to add new menu items to the ABCD configuration settings. |
| `abcd_translation_menu` | Filter | `central/dbadmin/menu_traducir.php` | Injects custom buttons into the main translation interface, allowing plugins to expose their own `.tab` files for local translation. |
| `abcd_compare_translation_menu` | Filter | `central/dbadmin/menu_traducir.php` | Injects custom buttons into the translation comparison interface. |
| `abcd_topbar_modules` | Filter | `central/common/nav_general_topbar.php` | Allows plugins to dynamically inject or modify available modules in the top navigation bar. |
| `abcd_after_save_record` | Action | `central/dataentry/` | Fires after a record is saved. Useful for audit trails, webhooks, or background processing. |
| `abcd_wxis_before` | Filter | `central/common/wxis_llamar.php` | *(Added in v4.2.0)* Asked before each operation of WXIS. A plugin can refuse it (see [Hooks of the WXIS Operations](#hooks-of-the-wxis-operations)). |
| `abcd_wxis_after` | Action | `central/common/wxis_llamar.php` | *(Added in v4.2.0)* Fires after each operation of WXIS. |
| `abcd_nav_home_url` | Filter | `central/common/inc_home.php` | Intercepts and overrides the standard Home URL in breadcrumb navigation. |
| `abcd_nav_back_url` | Filter | `central/common/inc_back.php` | Intercepts and overrides the standard Back URL in breadcrumb navigation. |
| `abcd_nav_cancel_url` | Filter | `central/common/inc_cancel.php` | Intercepts and overrides the standard Cancel URL in breadcrumb navigation. |
| `abcd_menu_home_action` | Filter | `central/dataentry/menu_main.php` | Intercepts the JavaScript action of the DataEntry Home button to handle contextual routing inside iframes. |
| `dataentry_toolbar_search` | Filter | `central/dataentry/menu_main.php` | *(Added in v4.1.0)* Fires immediately after the `busqueda_palabras` quick-search input in the cataloging toolbar. Ideal for injecting advanced search triggers or contextual tool buttons. |
| `dataentry_footer` | Filter | `central/dataentry/menu_main.php` | *(Added in v4.1.0)* Fires right before the closing `</body>` tag of the cataloging toolbar frame. Ideal for injecting hidden modals, slide-out sidebars, stylesheets, and scripts into the DataEntry interface. |
| `dataentry_field_actions` | Filter | `central/dataentry/dibujarhojaentrada.php` | *(Added in v4.2.0)* HTML at the end of the actions cell of each field of the data entry form, after the buttons of ABCD. Callback: `(string $html, string $tag, string $base): string`. |
| `dataentry_input_attributes` | Filter | `central/dataentry/editor/helpers/HookHelper.php` | *(Added in v4.2.0)* Extra attributes of each input, textarea and select of the form and of the window that edits the subfields. Callback: `(array $attributes, string $tag, string $base, string $subfield): array`. See [Example 9](#example-9-buttons-and-autocomplete-in-the-data-entry-form). |

### Early Plugins and the Databases Folder

*(Added in v4.2.0)* An installation may have several databases folders (`dbpath.dat`, OPAC contexts). A plugin can choose the folder, for example by the library of the operator. For that it has to be loaded before the folder is chosen: add `"load": "early"` to its `plugin.json`.

An early plugin is loaded before `abcd.def` is read. Its `plugin-bootstrap.php` should only register hooks: `$def`, `$lang`, `$msgstr`, `PluginBridge` and the WXIS functions do not exist yet. Leave out the `class_exists('PluginBridge')` check in this file. The session may be missing too (scheduled tasks, new visitors of the OPAC).

| Hook Name | Type | Receives | Returns |
| --- | --- | --- | --- |
| `abcd_db_path_allowed` | Filter | List of accepted folders, folder of `config.php` | The list, with the folders of the plugin added. A `db_path` sent in the request is used only when it is in this list. |
| `abcd_db_path` | Filter | Folder chosen so far, folder of `config.php`, folder asked in the request (or `null`) | The folder to use. `null` or an empty string keeps the folder chosen so far. |
| `abcd_plugin_should_load` | Filter | `true`, slug, data of the plugin in `plugins.json` | `false` leaves the plugin out of this request. Only early plugins can register it, and it is only asked for the other plugins. |

* `abcd_db_path` may be called more than once in a request. Decide by your own data (session, request), not by the folder received.
* The page stops when the folder returned does not exist or has no `abcd.def`.
* In the OPAC, a context chosen with `?ctx=` or by `opac_resolve_context` has priority over `abcd_db_path`.
* `abcd_plugin_should_load` also closes `plugin.php` and the settings page of the plugin. It does not protect files of the plugin that are opened directly.
* The API (`abcd-api`) and the OAI provider do not use `config.php`, so these hooks do not run there.

```php
<?php
// plugin.json has "load": "early"
abcd_add_hook('abcd_db_path', function (string $path, string $configured, ?string $asked) {
    $folders = ['LIB1' => '/var/opt/ABCD/bases-lib1/', 'LIB2' => '/var/opt/ABCD/bases-lib2/'];
    return $folders[$_SESSION['library'] ?? ''] ?? null;
});
```

### Login Hooks

*(Added in v4.2.0)* Another login provider (LDAP, SSO, an SQL database) can check the operators.

| Hook Name | Type | Location | Description |
| --- | --- | --- | --- |
| `abcd_login_authenticate` | Filter | `central/common/inc_login_scripts.php` | Checks the user before the `acces` database, LDAP and the emergency login. |
| `abcd_login_succeeded` | Event | `central/common/inc_login_scripts.php` | After a login. Keys: `login`, `profile`, `ip`, `db_path`. |
| `abcd_login_failed` | Event | `central/common/inc_login_scripts.php` | Before going back to the login form. Keys: `login`, `ip`, `reason` (`password`, `expired`, `captcha`, `provider`), `detail` (reason given by the provider). |
| `abcd_login_form` | Filter | `login.php` | Adds HTML to the login page. The second argument is `form` (end of the form) or `after` (below the form). |
| `abcd_password_change` | Filter | `central/common/inicio.php` | Before the new password is written in `acces`. |
| `abcd_logout` | Event | `central/common/logout.php` | Before the session is closed. Keys: `login`, `profile`. |

**`abcd_login_authenticate`** receives `null`, the login, the password, the IP address and the purpose, and returns:

| Return | What ABCD does |
| --- | --- |
| `null` | Checks the user as always. |
| `['status' => 'ok', 'identity' => [...]]` | Opens the session of the operator. |
| `['status' => 'denied', 'reason' => '...']` | Goes back to the login form. `acces` and the emergency login are not tried. |
| `['status' => 'challenge', 'url' => '...']` | Goes to the URL, for example the page of a second factor. The operator is not logged in yet. |

Any other answer refuses the login. The purpose is `login` or `password_change`: the current password is also checked before it is changed.

> With a second factor, return `challenge` also for `password_change`, unless the operator is already logged in (`$_SESSION['permiso']`). An `ok` opens the session.

Keys of `identity`:

| Key | Description |
| --- | --- |
| `login` | Login of the operator (default: what was typed). |
| `name` | Name to show. |
| `profile` | Name of the file in `par/profiles/` (required). |
| `mfn` | Record in `acces`, if any. |
| `library` | Library of the operator, if any. |
| `expires` | Last day of the account (`YYYYMMDD`), if any. |

The page of the second factor opens the session when the code is right:

```php
<?php
require_once ABCD_CENTRAL_PATH . 'common/inc_login_scripts.php';

$identity = $_SESSION['my_plugin_pending'];   // kept by the plugin before the challenge
unset($_SESSION['my_plugin_pending']);
abcd_session_establish($identity);            // profile, permissions, name, library
abcd_login_complete();                        // new session id and abcd_login_succeeded
header('Location: /central/common/inicio.php');
exit;
```

When a plugin chooses the databases folder by the operator, set your session data inside `abcd_login_authenticate`: the profile is then read from the folder of the operator, and the home page opens there.

**`abcd_password_change`** receives `['handled' => false, 'ok' => false, 'message' => '']`, the login, the current password and the new one. Set `handled` to `true` when the plugin changed (or refused) the password itself, `ok` with the result, and `message` with the text for the operator when it was refused. While `handled` is `false`, ABCD writes the password in `acces`.

### Hooks of the WXIS Operations

*(Added in v4.2.0)* The scripts of Central that call `wxis_llamar.php` pass through these two hooks. Uses: a limit of records, a read-only period during maintenance, a log of the changes.

**`abcd_wxis_before`** receives `['allow' => true]`, the path of the `.xis` script and the parameters of the call (`base`, `cipar`, `Opcion`, `Mfn`, `ValorCapturado`...). To refuse the operation, return `allow` as `false`. The page stops with the `message`, and with the HTTP `status` (403 when it is not given).

**`abcd_wxis_after`** receives `script` (name of the `.xis` file), `base`, `option` (`Opcion`) and `error` (empty when there was no error).

```php
<?php
abcd_add_hook('abcd_wxis_before', function (array $gate, string $script, array $query) {
    if (($query['Opcion'] ?? '') === 'crear' && my_plugin_is_full($query['base'])) {
        return ['allow' => false, 'message' => 'This database has reached its limit of records.'];
    }
    return $gate;
});
```

* These hooks run for every call, also for searches. Return quickly when the operation is not yours.
* Some pages of `utilities/` (import of ISO files, restore, conversions) call `mx` directly and do not pass through here.

### Circulation, Statistics and Acquisitions Hooks

*(Added after v4.1.0)* These hooks allow plugins to react to loan transactions and reservations, take over the delivery of notices, and add their own panels to the Circulation, Statistics and Acquisitions modules. A plugin that keeps the loans of some materials in another system (for example a relational database) can also block or allow reservations and show its own data in the OPAC account (see [OPAC Hooks](#opac-hooks-opac)). For how the circulation works inside, see [Circulation: How It Works](../../abcd-modules/circulation/developers.md).

| Hook Name | Type | Location | Description |
| --- | --- | --- | --- |
| `circulation_loan_created` | Event | `central/circulation/functions.php` (`ProcesarPrestamo()`) | Fires after a new loan is written to the `trans` database. |
| `circulation_item_returned` | Event | `central/circulation/devolver_ex.php` | Fires after a loan is closed (item returned). |
| `circulation_loan_renewed` | Event | `central/circulation/inc_renew.php` (`circ_renew()`) | Fires after a loan is renewed and the new due date is saved, at the desk or in the OPAC. |
| `circulation_sanction_applied` | Event | `central/circulation/sanctions_inc.php` (`Sanciones()`) | Fires after a fine and/or suspension is recorded in the `suspml` database. |
| `circulation_mail_send` | Filter | `central/circulation/correos.php` | Fires for each notice (overdue, reservation...) before it is e-mailed. Plugins can change the recipient, subject or body, or deliver the message themselves (HTML template, SMS, WhatsApp, queue...). |
| `circulation_user_panel` | Filter | `central/circulation/panel_loans.php` | Appends HTML to the borrower's loan panel, after the native buttons. Receives the borrower context. |
| `circulation_menu` | Filter | `central/common/menucirculation.php` | Appends HTML (boxes, buttons) to the Circulation home page. |
| `acquisitions_menu` | Filter | `central/common/menuacquisitions.php` | Appends HTML (boxes, buttons) to the Acquisitions home page. |
| `statistics_panel` | Filter | `central/statistics/tables_generate.php` | Appends panels (charts, dashboards) to the Statistics page, below the statistics menu. Receives the selected database. |
| `circulation_reserve_check` | Filter | `central/circulation/inc_reserve.php` (`circ_reserve_check()`) | Decides whether a title can be reserved, at the desk and in the OPAC. Receives the error of the ABCD rules and can block or allow the reservation. |
| `circulation_reserve_created` | Event | `central/circulation/inc_reserve.php` (`circ_reserve_create()`) | Fires after a reservation is written to the `reserve` database. |
| `circulation_reserve_cancelled` | Event | `central/circulation/inc_reserve.php` (`circ_reserve_cancel()`) | Fires after a reservation is cancelled by the reader (OPAC) or by the library. |
| `circulation_reserve_assigned` | Event | `inc_reserve.php` (`circ_reserve_assign_next()`), `devolver_ex.php` | Fires when a copy is set aside for the first reader of the queue (return of a copy, or expiry of the previous reader). |
| `circulation_reserve_expired` | Event | `central/circulation/inc_reserve.php` (`circ_reserve_expire()`) | Fires when a reservation ready for pickup is cancelled because its pickup deadline has passed. |

All UI hooks (`circulation_user_panel`, `circulation_menu`, `acquisitions_menu`, `statistics_panel`) start with an empty string: each callback must return the received HTML plus its own markup. The core echoes the final result.

#### Event payloads

Dates and times are passed exactly as stored in the `trans` database (dates usually in ISIS format `YYYYMMDD`).

**`circulation_loan_created`**

| Key | Description |
| --- | --- |
| `user_code` | Borrower code. |
| `user_type` | Borrower type (user category). |
| `inventory` | Inventory number of the lent copy. |
| `control_number` | Control number of the bibliographic record. |
| `database` | Catalog database of the item. |
| `object_type` | Object (item) type. |
| `call_number` | Call number. |
| `title` | Title of the item. |
| `loan_date` / `loan_time` | Loan date and time. |
| `due_date` / `due_time` | Due date and time. |
| `reservation_mfn` | MFN of the reservation fulfilled by this loan, or an empty string. |
| `library` | Current library (`$_SESSION["library"]`), or an empty string. |
| `operator` | Login of the operator who made the loan. |

**`circulation_item_returned`**

| Key | Description |
| --- | --- |
| `mfn` | MFN of the transaction record in `trans`. |
| `user_code` / `user_type` | Borrower code and type. |
| `inventory` | Inventory number of the returned copy. |
| `control_number` / `database` / `object_type` | Bibliographic record, catalog database and object type. |
| `loan_date` / `due_date` | Original loan and due dates. |
| `return_date` | Return date. |
| `overdue_days` | Days overdue (`0` if returned on time). |
| `reserved_for` | Code of the borrower who reserved this item, if any (empty string otherwise). |
| `reserved_until` | Expiry date of that reservation, if any. |
| `operator` | Login of the operator. |

**`circulation_loan_renewed`**

| Key | Description |
| --- | --- |
| `mfn` | MFN of the transaction record in `trans`. |
| `user_code` / `user_type` | Borrower code and type. |
| `inventory` / `control_number` / `database` / `object_type` | Item identification. |
| `renewal_date` | Date and time of the renewal. |
| `previous_due_date` | Due date before the renewal. |
| `due_date` | New due date. |
| `renewals_before` | Number of renewals the loan had before this one. |
| `source` | Where the renewal came from: `ABCD` for the staff interface, `OPAC` for **My Account** in the OPAC. |
| `operator` | Login of the operator (empty when not available). |

**`circulation_sanction_applied`**

| Key | Description |
| --- | --- |
| `user_code` / `user_type` | Borrower code and type. |
| `inventory` / `control_number` / `database` / `object_type` | Item identification. |
| `due_date` | Due date of the late loan. |
| `overdue_days` | Days overdue. |
| `fine` | Total fine amount recorded. |
| `suspension_days` | Total suspension days recorded. |
| `operator` | Login of the operator. |

#### Reservation events

`circulation_reserve_created`, `circulation_reserve_cancelled`, `circulation_reserve_assigned` and `circulation_reserve_expired` receive:

| Key | Events | Description |
| --- | --- | --- |
| `mfn` | cancelled, assigned, expired | MFN of the reservation in the `reserve` database. |
| `user` | created, cancelled | Code of the reader. |
| `user_type` | created | Type of the reader. |
| `base` / `cn` | created, assigned, expired | Catalogue database and control number of the reserved title. |
| `until` | assigned | Last day for the pickup (`YYYYMMDD`). |
| `operator` | all | Login of the operator, `OPAC` when the reader acted in the OPAC, `AUTO` for the automatic expiry. |

The reservation statuses are described in [Managing Reservations](../../abcd-modules/circulation/reservations/management.md#1-the-life-of-a-reservation).

#### Filter data

**`circulation_mail_send`** receives one array per notice and must return it:

| Key | Description |
| --- | --- |
| `to` | Recipient e-mail address. |
| `name` | Recipient name. |
| `body` | Message body produced by the notice format (PFT). |
| `subject` | Subject (default: `SUBJECT` from the mail configuration). |
| `mfn` | MFN of the record that generated the notice. |
| `base` | Database used to generate the notices. |
| `pft` | Format (PFT) used to build the body. |
| `handled` | `false` by default. Set to `true` when the plugin delivers the message itself; ABCD will then **not** send the e-mail. |
| `sent` | Set to `true` (together with `handled`) when the plugin delivered the message successfully, so it is counted as sent. |

If `handled` stays `false`, ABCD sends the e-mail with the (possibly modified) `to`, `name`, `body` and `subject` through PHPMailer or PHP `mail()`, as configured.

**`circulation_reserve_check`** receives the result of the ABCD rules and a context array, and must return a string:

* `""` (empty) allows the reservation;
* a message key of `prestamo.tab` (for example `cannot_be_reserved`) or a plain text blocks it. The text is shown to the operator or to the reader.

| Context key | Description |
| --- | --- |
| `user` | Code of the reader. |
| `state` | State of the reader read by ABCD: `type`, `expiry`, `suspensions`, `fines`, `overdue` (counts) and `loans` (titles on loan, `"base\|cn" => true`). |
| `base` / `cn` | The title asked for. |
| `opac` | `true` when the reservation comes from the OPAC. |

Return the received `$error` unchanged when the title is not yours. A plugin can also return `""` to allow a reservation that the ABCD rules refuse (for example a title whose copies are only in the plugin's system).

**Context of the UI hooks** (second callback argument):

| Hook | Context keys |
| --- | --- |
| `circulation_user_panel` | `user_code`, `loans` (number of active loans), `fines` (number of pending fines), `suspensions` (number of active suspensions) |
| `statistics_panel` | `base` (selected database) |
| `circulation_menu`, `acquisitions_menu` | *(no context)* |

### OPAC Hooks (`/opac/`)

The OPAC loads `central/config.php`, so the active plugins are available there too. A theme can register the same hooks in its own `functions.php` (see [Creating OPAC Themes](../web-architecture/opac-themes.md#functionsphp-and-hooks)).

| Hook Name | Type | Location | Description |
| --- | --- | --- | --- |
| `opac_resolve_context` | Filter | `central/config_opac.php` | *(Added in v4.2.0)* Chooses the databases folder of the page. Receives `null`, the database (`?base=`) and the context (`?ctx=`) of the address. Only for [early plugins](#early-plugins-and-the-databases-folder). |
| `opac_head_end` | Action | `opac/templates/default/layout/html_head.php` | Fires immediately before the `</head>` tag. Ideal for injecting custom CSS, meta tags, and early scripts (e.g., SEO tags, dark mode styles). |
| `opac_topbar_menu` | Action | `opac/templates/default/views/topbar.php` | Allows plugins to inject new navigation links or buttons directly into the OPAC's main topbar menu. |
| `opac_sidebar_facets` | Filter | `opac/functions/facets.php` | Fires at the end of the sidebar facets rendering. Receives `''` and the search expression. Useful for injecting external API widgets (e.g., author biographies, event calendars, related links). |
| `opac_record_toolbar` | Filter | `opac/get_record_details.php` | Filters the native action buttons of a bibliographic record. Perfect for adding export, citation, or custom interaction buttons (e.g., "Export to Zotero"). |
| `opac_footer_end` | Action | `opac/templates/default/layout/page_end.php` | Fires right before the `</body>` tag. Perfect for loading heavy scripts, analytics trackers, or chatbots without blocking rendering. |
| `opac_user_status` | Filter | `opac/myabcd/my-functions.php` (`getUserStatus()`) | *(Added after v4.1.0)* The data of **My Account** (loans, suspensions, fines, reservations) read from the circulation databases. A loan plugin can add its own items or replace the lists. |
| `opac_account_sections` | Filter | `opac/templates/default/views/my_account.php` | *(Added after v4.1.0)* Appends HTML sections at the end of **My Account**. Receives `''` and the reader's code. |

**`opac_resolve_context`** is asked before the [context map](../../abcd-modules/opac-abcd/opac-admin/1-global/advanced-access.md). Return one of these:

* `null`: the choice is left to the map and to the session.
* The path of a databases folder (string). The context stays the one of the address.
* `['folder' => $path, 'ctx' => 'law']`: also the context of the page (letters, digits, `_` and `-`, up to 64). The links and forms of the OPAC carry it as `?ctx=law`, and the plugin receives it in the next page, where the address may have no database.

The OPAC remembers the folder for the next pages of the visitor. `abcd.def` was already read at this point: when each folder has its own `abcd.def`, return the same folder in `abcd_db_path` too.

```php
<?php
// plugin.json has "load": "early"
abcd_add_hook('opac_resolve_context', function ($path, string $base, string $ctx) {
    $folders = ['law' => '/var/opt/ABCD/bases-law/', 'maps' => '/var/opt/ABCD/bases-maps/'];
    $name = isset($folders[$base]) ? $base : $ctx;
    return isset($folders[$name]) ? ['folder' => $folders[$name], 'ctx' => $name] : $path;
});
```

**`opac_user_status`** receives the status array and the reader's code, and must return the array:

| Key | Items |
| --- | --- |
| `loans` | `startDate`, `endDate` (`YYYYMMDD` or `YYYYMMDD hh:mm`), `copyId` (inventory number), `recordId` (MFN of the loan in `trans`, used by the renewal button), `titleobj` (title), `profile` => `objectCategory` (type of material). |
| `suspensions` | `startDate`, `endDate`, `obs`, `daysSuspended`. |
| `fines` | `date`, `amount`, `obs`, `type`. |
| `waits` | Reservations: `!id` (MFN), `cdb` (database), `CN`, `date`, `confirmedDate`, `expirationDate`, `status` (`0` waiting, `3` ready for pickup), `position`. A plugin may add `title` for titles that are not in the catalogue. |
| `cantrenewals` | Total number of renewals of the reader's loans. |

## 6. Routing (Basic MVC Pattern)

It is recommended that `index.php` acts as a main controller (Router). It loads the core configuration, verifies `PluginBridge`, receives the `action` variable via URL or form request, and includes the appropriate processing files, keeping logic strictly isolated from the interface.

**Example `index.php`:**
```php
<?php
ob_start();
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$config_path = realpath(__DIR__ . '/../../../central/config.php');
if (file_exists($config_path)) {
    require_once $config_path;
}

if (!class_exists('PluginBridge')) {
    ob_end_clean();
    header("HTTP/1.1 403 Forbidden");
    die("Direct access forbidden.");
}

global $msgstr, $langManager, $lang;

$plugin_dir = __DIR__;
$plugin_name = basename(__DIR__);
$current_lang = $_SESSION['lang'] ?? $lang ?? 'en';

// Load plugin translations
if (isset($langManager)) {
    $plugin_msgs = $langManager->loadPluginTranslations($plugin_dir, $plugin_name, 'my_plugin.tab', $current_lang);
    $msgstr = array_merge($msgstr ?? [], $plugin_msgs);
}

// Router (PHP 8.3+ match expression)
$action = $_REQUEST['action'] ?? 'form';

match ($action) {
    'process' => require_once __DIR__ . '/process.php',
    'ajax'    => require_once __DIR__ . '/ajax.php',
    default   => require_once __DIR__ . '/form.php',
};
```

## 7. Internationalization (Translations and LanguageManager)

Plugin internationalization uses the `LanguageManager` and follows an intelligent override hierarchy. Translation files are no longer restricted to the system's base folder. Never hardcode user-facing strings directly in PHP or JavaScript; always use `$msgstr` keys and provide `.tab` files for supported languages (`en`, `pt`, `es`, `fr`).

1. **User Vault (Local Overrides/Customizations):** `/htdocs/content/lang/{language}/my_plugin.tab`
2. **Plugin Default (Your folder):** `/htdocs/content/plugins/my_plugin/lang/{language}/my_plugin.tab`
3. **Automatic Fallback:** Language `en` (English) in the plugin folder.

**Format of the `.tab` file** (e.g., `lang/en/my_plugin.tab`):
```text
my_plugin_title=Reservation System
submit_button=Submit Request
```

**Usage in Code:**
```php
global $msgstr;
require_once $abcdPath . '/common/LanguageManager.php';
$langManager = new \ABCD\Common\LanguageManager($abcdPath, $abcdPath . '/../content');

$plugin_msgs = $langManager->loadPluginTranslations($pluginPath, 'my_plugin', 'my_plugin.tab', $lang);
$msgstr = array_merge($msgstr, $plugin_msgs);

// Usage in HTML
echo $msgstr['my_plugin_title'] ?? 'Default Title';
```

## 8. Interacting with the Database (CISIS/WXIS)

Data manipulation continues to use the CISIS executable (via `wxis_llamar.php`), but you now construct the paths dynamically using the `PluginBridge`.

**Example: Creating a Record**
```php
<?php
$base = "my_database";
$cn = "00001"; // Auto-increment logic (control_number.cn)

// Assemble the ISIS tags in the format <tag>value</tag>
$tags  = "<100>" . date("Ymd") . "</100>";
$tags .= "<0001>" . $cn . "</0001>";
$tags .= "<0010>Value Captured from Form</0010>";

$cipar = $base . ".par";
$IsisScript = $xWxis . "actualizar.xis";

$query  = "&base=" . $base;
$query .= "&cipar=" . $dbPath . "par/" . $cipar;
$query .= "&Mfn=New";
$query .= "&Opcion=crear";
$query .= "&ValorCapturado=" . urlencode($tags);

// Configure wxis_llamar.php
$_GET['IsisScript'] = $IsisScript;
require_once $abcdPath . "/common/wxis_llamar.php";

// The response will be in the global array $contenido
if (isset($contenido[1]) && str_starts_with($contenido[1], "MFN:")) {
    $mfnCreated = trim(str_replace("MFN:", "", $contenido[1]));
    echo "Record created successfully. MFN: " . $mfnCreated;
}
```

### Copying a Database

*(Added in v4.2.0)* `abcd_db_copy()` creates a new, empty database with the definition of another one. It does the same as **Create database** from an existing database, without a page.

```php
<?php
include_once $abcdPath . "/common/inc_db_copy.php";

$result = abcd_db_copy([
    'src_base'    => 'marc',
    'dst_base'    => 'maps',
    'description' => 'Maps',
    'langs'       => ['en', 'es'],
]);
if (!$result['ok']) echo implode('<br>', $result['errors']);
```

| Option | Description |
| --- | --- |
| `src_base`, `dst_base` | Database to copy and name of the new one. Required. |
| `src_path`, `dst_path` | Databases folders. By default, the folder in use. |
| `description` | Text for `bases.dat`. |
| `unicode`, `cisis_version` | For `dr_path.def`. By default, the values of the source. |
| `langs` | Languages to copy. By default, all. |
| `folders` | Folders to copy. By default `ayudas`, `cnv`, `def`, `loans` and `pfts`. Add `opac` for the settings of the OPAC. |
| `link_unchanged` | `true` makes hard links for the files that are equal in both databases, to save disk space. |
| `overwrite` | `true` accepts a folder that already exists. |

The function returns `ok`, `errors` and `log`. The database is added to `bases.dat`, but not to the list of the OPAC (`opac_conf`).

:::warning
A linked file is one file in two databases. Editing it in one of them changes both. Use `link_unchanged` only when the formats and definitions will not be edited.
:::

## 9. Recommended Security Practices

* **Rights:** *(Added in v4.2.0)* `abcd_has_right(['CENTRAL_DBUTILS'], $base)` and `abcd_can_use_base($base)`, in `central/common/inc_page_access.php`, tell what the profile of the operator allows. The names of the rights are in `central/dbadmin/profiles.tab`.
* **Direct Access:** Always use the `PluginBridge` check at the top of internal `.php` files to prevent internal scripts from being executed directly via a URL browser request.
* **Request Method Enforcement:** When processing forms or AJAX endpoints, block unauthorized access via `GET`:
  ```php
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
      header("HTTP/1.1 405 Method Not Allowed");
      exit;
  }
  ```
* **Use of Secure Variables:** Always trust the array populated by `get_post.php` (available globally in the core) or explicitly sanitize variables coming from `$_POST` using `htmlspecialchars()` or similar native PHP methods.

## 10. Practical Hook Examples

### Example 1: Adding a Link in the Central Menu
Inject an item into the central interface.

**File:** `content/plugins/my_plugin/plugin-bootstrap.php`
```php
<?php
$bridge = PluginBridge::getInstance();

abcd_add_hook('central_menu', function(string $menuHtml) use ($bridge): string {
    global $msgstr;
    $lang = $bridge->get('lang', 'en');
    
    $menuHtml .= '<a href="/content/plugins/my_plugin/?action=form" class="menuButton moduleButton">';
    $menuHtml .= '<span><strong>' . ($msgstr["my_plugin_title"] ?? 'My Plugin') . '</strong></span>';
    $menuHtml .= '</a>';
    
    return $menuHtml;
});
```

### Example 2: Injecting a Plugin's Translation Button
If your plugin has its own language files, you can allow librarians to translate them using the native ABCD interface.

**File:** `content/plugins/my-plugin/plugin-bootstrap.php`
```php
<?php
use ABCD\Common\PluginBridge;

abcd_add_hook('abcd_translation_menu', function(string $menuHtml): string {
    $bridge = PluginBridge::getInstance();
    $lang = $bridge->get('lang', 'en');
    
    // Inject a button for the plugin
    $menuHtml .= '<a href="../lang/translate.php?lang=' . urlencode($lang) . '&table=myplugin.tab&plugin=my-plugin" class="menuButton moduleButton">';
    $menuHtml .= '<span><strong>My Plugin Settings</strong></span>';
    $menuHtml .= '</a>';
    
    return $menuHtml;
});
```

### Example 3: Injecting a Button and Sidebar into the Cataloging Toolbar (v4.1.0+)
Using `dataentry_toolbar_search` and `dataentry_footer`, you can add interactive tools directly beside the cataloging search input.

**File:** `content/plugins/like-winisis/plugin-bootstrap.php`
```php
<?php
$bridge = PluginBridge::getInstance();

abcd_add_hook('dataentry_toolbar_search', function(string $html) use ($bridge): string {
    global $msgstr;
    $title = htmlspecialchars($msgstr['like_winisis_title'] ?? 'Legacy Search');
    $btn = '<a href="javascript:void(0);" id="like-winisis-toggle" class="btn-toolbar-blue" title="' . $title . '">';
    $btn .= '<i class="fas fa-terminal"></i></a>';
    return $html . $btn;
});

abcd_add_hook('dataentry_footer', function(string $html): string {
    $assets  = '<link rel="stylesheet" href="../../content/plugins/like-winisis/assets/css/like-winisis.css">';
    $assets .= '<script src="../../content/plugins/like-winisis/assets/js/like-winisis.js"></script>';
    return $html . $assets;
});
```

### Example 4: Reacting to Circulation Events (Webhook)
Send every new loan and return to an external system. Event callbacks receive only the context array, and their return value is ignored.

**File:** `content/plugins/my_plugin/plugin-bootstrap.php`
```php
<?php
function my_plugin_notify(string $event, array $ctx): void
{
    $ch = curl_init('https://example.org/abcd-webhook');
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode(['event' => $event, 'data' => $ctx]),
        CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 3, // keep the circulation desk fast
    ]);
    curl_exec($ch);
    curl_close($ch);
}

abcd_add_hook('circulation_loan_created', function (array $ctx): void {
    my_plugin_notify('loan_created', $ctx);
});

abcd_add_hook('circulation_item_returned', function (array $ctx): void {
    if ($ctx['overdue_days'] > 0) {
        my_plugin_notify('late_return', $ctx);
    }
});
```

> Events run synchronously inside the circulation request. Keep callbacks short (low timeouts, or write to a queue/file and process it later) so the loan desk is not slowed down.

### Example 5: Delivering Notices by SMS (`circulation_mail_send`)
Take over the delivery of a notice when the borrower has a phone number; otherwise, let ABCD send the e-mail as usual.

```php
<?php
abcd_add_hook('circulation_mail_send', function (array $mail): array {
    $phone = my_plugin_find_phone($mail['to']); // your own lookup

    if ($phone !== null) {
        $mail['handled'] = true;                  // ABCD will not send the e-mail
        $mail['sent']    = my_plugin_send_sms($phone, strip_tags($mail['body']));
        return $mail;
    }

    // Just adjust the e-mail and let ABCD send it
    $mail['subject'] = '[Library] ' . $mail['subject'];
    return $mail;
});
```

### Example 6: Adding a Widget to the Borrower Panel
UI hooks receive the HTML built so far and, when available, a context array.

```php
<?php
abcd_add_hook('circulation_user_panel', function (string $html, array $ctx = []): string {
    if (($ctx['fines'] ?? 0) > 0) {
        $url = '/content/plugins/my_plugin/?action=pay&user=' . urlencode($ctx['user_code']);
        $html .= '<a class="bt bt-green" href="' . htmlspecialchars($url) . '">';
        $html .= '<i class="fas fa-credit-card"></i> Pay fines online</a>';
    }
    return $html;
});

abcd_add_hook('statistics_panel', function (string $html, array $ctx = []): string {
    return $html . '<div id="my-plugin-chart" data-base="' . htmlspecialchars($ctx['base'] ?? '') . '"></div>';
});
```

### Example 7: Rules and Notices of Reservations
Refuse reservations of a collection for one type of reader, and send an SMS when a copy is ready for pickup.

```php
<?php
abcd_add_hook('circulation_reserve_check', function (string $error, array $ctx = []): string {
    if ($error !== '') {
        return $error;                              // ABCD already refused it
    }
    if ($ctx['base'] === 'rarebooks' && $ctx['state']['type'] === 'ST') {
        return 'Rare books cannot be reserved by students.';
    }
    return '';
});

abcd_add_hook('circulation_reserve_assigned', function (array $ctx): void {
    // $ctx: mfn, base, cn, until (YYYYMMDD), operator
    my_plugin_queue_sms($ctx['mfn'], 'Your reservation is ready until ' . $ctx['until']);
});
```

### Example 8: A Loan System in Another Database
A plugin that lends equipment from its own relational database shows those loans in the reader's account in the OPAC, with a section of its own.

```php
<?php
abcd_add_hook('opac_user_status', function (array $status, string $user = ''): array {
    foreach (my_plugin_loans_of($user) as $loan) {          // your own query (PDO...)
        $status['loans'][] = [
            'startDate' => date('Ymd', strtotime($loan['lent_at'])),
            'endDate'   => date('Ymd', strtotime($loan['due_at'])),
            'copyId'    => $loan['asset_tag'],
            'recordId'  => '',                               // no ABCD renewal for these
            'titleobj'  => $loan['description'],
            'profile'   => ['objectCategory' => 'Equipment'],
        ];
    }
    return $status;
});

abcd_add_hook('opac_account_sections', function (string $html, string $user = ''): string {
    $count = count(my_plugin_loans_of($user));
    return $html . '<div class="card shadow-sm mb-4"><div class="card-body">'
        . 'Equipment on loan: ' . $count . '</div></div>';
});
```

> Data shown in the OPAC is HTML: escape every value that comes from your database with `htmlspecialchars()`.

### Example 9: Buttons and Autocomplete in the Data Entry Form
`dataentry_field_actions` puts a button beside a field. `dataentry_input_attributes` marks the inputs that the script of the plugin will use.

```php
<?php
abcd_add_hook('dataentry_field_actions', function (string $html, string $tag, string $base): string {
    if ($base === 'marc' && $tag === '90') {
        $html .= "<a class='bt-fdt' href='javascript:void(0)' onclick='myPluginCutter()'>Cutter</a>";
    }
    return $html;
});

abcd_add_hook('dataentry_input_attributes', function (array $attributes, string $tag, string $base, string $subfield): array {
    if ($base === 'marc' && $tag === '650' && $subfield === 'a') {
        $attributes['data-my-plugin'] = 'subjects';
        $attributes['autocomplete'] = 'off';
    }
    return $attributes;
});

abcd_add_hook('abcd_header_end', function (string $html): string {
    return $html . '<script src="/content/plugins/my-plugin/assets/js/fields.js"></script>';
});
```

```js
// One listener for the page: it also works in the rows added later
document.addEventListener('input', function (e) {
    const input = e.target.closest('[data-my-plugin="subjects"]');
    if (input) showSuggestions(input);
});

function useSuggestion(input, text) {
    input.value = text;
    input.dispatchEvent(new Event('change', { bubbles: true }));
}
```

* `$subfield` is `''` for the whole field, the code of the subfield, or `I1` and `I2` for the indicators defined with the type `IND`.
* An input with attributes of a plugin also receives `data-abcd-tag` and `data-abcd-subfield`.
* Only `data-*`, `aria-*`, `autocomplete`, `list`, `placeholder`, `spellcheck` and `inputmode` are accepted. Use only ASCII characters in the values: the page has the character set of the database.
* With `SUBFIELDS_INLINE=Y` the field `tag90` is hidden and is built from its subfields. Write in the input of the subfield and fire `change`, as in the example.
* The document receives the event `abcd:fields-changed` (`event.detail.tag`) when a row is added and when the window of the subfields is drawn again. Use it for elements that the plugin puts beside the inputs.

## 11. The Ecosystem and Official Repository

For your plugin to appear in the online store (Plugin Manager) installed in ABCDs around the world, it must be submitted to the Official Community Repository on GitHub. 

ABCD uses a hybrid and efficient architecture: physical packages (`.zip`) are hosted in independent repositories on GitHub (via Releases), and the global catalog is centrally managed by the `abcd-plugin-registry` repository.

### The Submission Flow
1. **Code Hosting:** Develop and host the source code of your plugin in your own repository on GitHub. Create a Release or a Tag (e.g., `v1.0.0`) and copy the URL of the `.zip` file automatically generated by GitHub.
2. **Fork the Central Repository:** Fork the `ABCD-DEVCOM/abcd-plugin-registry` repository.
3. **Creating the Remote Manifest:** Within the `registry/` folder of the central repository, create a JSON file with the exact name of your plugin's slug (e.g., `my_plugin.json`).
4. **Submission (Pull Request):** Open a Pull Request (PR) against the main branch of the official repository. After approval and merge by the community, a GitHub Action will compile the catalog and your plugin will automatically appear in all ABCD systems.

### The JSON Submission Model (`registry/your_plugin.json`)
This submission file differs from the local `plugin.json`. It is richer and has native multilingual support. ABCD automatically handles translating and adjusting the characters (UTF-8 / ISO-8859-1) to suit the final user interface.

* **Mandatory Structure:** The root key must be exactly the slug of your plugin.
* **Version Compatibility (`requires`):** Always specify the minimum ABCD core version required (e.g., `"requires": "4.1.0"`). The ABCD Plugin Manager compares this value against the local `version.php` to prevent users on older versions from installing incompatible plugins.
* The `name` and `description` attributes must be objects mapping the supported languages (minimum of English `en`).
* The `url` attribute generates the "More info" button, ideal for linking the documentation or the main repository of your project.

**Complete Submission Example (`registry/ric_cm.json`):**
```json
{
  "ric_cm": {
    "slug": "ric_cm",
    "version": "1.0.0",
    "requires": "4.1.0",
    "author": "ABCD Community",
    "download_url": "https://github.com/ABCD-DEVCOM/ric_cm/archive/refs/tags/v1.0.0.zip",
    "url": "https://github.com/ABCD-DEVCOM/ric_cm",
    "name": {
      "en": "Records in Contexts (RiC-CM)",
      "fr": "Records in Contexts (RiC-CM)",
      "pt": "Registros em Contextos (RiC-CM)",
      "es": "Registros en Contextos (RiC-CM)"
    },
    "description": {
      "en": "Archiving module based on the ICA RiC-CM standard. It includes the management of entities and controlled vocabularies.",
      "pt": "Módulo de arquivamento baseado na norma ICA RiC-CM. Ele inclui o gerenciamento de entidades e vocabulários controlados.",
      "fr": "Module d'archivage basé sur la norme ICA RiC-CM. Il inclut la gestion des entités et des vocabulaires contrôlés.",
      "es": "Módulo de archivo basado en la norma ICA RiC-CM. Incluye la gestión de entidades y vocabularios controlados."
    }
  }
}
```

## Summary Checklist for Publishing a Plugin
1. Place your files in `/htdocs/content/plugins/your_slug/`.
2. Create the local manifest `plugin.json` (including the `"requires"` version attribute).
3. Register the visual hooks (menus/toolbars) in `plugin-bootstrap.php`.
4. Centralize the security routing in `index.php`.
5. Place your language files in `lang/{language}/file.tab` and load them via `LanguageManager`.
6. Host the code and generate the `.zip` release on GitHub.
7. Submit the multilingual manifest (with `"requires"`) via Pull Request to the `registry/` folder of the `abcd-plugin-registry`.