---
title: Email Configuration (SMTP)
sidebar_label: Email Settings
sidebar_position: 7
---
import Video from '@site/src/components/Video';

# Email Configuration (SMTP)

The OPAC sends e-mails when a visitor sends the selected records to an address. The settings of this page are saved in `opac_conf/correo.ini`.

The notices of the circulation module of Central (loans, reservations) use their own settings, in `bases/correo.ini`.

**Access:** **OPAC Configuration** > **General** > **Email Configuration** (`adm_email.php`)

<Video src="https://www.youtube.com/embed/h9yxflujifQ" />

![E-mail settings](../../../../media/abcd-modules/opac-abcd/opac-admin/settings/email.png)

## 1. Configuration Parameters

| Field | Description | Example |
| :--- | :--- | :--- |
| **Sending e-mails via** | **PHPMailer (SMTP)** sends through an SMTP server (fill in the fields below). **PHP mail()** uses the mail settings of the server (`php.ini`) and only needs the sender. | PHPMailer |
| **SMTP server** | Hostname of your SMTP provider. | `smtp.gmail.com` |
| **Encryption** | **SSL/TLS** (port 465, Gmail and most providers), **STARTTLS** (port 587) or **None** (port 25, only for servers of the local network). | SSL/TLS |
| **TCP port** | Network port of the server. | `465` |
| **SMTP username** | Account used to log in. Leave it empty when the server does not ask for a login. | `library@university.edu` |
| **SMTP password** | Password of the account. It is never shown again: the field says *saved* and, left empty, keeps the saved password. Check **Remove the saved password** to delete it. | |
| **Mail from** | Address that appears as the sender. | `no-reply@library.org` |
| **From name** | Name of the sender. | `Central Library` |
| **Subject** | Default subject of the e-mails. | `Library catalogue` |
| **Test e-mail** | Only for tests: while this field is filled, **every** e-mail of the OPAC goes to this address instead of the visitor. | `admin@library.org` |

**Save** writes the file and keeps the form open.

:::warning Test mode
While **Test e-mail** is filled, a warning at the top of the page reminds you that visitors do not receive their e-mails. Empty the field when the tests are over.
:::

:::warning Gmail Users
If you are using Gmail, you cannot use your regular login password. You must enable **2-Step Verification** and generate an **App Password**. Use that App Password in the "Password" field.
:::

## 2. Testing the Configuration

The **Send a test e-mail** box, below the form, sends a message with the **saved** settings (save the changes first):

1. Type an address in the box.
2. Click **Send test**.
3. The page says whether the e-mail was accepted by the server. When it fails, the dialogue with the SMTP server is shown, with the login data hidden, so you can see the reason (wrong port, wrong encryption, login refused...).

## 3. Technical Details (`correo.ini`)

The file is located at `bases/opac_conf/correo.ini`:

```ini
HOST=smtp.office365.com
PORT=587
SECURE=tls
USERNAME=librarian@university.edu
PASSWORD=SecretPassword123
FROM=librarian@university.edu
FROMNAME=University Library
SUBJECT=OPAC Notice
PHPMAILER=phpmailer
```

| Key | Values |
| :--- | :--- |
| `SECURE` | `ssl`, `tls` (STARTTLS) or `none`. Default `ssl`. |
| `PHPMAILER` | `phpmailer` to send by SMTP; any other value uses PHP `mail()`. |
| `TEST` | Address that receives every e-mail while it is set. |

:::note
The password is kept in plain text in `correo.ini`. Keep the `bases` folder outside the web server's public folder, or protect it, as recommended for every installation.
:::
