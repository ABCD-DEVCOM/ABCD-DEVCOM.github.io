---
title: Access Control & Contexts
sidebar_label: Access Control
sidebar_position: 6
---

# Multi-Context System Documentation

The **Multi-Context System** allows a single ABCD OPAC installation to serve multiple libraries, institutions, or database collections independently. By using a simple URL parameter (`?ctx=...`), the system switches the physical directory where it looks for databases (`bases`), effectively creating separate environments.

### 1\. How it Works

Instead of having a hardcoded path to the databases (e.g., `/var/www/bases/`), the system uses a **Mapping Logic**:

1.  **The User Request:** The user accesses a URL like `http://myserver/opac/?ctx=law`.
2.  **The Lookup:** The system checks a "map" that links the alias `law` to a specific physical folder on the server (e.g., `C:/abcd/bases-law/`).
3.  **The Switch:** If the context is valid, the system sets the internal `$db_path` variable to that specific folder. All subsequent operations (searching, displaying records, loading configuration files) will happen inside that folder.
4.  **Session Persistence:** The system remembers the current context in the user's session. This ensures that if the user clicks a link that accidentally omits the `?ctx=` parameter, they remain in the correct library. This does not change the databases folder of Central, even in the same browser.

### 2\. How to Enable It

To enable this feature, create the file `content/opac/config_opac_local.php` in `htdocs`. An update of ABCD does not replace this file.

```php
<?php
$opac_multi_context = true;
$opac_strict_mode   = false;
$opac_context_map   = array(
    'demo' => 'C:/xampp/htdocs/ABCD2/www/bases-examples_Windows/',
);
```

The same variables are also in `central/config_opac.php`, but that file is replaced by each update. If your contexts are written there, the Update Manager copies them to `config_opac_local.php`. If you update by hand, copy them yourself. The next steps explain each variable.

**Step 1: Activate the Feature**
Set `$opac_multi_context` to `true`.

```php
$opac_multi_context = true;
```

**Step 2: Configure Strict Mode (Optional but Recommended)**
Strict mode prevents users from accessing the OPAC without specifying a context (which would otherwise load the default/root databases).

```php
$opac_strict_mode = true; // Blocks access if ?ctx= or ?base= is missing
```

With strict mode on, the OPAC also hides the "Search all collections" link shown beside the selected database, for institutions that require each database to be consulted separately.

**Step 3: Define the Context Map**
This is the most important step. You define an array where the **key** is the URL alias and the **value** is the full physical path to the `bases` folder for that client.

```php
$opac_context_map = array(
    // 'URL_ALIAS'  =>  'PHYSICAL_PATH_ON_SERVER'
    'demo'          =>  'C:/xampp/htdocs/ABCD2/www/bases-examples_Windows/',
    'medicine'      =>  'C:/xampp/htdocs/ABCD2/www/bases-medicina/',
    'law_library'   =>  '/var/www/abcd/bases-law/',
);
```

### 3\. What Each Library Has

  * **Settings, formats and databases:** They are in its own folder. Two libraries may have a database with the same name.
  * **Logo, icon and images of the highlights:** Images uploaded in the OPAC settings are saved in `opac_conf/uploads/` of the databases folder.
  * **Login of the reader:** It is valid only in the library where it was made.

The OPAC settings in Central are those of the databases folder chosen in the login of Central. The `?ctx=` parameter is not used there. To configure each library, add its folder to `dbpath.dat` and choose it in the login.

A plugin can choose the folder in another way, for example by the database in the address. See the hook `opac_resolve_context` in the [plugin manual](../../../../abcd-advanced/plugins/plugins.md#opac-hooks-opac).

-----

# ⚙️ Important Points of `config_opac.php`

The `config_opac.php` file is the brain of the OPAC. It is structured into logical blocks to separate user configuration from system logic.

### Block 1: Initialization

This section handles PHP settings and loads the core ABCD configurations.

  * **Errors:** Since v4.2.0 `display_errors` of `php.ini` decides if PHP warnings are shown on the page. Turn it off on a public server and read them in the log.
  * **Session Start:** It ensures a PHP session is active to store the user's current context and language.
  * **Central Config:** It includes `central/config.php` to get system-wide defaults.

### Block 2: User Configuration

Default values. Your own values go in `content/opac/config_opac_local.php`, which is read at the end of this block.

  * **Multi-Context Switches:** As explained above (`$opac_multi_context`, `$opac_strict_mode`).
  * **Context Map:** The list of available libraries (`$opac_context_map`).

### Block 3: Context Resolution Logic

This section contains the logic that determines which database path (`$db_path`) to use. **You generally do not need to edit this.**

  * **URL Detection:** Checks if `$_REQUEST['ctx']` exists and matches an entry in the map.
  * **Session Fallback:** If the URL has no context, it checks `$_SESSION` to see if the user was already browsing a specific library.
  * **Security Check:** If `Strict Mode` is on and no context is found, it kills the process with an "Access Denied" message (unless running in the Administrative module).
  * **Sanitization:** Ensures paths end with a correct directory separator (`/`).

### Block 4: Mode Logic (Integrated vs. Single Base)

Controls the search behavior:

  * **Integrated Mode:** Searches across all databases defined in `bases.dat`. Active by default on the home page.
  * **Single Base Mode:** If the URL contains `&base=marc`, this logic automatically disables Integrated Mode so the search is restricted to that specific database.

### Block 5: Language Detection

A robust logic to determine the interface language, prioritized as follows:

1.  **URL Request:** If the user clicks a flag (`?lang=pt`), that choice takes precedence and is saved.
2.  **Session or cookie (Visitor):** Remembers the visitor's choice during navigation.
3.  **Browser:** The first language asked by the browser that is installed (`opac_conf/<lang>/lang.tab`).
4.  **Session (Central):** The language of Central, when the browser asks for none.
5.  **Default:** The line `lang=` of `opac_conf/opac.def` (for example `lang=pt`). Without it, or when that language is not installed, English is used, and then the first installed language.

### Block 6: Visual and Functional Settings

Loads specific visual settings for the active base.

  * **`opac.def`:** Reads the specific configuration file for the current language/base (colors, texts).
  * **`$restricted_opac`:** Defines if the OPAC requires login (`Y` or `N`).
  * **Global Styles:** Checks for `global_style.def` to apply custom CSS overrides per context.