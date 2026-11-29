---
title: Database Parameter Files (.par)
description: Where ABCD looks for the <base>.par and <BASE>.def files, the two folder layouts selected by $actparfolder and the abcd_par_path() helpers for developers.
---

Every ABCD database has a **parameter file** named `<base>.par` (for example `users.par`). It is a plain text file that tells CISIS/WXIS where the physical files of the database are located:

```ini
users.*=%path_database%users/data/users.*
prologoact.pft=%path_database%www/prologoact.pft
isisac.tab=%path_database%users/data/isisac.tab
```

`%path_database%` is replaced at run time by the bases folder (`$db_path`), so the file itself does not contain absolute paths. Databases that are searchable in iAH also have an iAH definition file `<BASE>.def` (for example `BIBLO.def`), which lives in the same folder as the `.par`.

## Two folder layouts

Historically all parameter files were kept together in `bases/par/`. Copying a database to another installation therefore meant copying its folder **and** collecting its `.par` (and `.def`) from `bases/par/`.

Since the *par folder migration* (pull requests #795 to #799), a database can also keep these files **inside its own folder**. The layout is selected with `$actparfolder` in `config.php`:

| `$actparfolder` | Files are looked up in | New databases are created in |
|---|---|---|
| `"par/"` (default) | `bases/par/`, then `bases/<base>/` | `bases/par/` |
| `""` | `bases/<base>/`, then `bases/par/` | `bases/<base>/` |

Any value other than `"par/"` selects the second layout.

In **both** layouts ABCD finds a parameter file in either location. This means that:

* existing installations keep working without changes;
* a database copied with only its own folder (`bases/<base>/` containing `<base>.par`) works in either layout;
* an installation can switch to the second layout and move its databases one at a time.

:::caution Duplicated files
If the same `<base>.par` exists in both `bases/par/` and `bases/<base>/`, only one of them is used: the one in `bases/par/` with `"par/"`, the one in the database folder with `""`. Keep both copies identical, or delete the one that is not used, to avoid surprises when switching layouts. Some databases in `bases-examples_*` ship with both copies.
:::

The other contents of `bases/par/` are **not** database parameter files and always stay there:

* `par/profiles/` – user profiles;
* `par/syspar.par` – installation-wide settings.

## Moving a database to its own folder

1. Set `$actparfolder = "";` in `www/htdocs/central/config.php` (optional: with `"par/"` the database is still found in its own folder when it is not in `bases/par/`).
2. Move `bases/par/<base>.par` to `bases/<base>/<base>.par`.
3. If it exists, move `bases/par/<BASE>.def` to `bases/<base>/<BASE>.def`.
4. Open the database in Central and run a search to confirm.

Creating, copying and deleting databases in **Database administration** already follow the configured layout.

## For developers: `abcd_par_path()`

Never build a parameter file path by hand (`$db_path . "par/" . $base . ".par"` or `$db_path . $actparfolder . ...`). Use the helpers in `www/htdocs/central/common/inc_par_path.php`. The file is loaded by `config_extended.php` (Central) and `config_opac.php` (OPAC), so the functions are available in every script that loads the configuration.

| Function | Returns |
|---|---|
| `abcd_par_path($base, $db_path = null)` | Full path of the existing `.par` (or the path where it would be created). Accepts `"users"` or `"users.par"`. |
| `abcd_par_new_path($base, $db_path = null)` | Path where a **new** `.par` must be written, according to the layout. |
| `abcd_def_path($base, $db_path = null)` | Full path of the existing `<BASE>.def`. |
| `abcd_def_new_path($base, $db_path = null)` | Path where a **new** `<BASE>.def` must be written. |
| `abcd_par_own_folder_mode()` | `true` when `$actparfolder` selects the per-database layout. |

`$db_path` defaults to the global `$db_path`; pass it explicitly when a script uses another bases folder (for example an OPAC context).

Typical WXIS query:

```php
$query = "&base=trans&cipar=" . abcd_par_path("trans") . "&Expresion=" . $Expresion;
include("../common/wxis_llamar.php");
```

Reading a parameter file:

```php
$parfile = abcd_par_path($arrHttp["base"]);
if (file_exists($parfile)) {
    $def_cipar = parse_ini_file($parfile);
}
```

A script that does not load `config.php` must include the helper itself:

```php
include_once realpath(__DIR__ . '/../central/common/inc_par_path.php');
```
