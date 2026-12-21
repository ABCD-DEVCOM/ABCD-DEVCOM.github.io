---
title: Email Configuration
sidebar_label: Email Settings
sidebar_position: 6
---

# Email Configuration

Central sends e-mails for the circulation module:

* the notice to the reader when a reservation is ready for pickup;
* the notices of the circulation reports (overdue loans and others).

The settings are kept in **`bases/correo.ini`**. The OPAC has its own settings, in `bases/opac_conf/correo.ini` (see [OPAC Email Configuration](../abcd-modules/opac-abcd/opac-admin/1-global/email-config.md)).

## Configuring via the interface

**Access:** **Administration** > **ABCD Configuration** > **Configure e-mail** (operators with the `CENTRAL_ALL` permission)

![E-mail settings](../media/abcd-modules/circulation/email-settings.png)

| Key | Description |
| :--- | :--- |
| **HOST** | SMTP server, for example `smtp.gmail.com`, `smtp.office365.com`, `mail.yourdomain.com`. |
| **PORT** | `465` for SSL/TLS, `587` for STARTTLS. |
| **SECURE** | **SSL/TLS** (port 465, Gmail and most providers), **STARTTLS** (port 587) or **None** (only for servers of the local network). |
| **USERNAME** | Account used to log in. Leave it empty when the server does not ask for a login. |
| **PASSWORD** | Password of the account. It is never shown again: left empty, the saved password is kept. |
| **FROM** / **FROMNAME** | Address and name of the sender. |
| **SUBJECT** | Default subject, used when the message has none. |
| **TEST** | Only for tests: while filled, every e-mail goes to this address instead of the readers. |
| **CC** | Copy of every message to this address (for example the library's mailbox). |
| **PHPMAILER** | **SMTP (PHPMailer)** sends through the server above. **mail() (PHP)** uses the mail settings of the server (`php.ini`). |
| **RESERVE_NOTICE** | `Y` (default) e-mails the reader when a reservation is ready for pickup. `N` turns the notice off. |

Click **Update** to save.

:::tip Gmail and Office 365
These providers refuse the normal password of the account. Turn on the 2-step verification and create an **App Password**; use it in **PASSWORD**.
:::

## The file

```ini
HOST=smtp.office365.com
PORT=587
SECURE=tls
USERNAME=library@yourdomain.com
PASSWORD=...
FROM=library@yourdomain.com
FROMNAME=Central Library
SUBJECT=Library
TEST=
CC=
PHPMAILER=phpmailer
RESERVE_NOTICE=Y
```

The circulation [configuration dashboard](../abcd-modules/circulation/configuration/settings.md) shows whether the file is configured. The text of the reservation notice is a format of the `reserve` database; see [Reservations](../abcd-modules/circulation/reservations/configuration.md#4-notice-e-mail).
