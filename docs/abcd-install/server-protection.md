---
sidebar_position: 10
sidebar_label: 'Protecting the Server'
title: Protecting the Server Against Bots
sidebar_custom_props:
  myEmoji: 🛡️
---

# 🛡️ Protecting the Server Against Bots

Public catalogues are visited every day by automated programs: search engines, AI crawlers, SEO tools and scrapers that try to copy whole databases. Most are harmless in small numbers. In large numbers, or when they are badly written, they can use up the web server and leave the catalogue slow or out of service for readers and staff.

ABCD has its own protection inside the OPAC (crawler barrier, limits per address, pages at the same time, self-cleaning cache), described in [Robots, Crawlers and Indexing](../abcd-modules/opac-abcd/opac-admin/1-global/robots.md). That protection runs in PHP. This page covers what must be done **around** ABCD: the web server, PHP, the network and the operating system. Both are needed:

| Problem | Where it is solved |
| :--- | :--- |
| Known AI and SEO crawlers, invented browsers, headless browsers | ABCD (crawler barrier) |
| One address or network asking for too many pages | ABCD (limits) and, optionally, the web server or a proxy |
| Too many pages being built at the same time | ABCD (slots) |
| Thousands of slow or idle connections that hold the web server | **Web server** (MPM, timeouts) |
| Large distributed attacks | **Proxy or CDN** (Cloudflare, WAF) |
| Disk full of logs or cache | **Operating system** (log rotation) and ABCD (cache limit) |

:::info
The examples use Ubuntu/Debian with Apache, the platform of the [Linux Installation Guide](linux-installation.md). The ideas are the same on other distributions and on Windows; the names of files and commands change.
:::

---

## 1. Recognising the problem

Typical signs of a crawler problem:

* The OPAC becomes slow or stops answering, often at night or on weekends, while the server shows little CPU use.
* Restarting or reloading Apache fixes it "magically" for a few minutes.
* Central is slow too, even for simple pages, because it shares the same web server.
* The access log grows very fast (gigabytes per day).

### 1.1 Is the web server out of workers?

Enable the status page of Apache, **only for the server itself**:

```bash
sudo a2enmod status
```

In `/etc/apache2/mods-enabled/status.conf`, keep the access restricted:

```apache
<Location /server-status>
    SetHandler server-status
    Require local
</Location>
ExtendedStatus On
```

Then, on the server:

```bash
sudo systemctl reload apache2
curl -s http://127.0.0.1/server-status?auto | grep -E "BusyWorkers|IdleWorkers|ConnsTotal"
```

If `BusyWorkers` equals the maximum and `IdleWorkers` is `0`, every new visitor waits in a queue. Compare with the configured maximum:

```bash
apache2ctl -V | grep -i mpm
grep -ri "MaxRequestWorkers" /etc/apache2/
```

:::caution Settings defined twice
`MaxRequestWorkers` (and other MPM settings) can appear in more than one file. The last one read wins, so changing one file may have no effect. The `grep` above shows every place where it is set.
:::

### 1.2 What kind of connections are open?

```bash
# Summary of connections
ss -s
# Established connections on HTTPS
ss -tan state established '( sport = :443 )' | wc -l
# Connections the client closed but the server still holds
ss -tan state close-wait | wc -l
```

Hundreds of `CLOSE-WAIT` or established connections with almost no CPU use mean that the workers are **waiting for clients**, not working. PHP never sees these requests: only the web server settings (section 2) solve it.

### 1.3 Who is asking?

Find the access log of the OPAC site (the `CustomLog` line of the virtual host, for example `/var/log/apache2/access_abcd_9090.log`). With the standard `combined` format:

```bash
LOG=/var/log/apache2/access_abcd_9090.log

# Addresses with most requests
awk '{print $1}' $LOG | sort | uniq -c | sort -rn | head -20

# Most frequent browsers (User-Agent)
awk -F'"' '{print $6}' $LOG | sort | uniq -c | sort -rn | head -20

# Requests per minute in the last lines
tail -n 20000 $LOG | awk '{print substr($4, 2, 17)}' | uniq -c | tail -20

# Who walks the records one by one
grep "get_record_details" $LOG | awk '{print $1}' | sort | uniq -c | sort -rn | head -20
```

A scraper usually shows up as many requests to `get_record_details.php` or `index.php` with sequential record numbers, often from many addresses with the same User-Agent.

ABCD keeps its own log of blocked requests, one file per day, in `bases/opac_conf/logs/bots_YYYY-MM-DD.log`, and a summary in **OPAC Configuration** > **General** > **Robots and indexing**.

---

## 2. Apache

### 2.1 Choose the right MPM: event with PHP-FPM

Apache handles connections with an MPM (Multi-Processing Module). The default installation with `libapache2-mod-php` uses **prefork**: one process per connection. Each process holds the whole PHP interpreter in memory, even while it only waits for a slow client to send its request. A few dozen slow connections are enough to fill all the processes.

With **event** + **PHP-FPM**, Apache uses light threads for the connections, waiting connections cost almost nothing, and PHP runs in a separate pool of processes only while a page is being built. This is the recommended setup for any public ABCD.

| | prefork + mod_php | event + PHP-FPM |
| :--- | :--- | :--- |
| Memory per connection | Large (whole PHP in each process) | Small (a thread) |
| Idle or slow connections | Each one holds a PHP process | Handled by the event loop |
| Number of simultaneous connections | Tens | Hundreds or thousands |
| PHP settings | `/etc/php/<version>/apache2/php.ini` | `/etc/php/<version>/fpm/php.ini` |

**Switching on Ubuntu/Debian** (test it first outside working hours, and keep a terminal open on the server):

```bash
# PHP version in use, for example 8.3
PHPV=$(php -r 'echo PHP_MAJOR_VERSION.".".PHP_MINOR_VERSION;')
echo $PHPV

# Install PHP-FPM with the same extensions used by ABCD
sudo apt install php$PHPV-fpm php$PHPV-mbstring php$PHPV-gd php$PHPV-curl php$PHPV-xml php$PHPV-zip
```

```bash
# Turn off mod_php and prefork, turn on event and FPM
sudo a2dismod php$PHPV mpm_prefork
sudo a2enmod mpm_event proxy_fcgi setenvif cgid
sudo a2enconf php$PHPV-fpm
```

```bash
# Check the configuration, then restart
sudo apache2ctl configtest
sudo systemctl restart php$PHPV-fpm apache2
```

* `cgid` replaces `cgi` under event; ABCD needs it for the `cgi-bin` folder (WXIS).
* PHP-FPM reads its own `php.ini`. Copy the values you had changed in `/etc/php/<version>/apache2/php.ini` (for example `upload_max_filesize`, `post_max_size`, `memory_limit`) to `/etc/php/<version>/fpm/php.ini`.
* Check the OPAC, a search, a record and a Central login after the switch.

**To go back**, if anything fails:

```bash
sudo a2disconf php$PHPV-fpm
sudo a2dismod mpm_event proxy_fcgi
sudo a2enmod mpm_prefork php$PHPV cgi
sudo systemctl restart apache2
```

:::tip Packages that do not install
If `apt` cannot find the packages or hangs, the server may not have been updated for a long time. Run `sudo apt update` first and let pending automatic updates finish (`ps aux | grep -E "apt|unattended"`).
:::

### 2.2 Size of the PHP-FPM pool

The pool is set in `/etc/php/<version>/fpm/pool.d/www.conf`. A simple starting point:

```ini
pm = dynamic
; Memory for PHP / memory per PHP process (about 40-60 MB with ABCD)
; Example: 2 GB free for PHP / 50 MB = 40
pm.max_children = 40
pm.start_servers = 8
pm.min_spare_servers = 4
pm.max_spare_servers = 12
; Recycle processes from time to time
pm.max_requests = 500
; A page that takes longer than this is stopped
request_terminate_timeout = 120s
```

Check the real memory per process with `ps -o rss,cmd -C php-fpm$PHPV` (the value is in KB). Keep `pm.max_children` above the number of **slots** of the OPAC (4 per processor by default), so that the limit of ABCD is reached before the pool is full.

### 2.3 Timeouts

Ubuntu ships Apache with `Timeout 300`: a client can hold a worker for five minutes without sending anything. Shorter values free the workers quickly. In `/etc/apache2/apache2.conf`:

```apache
Timeout 60
KeepAlive On
KeepAliveTimeout 3
MaxKeepAliveRequests 100
```

`mod_reqtimeout` (on by default in Ubuntu) closes connections that send their request too slowly, which is the classic way to hold workers. Check `/etc/apache2/mods-enabled/reqtimeout.conf`:

```apache
<IfModule reqtimeout_module>
    RequestReadTimeout header=20-40,MinRate=500 body=20,MinRate=500
</IfModule>
```

If the module is off: `sudo a2enmod reqtimeout`.

:::note Long reports
Some Central tasks (large exports, full inversion of a big database) take longer than a minute. They run in WXIS/mx, not in the client connection, but if one of them is cut by `Timeout`, raise it for Central only, in a separate virtual host, instead of for the whole server.
:::

### 2.4 Number of workers

For **event**, in `/etc/apache2/mods-enabled/mpm_event.conf`:

```apache
<IfModule mpm_event_module>
    StartServers             2
    ServerLimit              16
    ThreadsPerChild          25
    MaxRequestWorkers        400
    MaxConnectionsPerChild   0
</IfModule>
```

`MaxRequestWorkers` must not exceed `ServerLimit × ThreadsPerChild`.

If you must stay on **prefork**, size it by memory (`free memory / memory per Apache process`), and recycle processes:

```apache
<IfModule mpm_prefork_module>
    StartServers             5
    MinSpareServers          5
    MaxSpareServers          10
    MaxRequestWorkers        50
    MaxConnectionsPerChild   500
</IfModule>
```

### 2.5 Blocking crawlers in Apache (optional)

ABCD already blocks the known crawlers, in PHP. Blocking them also in Apache saves even the start of PHP, which helps on small servers or when images and PDFs (`/docs/`) are being downloaded in bulk. Inside the `<VirtualHost>` of the OPAC:

```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{HTTP_USER_AGENT} (GPTBot|ClaudeBot|CCBot|Bytespider|meta-externalagent|Amazonbot|PerplexityBot|AhrefsBot|SemrushBot|MJ12bot|DotBot|PetalBot|DataForSeoBot) [NC]
    RewriteRule .* - [F,L]
</IfModule>
```

To block a scraper that uses a fixed, unusual User-Agent seen in the log, add its exact text to the list. Never block generic texts such as `Chrome` or `Mozilla`.

### 2.6 Limiting Central

Central is used by staff, not by the public. When possible, make it reachable only from the institution network or a VPN. ABCD's OPAC does not load any page of Central in the browser, so the public site keeps working:

```apache
<Location /central>
    Require ip 10.0.0.0/8 172.16.0.0/12 192.168.0.0/16
    # Add the public address of the institution if staff work from outside
    # Require ip 203.0.113.10
</Location>
```

An even safer option is to publish only the `opac/` folder on the public domain and serve Central on another port or name restricted to the internal network. In that case set the **Public address of the OPAC** to the root of the domain, as explained in [Where robots.txt is written](../abcd-modules/opac-abcd/opac-admin/1-global/robots.md#25-where-robotstxt-is-written).

Also check that directory listing is off for the public folders (`Options -Indexes`).

---

## 3. Nginx

When Nginx serves ABCD, or works as a reverse proxy in front of Apache, it can limit requests and connections per address before they reach PHP:

```nginx
# In the http { } block
limit_req_zone  $binary_remote_addr zone=opac_req:10m rate=2r/s;
limit_conn_zone $binary_remote_addr zone=opac_conn:10m;

map $http_user_agent $blocked_agent {
    default 0;
    ~*(GPTBot|ClaudeBot|CCBot|Bytespider|AhrefsBot|SemrushBot|MJ12bot) 1;
}
```

```nginx
# In the server { } block of the OPAC
client_header_timeout 15s;
client_body_timeout   15s;
keepalive_timeout     5s;
send_timeout          30s;

if ($blocked_agent) { return 403; }

location ~ \.php$ {
    limit_req  zone=opac_req burst=30 nodelay;
    limit_conn opac_conn 10;
    limit_req_status 429;
    # ... fastcgi_pass or proxy_pass to Apache ...
}
```

`rate=2r/s` with `burst=30` lets a person browse normally (pages come in short bursts) and stops programs that ask for pages continuously. Only PHP requests are limited; images and styles are not.

When Nginx is a proxy in front of Apache, Apache and ABCD see the address of Nginx. See section 5 to pass the real address.

---

## 4. Windows (XAMPP and IIS)

**XAMPP (Apache on Windows)** uses the `mpm_winnt` MPM, which already works with threads. Check:

* `C:\xampp\apache\conf\extra\httpd-default.conf`: `Timeout 60`, `KeepAlive On`, `KeepAliveTimeout 3`.
* `C:\xampp\apache\conf\extra\httpd-mpm.conf`, section `mpm_winnt_module`: `ThreadsPerChild 150` (raise it on servers with enough memory) and `MaxConnectionsPerChild 0`.
* `C:\xampp\apache\conf\httpd.conf`: the line `LoadModule reqtimeout_module modules/mod_reqtimeout.so` must not be commented, and the `RequestReadTimeout` line of section 2.3 can be added.
* The `mod_rewrite` block of section 2.5 works the same way.

Restart Apache from the XAMPP Control Panel after each change.

**IIS** has the **Dynamic IP Restrictions** feature (Server Manager > Web Server > Security > IP and Domain Restrictions), which denies addresses with too many requests or too many concurrent requests, and **Request Filtering** > **Rules** to deny User-Agents.

---

## 5. Reverse proxies, load balancers and Cloudflare

A proxy in front of the server (Cloudflare, a cloud load balancer, Nginx) can stop much of the unwanted traffic before it reaches the server. Cloudflare, even in the free plan, offers:

* **Block AI bots** and **Bot Fight Mode** (Security > Bots);
* rate limiting rules (Security > WAF);
* caching of images and styles, which lightens the server.

Other options are a cloud WAF (AWS WAF, Azure Front Door and similar) or a proof-of-work proxy such as [Anubis](https://github.com/TecharoHQ/anubis), which makes each new visitor's browser solve a small challenge and stops mass scrapers. Test these with the OPAC and its search engines before turning them on for good.

### 5.1 Passing the real address of the visitor

Behind a proxy, every request seems to come from the proxy. That breaks the limits per address of ABCD and makes the logs useless. There are two ways to fix it; use **one**:

**a) In Apache, with mod_remoteip** (recommended: logs, ABCD and any other application see the real address):

```bash
sudo a2enmod remoteip
```

```apache
# Cloudflare: real address in CF-Connecting-IP
RemoteIPHeader CF-Connecting-IP
# Ranges of Cloudflare, from https://www.cloudflare.com/ips/ (keep this list up to date)
RemoteIPTrustedProxy 173.245.48.0/20
RemoteIPTrustedProxy 103.21.244.0/22
# ... the other ranges of the list ...

# Other proxies: X-Forwarded-For, trusting only the proxy address
# RemoteIPHeader X-Forwarded-For
# RemoteIPInternalProxy 10.0.0.5
```

To log the real address, replace `%h` with `%a` in the `LogFormat` of the `combined` format. With mod_remoteip in place, leave **Trusted proxies** empty in ABCD.

**b) In ABCD only:** list the addresses of the proxy in **Trusted proxies** of **Robots and indexing**. ABCD then reads `X-Forwarded-For` only when the request comes from those addresses.

:::danger Do not trust X-Forwarded-For from anybody
Any client can send an `X-Forwarded-For` header with any address. Trust it only from the addresses of your own proxy, never from everybody, or a scraper can pretend to be a different visitor on each request and escape every limit.
:::

When all public traffic goes through Cloudflare, you can also allow connections to ports 80/443 only from the Cloudflare ranges in the firewall of the server, so nobody can reach the server directly.

---

## 6. fail2ban: banning persistent abusers

[fail2ban](https://github.com/fail2ban/fail2ban) reads logs and blocks, in the firewall, the addresses that repeat a pattern. It complements ABCD: ABCD answers `403`/`429` in a few bytes, fail2ban stops the address from connecting at all for a while.

```bash
sudo apt install fail2ban
```

Filter `/etc/fail2ban/filter.d/abcd-opac.conf`, which counts the refusals of ABCD in the access log of Apache:

```ini
[Definition]
failregex = ^<HOST> \S+ \S+ \[[^\]]+\] "(GET|POST|HEAD) [^"]*" (403|429) \d+
ignoreregex =
```

Jail `/etc/fail2ban/jail.d/abcd-opac.local`:

```ini
[abcd-opac]
enabled  = true
port     = http,https
filter   = abcd-opac
logpath  = /var/log/apache2/access_abcd_*.log
# 30 refusals in 2 minutes: banned for 1 hour
maxretry = 30
findtime = 120
bantime  = 3600
# Never ban the institution network
ignoreip = 127.0.0.1/8 ::1 192.168.0.0/16
```

```bash
sudo systemctl restart fail2ban
sudo fail2ban-client status abcd-opac
```

Behind Cloudflare, banning in the server firewall has no effect (the connections come from Cloudflare): use the rate limiting rules of Cloudflare instead, or configure mod_remoteip and a fail2ban action that calls the Cloudflare API.

---

## 7. PHP settings

In the `php.ini` in use (`fpm/php.ini` with PHP-FPM, `apache2/php.ini` with mod_php):

```ini
; A page of the OPAC normally takes less than a few seconds
max_execution_time = 60
; Calls to other servers (version check, external sources) do not hang for minutes
default_socket_timeout = 10
; Optional: shared counters for the limits of ABCD
; sudo apt install php8.3-apcu
apc.enabled = 1
```

With the APCu extension installed, the limits per address of ABCD use shared memory instead of small files in the temporary folder.

---

## 8. Disk, logs and cache

A full disk stops everything, and crawlers produce huge logs.

* **Rotate the logs of every virtual host.** Ubuntu rotates `/var/log/apache2/*.log` by default (`/etc/logrotate.d/apache2`). Logs written elsewhere (for example `/var/www/ABCD/logs/`) need their own rule:

```text
/var/www/ABCD/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
    sharedscripts
    postrotate
        systemctl reload apache2 > /dev/null 2>&1 || true
    endscript
}
```

* **Cache of the OPAC:** `opac/cache/` must be writable by the web server (`www-data`), otherwise every record goes to the databases again. Its size is limited by **Maximum size of the cache** (default 256 MB). See [Fixing File Permissions](fixing-permissions-linux.md).
* **Old copies of databases** inside `bases/` are also read by backups and take space: move them out of the server.
* Watch the disk with `df -h` and the largest folders with `sudo du -xh / --max-depth=2 | sort -rh | head -20`.

### Cloud servers with burstable CPU

Small cloud instances (for example the "burstable" families of AWS, Azure and Google Cloud) run at full speed only while they have CPU credits. A night of crawler traffic can spend them, and the server stays slow the next day even after the traffic stops. Check the credit balance in the console of the provider, and choose an instance with fixed CPU for busy catalogues.

---

## 9. Checklist

**Before an incident (once):**

1. Apache with **event + PHP-FPM**, `Timeout 60`, `KeepAliveTimeout 3`, `mod_reqtimeout` on.
2. Status page restricted to the server (`Require local`).
3. OPAC updated, with the **crawler barrier** and the **limits** on, and the network of the institution in **No limit per minute**.
4. `robots.txt` at the root of the domain, checked in the browser.
5. Central reachable only from the institution network or VPN.
6. Log rotation for every log; `opac/cache` writable.
7. Real address of visitors passed by the proxy, if there is one.
8. Optionally: Cloudflare or another proxy, fail2ban.

**During an incident:**

1. Check workers and connections (`server-status`, `ss`, section 1).
2. Look at **Blocked today** in **Robots and indexing** and at the access log (section 1.3): which User-Agents, which addresses, which pages.
3. Known name: it should already be blocked; check that the barrier is on. Unknown fixed name: add it to **Also block**.
4. Normal browser name from many addresses: lower **Per IP address** and **Per network** for a while, and consider a proxy with bot protection.
5. Reload Apache (`sudo systemctl reload apache2`) to free the stuck workers, after collecting the information above.
6. Afterwards, review sections 2 to 8 to prevent it from happening again.
