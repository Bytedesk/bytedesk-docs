---
sidebar_label: Custom Server
sidebar_position: 86.1
---

<!-- markdownlint-disable MD060 MD033 -->

# Custom Server Configuration Guide

This guide is designed for **enterprise administrators, IT operations engineers, and end users**. It explains how to connect the Weiyu app to your privately deployed server, covering server application, QR code generation, and mobile scanning or manual setup — no source-code knowledge required.

> To also configure iOS APNs offline push, see [Custom Server & APNs Push Integration](./custom_server_apns_push.md) or [iOS APNs Offline Push](./apns_push.md).

---

## 1. Overview and Prerequisites

### 1.1 What is a Custom Server

Weiyu supports on-premises and private cloud deployments. With custom server settings, employees can connect their Weiyu mobile app directly to your corporate servers, ensuring that messaging and communication data stay strictly within company-controlled infrastructure.

### 1.2 Preparation Checklist

| Item | Responsible Role | Details |
| --- | --- | --- |
| Deployed Weiyu Server | IT Admin / Ops | A running Weiyu server instance accessible via public domain or internal IP (HTTPS/WSS enabled) |
| Admin Console Account | IT Admin | With organization management permission to apply for the custom server and generate the QR code |
| Weiyu Mobile App | End User | Installed on an iPhone or Android phone |

### 1.3 End-to-End Workflow

```text
[Step 1: Admin submits application]
       │
       ▼ Enter the server address under "Custom Server" in the admin console and submit
[Step 2: Generate QR code after approval]
       │
       ▼ Admin distributes the dedicated QR code to employees, or shares the server address
[Step 3: Employee scans or enters the address on mobile]
       │
       ▼ App confirms the connection and returns to the login page
[Step 4: Log in with account and password, start working]
```

### 1.4 Two Integration Paths: Official App Store Build vs. Self-Built Source Code

Before proceeding, identify which integration path applies to your company:

- **Path A: Using the Official Weiyu App from the App Store (most companies)**: You must first **apply for a Custom Server** in the admin console. After Weiyu approves the application and the QR code is generated, employees scan the code or enter the server address manually to connect.
- **Path B: Building from the weiyu Mobile Source Code (developer route)**: Simply modify the server address constant in the source code to point to your private deployment — the app connects to your corporate server by default. **No custom server application is required**, and employees do not need to scan any QR code.

| Comparison | Path A: Official App Store Build | Path B: Self-Built Source Code |
| --- | --- | --- |
| Employee server connection | Scan QR code or manual entry | Hard-coded in source, no configuration needed |
| Custom server application required | **Yes** | **No** |

---

## 2. Admin Enables and Generates Server QR Code

1. Log in to the Weiyu Admin Console.
2. Navigate via the left menu: **Team -> Organization**.
3. In the organization or server settings section, locate **Custom Server**:
   - Click **Apply**.
   - In **Server Address**, enter your company domain or IP (e.g., `im.yourcompany.com`).
4. After Weiyu approves your application, refresh the page and click **QR Code** — the system will generate a dedicated QR code containing your corporate server address.

> 📷 **[Screenshot 1-1]** Admin console organization settings with custom server configuration and QR code modal  

![admin_custom_server_create](/img/development/apns/admin_custom_server_create.png)

![admin_custom_server_qr](/img/development/apns/admin_custom_server_qr.png)

---

## 3. Connecting Mobile Devices to the Corporate Server

### 3.1 Quick Connection by Scanning (Recommended)

1. Open the Weiyu app on your iPhone.
2. On the login screen (before logging in), tap the **Custom Server** or QR scan icon.
3. Allow camera access and point the camera at the **Server QR Code** displayed on the admin screen.
4. The app will automatically populate the server domain and port, displaying a **Confirm Server Connection** prompt.
5. Tap **Confirm**. Once connected, enter your employee account and password to log in.

> 📷 **[Screenshot 1-2]** Mobile login page scan entry and server connection confirmation prompt  

import mobile_scan_connect from '/img/development/apns/mobile_scan_connect.png';
import mobile_scan_server from '/img/development/apns/mobile_scan_server.png';

<img src={mobile_scan_connect} alt="mobile_scan_connect" width="360" />
<img src={mobile_scan_server} alt="mobile_scan_server" width="360" />

### 3.2 Manual Server Entry (Fallback)

If a camera is not available or you are working remotely without access to the admin screen:

1. On the home page, tap **Scan**, then tap the edit button in the upper-right corner of the scan page to open the **Server Configuration** screen.
2. Enter the parameters provided by your IT administrator:
   - **Server Domain/IP**: e.g., `im.yourcompany.com` or `192.168.1.100`.
     :::info Domain only — no https:// prefix needed
     - Domains (e.g. `im.yourcompany.com`) automatically use **HTTPS/WSS** encrypted connections;
     - Private IPs (e.g. `192.168.1.100`) automatically use **HTTP/WS** with default ports appended (API `9003`, WebSocket `9885`);
     - If you accidentally paste an `http://` or `https://` prefix, the input field **strips it automatically** — no manual deletion needed.
     :::
   - **Port**: Typically standard HTTPS port `443` or default service port `9003` (domains need no port; private IPs get default ports appended automatically — only enter a port manually when using non-default ones).
3. Tap **Save & Test Connection**. After verification succeeds, return to the login screen and log in.

> 📷 **[Screenshot 1-3]** Mobile manual server configuration form  

import mobile_scan_server_scan from '/img/development/apns/mobile_scan_server_scan.png';
import mobile_scan_server_add from '/img/development/apns/mobile_scan_server_add.png';

<img src={mobile_scan_connect} alt="mobile_scan_connect" width="260" />
<img src={mobile_scan_server_scan} alt="mobile_scan_server_scan" width="260" />
<img src={mobile_scan_server_add} alt="mobile_scan_server_add" width="260" />

### 3.3 Multi-Server Switching and Restoring Official Cloud Default

Weiyu mobile app supports **saving multiple server profiles**, making it easy for technical support or multi-branch staff to switch between different environments:

- **Switch Servers**: In the **Server List**, tap any saved server profile to immediately activate it.
- **Restore Default**: If you want to return to the official Weiyu cloud service, tap **Default Server** to reset in one click.

> 📷 **[Screenshot 1-4]** Mobile multi-server history list and restore default button  

import mobile_scan_server_ui from '/img/development/apns/mobile_scan_server_ui.png';
import mobile_scan_server_list from '/img/development/apns/mobile_scan_server_list.png';

<img src={mobile_scan_server_ui} alt="mobile_scan_server_ui" width="260" />
<img src={mobile_scan_server_list} alt="mobile_scan_server_list" width="260" />
<img src={mobile_scan_server_add} alt="mobile_scan_server_add" width="260" />

---

## 4. Troubleshooting (Server Connection)

| Symptom | Possible Cause | Diagnosis and Solution |
| --- | --- | --- |
| "Cannot connect to server" or request timeout after scanning | 1. Domain DNS resolution not yet effective<br />2. Phone network cannot reach the private IP<br />3. Firewall blocking service ports | 1. Make sure the phone is on the company Wi-Fi/LAN, or the domain has public DNS records.<br />2. Check that server ports (default `9003`, `443`) are open on the router/security group.<br />3. Open the domain in mobile Safari to verify the login page loads. |

## Related Documentation

- [Custom Server & APNs Push Integration](./custom_server_apns_push.md): full end-to-end integration guide
- [iOS APNs Offline Push](./apns_push.md): APNs certificate setup and push testing

## References

- [Weiyu Admin Console](https://www.weiyuai.cn/admin)
- [Download Weiyu iOS App](https://apps.apple.com/cn/app/%E5%BE%AE%E8%AF%AD/id6470106586)
- [Download Weiyu Android App](https://www.weiyuai.cn/download/weiyu-android.apk)
