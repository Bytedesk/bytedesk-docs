---
sidebar_label: Custom Server & APNs Push Integration
sidebar_position: 86
---

# Custom Server and iOS APNs Push Integration Guide

This guide is designed for **enterprise administrators, IT operations engineers, and end users**. It provides a clear, step-by-step tutorial without requiring deep technical knowledge or source code exploration. Following this manual will help you establish an end-to-end integration across custom private server setup, Apple APNs offline push certificate configuration, mobile device token synchronization, and real-device push verification.

---

## 1. Overview and Prerequisites

### 1.1 What are Custom Server and iOS APNs Push?

- **Custom Server**: Weiyu supports on-premises and private cloud deployments. With custom server settings, employees can connect their Weiyu mobile app directly to your corporate servers, ensuring that messaging and communication data stay strictly within company-controlled infrastructure.
- **iOS APNs Offline Push**: When an employee closes the Weiyu app or locks their iPhone, background processes are suspended by iOS. Apple Push Notification service (APNs) delivers new chat messages, ticket notifications, and urgent alerts directly to the device lock screen and banner, ensuring zero missed communications.

### 1.2 Preparation Checklist

Before starting, ensure the following items are ready:

| Item | Responsible Role | Details |
| --- | --- | --- |
| Deployed Weiyu Server | IT Admin / Ops | A running Weiyu server instance accessible via public domain or internal IP (HTTPS/WSS enabled) |
| APNs Push Certificate (`.p12`) | IT Admin / Ops | Exported from the Apple Developer portal with private key included |
| Certificate Password | IT Admin / Ops | The password set when exporting the `.p12` file from Keychain Access (leave empty if not password protected) |
| App Bundle ID | IT Admin / Ops | The unique identifier of your iOS app (e.g. `com.kefux.im` for the official Weiyu app), strictly matching the certificate |
| Weiyu iOS App | End User | Installed on an iPhone or iPad |

### 1.3 End-to-End Workflow

```text
[Step 1: Custom Server Configuration]
       │
       ▼ Admin enables & displays QR code / User scans or enters server address
[Step 2: Server APNs Certificate Setup]
       │
       ▼ Admin uploads .p12 certificate and selects environment (Sandbox/Production)
[Step 3: Mobile Token Synchronization]
       │
       ▼ User grants iOS notification permission, app automatically registers device token
[Step 4: Push Testing and Troubleshooting]
       │
       ▼ Admin clicks "Test Push" in console, user receives banner alert on lock screen
```

### 1.4 Two Integration Paths: Official App Store Build vs. Self-Built Source Code

Before proceeding, identify which integration path applies to your company. **The certificate acquisition process and Bundle ID configuration differ significantly between the two**:

#### Path A: Using the Official Weiyu App from the App Store (most companies)

If employees use the official [Weiyu](https://apps.apple.com/cn/app/%E5%BE%AE%E8%AF%AD/id6470106586) app downloaded from the Apple App Store:

- **Why you cannot create the certificate yourself**: Push certificates are bound to the app's Bundle ID. The official app is signed with Weiyu's Apple Developer account — a company cannot (and is not permitted to) issue a push certificate for that Bundle ID using its own developer account.
- **Correct integration flow**:
  1. Visit the [Weiyu official website](https://www.weiyuai.cn/) and **apply for a Custom Server**.
  2. After Weiyu approves your server application, **contact Weiyu staff to obtain the matching `.p12` push certificate and its password**.
  3. Upload the certificate to your Weiyu admin console (see Chapter 3).
- **Certificate configuration essentials**:
  - **Bundle ID**: Must be `com.kefux.im` (⚠️ Note: **NOT** `com.bytedesk.weiyu` — entering the wrong value will cause all pushes to fail).
  - **Environment**: Select **Production** (App Store builds must use the production environment).
  - **Status**: Must be set to **Enabled**.

#### Path B: Building from the weiyu Mobile Source Code (developer route)

If your company has obtained the Weiyu mobile (weiyu) source code and plans to compile and distribute the app yourself:

- **No custom server application required**: Simply modify the server address constant in the source code to point to your private deployment — the app will connect to your corporate server by default, and employees do not need to scan any QR code.
- **Create the certificate yourself**: Use your own Apple Developer account to create a push certificate matching your app's Bundle ID, export the `.p12`, and upload it to the admin console.
- **Environment**: Follow the rules in Section 3.3 — choose Sandbox for Xcode debug builds, Production for formal distribution (enterprise signing / TestFlight / App Store).

| Comparison | Path A: Official App Store Build | Path B: Self-Built Source Code |
| --- | --- | --- |
| Certificate source | Provided by Weiyu officially | Created by your company |
| How to obtain | Apply for custom server on the official website, then contact Weiyu after approval | Create and export via Apple Developer portal |
| Bundle ID | Fixed: `com.kefux.im` | Depends on actual source code configuration |
| Environment | Always **Production** | Depends on build type (see Section 3.3) |
| Employee server connection | Scan QR code or manual entry | Hard-coded in source, no configuration needed |
| Custom server application required | **Yes** | **No** |

---

## 2. Step 1: Custom Server Configuration and Mobile Connection

### 2.1 Admin Enables and Generates Server QR Code

1. Log in to the Weiyu Admin Console.
2. Navigate via the left menu: **Team -> Organization** (or Super Admin Organization settings).
3. In the organization or server settings section, locate **Custom Server**:
   - Toggle **Enable Custom Server** to On.
   - In **Server Address**, enter your company domain or IP (e.g., `im.yourcompany.com`).
4. Click **View Server QR Code** to generate a dedicated connection QR code.

> 📷 **[Screenshot 1-1]** Admin console organization settings with custom server toggle and QR code modal  
> `docs/static/img/development/apns/admin_custom_server_qr.png`

### 2.2 Mobile User Scans to Connect

1. Open the Weiyu app on your iPhone.
2. On the login screen (before logging in), tap the **Custom Server** or QR scan icon.
3. Allow camera access and point the camera at the **Server QR Code** displayed on the admin screen.
4. The app will automatically populate the server domain and port, displaying a **Confirm Server Connection** prompt.
5. Tap **Confirm**. Once connected, enter your employee account and password to log in.

> 📷 **[Screenshot 1-2]** Mobile login page scan entry and server connection confirmation prompt  
> `docs/static/img/development/apns/mobile_scan_connect.png`

### 2.3 Manual Server Entry (Fallback)

If a camera is not available or you are working remotely without access to the admin screen:

1. Tap **Manual Setup** on the mobile Custom Server page.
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
> `docs/static/img/development/apns/mobile_manual_server.png`

### 2.4 Multi-Server Switching and Restoring Official Cloud Default

Weiyu mobile app supports **saving multiple server profiles**, making it easy for technical support or multi-branch staff to switch between different environments:

- **Switch Servers**: In the **Server List**, tap any saved server profile to immediately activate it.
- **Restore Default**: If you want to return to the official Weiyu cloud service, tap **Restore Default Server** to reset in one click.

> 📷 **[Screenshot 1-4]** Mobile multi-server history list and restore default button  
> `docs/static/img/development/apns/mobile_server_list.png`

---

## 3. Step 2: Uploading iOS APNs Certificate in Admin Console

### 3.1 Key Concepts

- **`.p12` Certificate File**: Contains the cryptographic private key authorized by Apple, allowing your server to establish a trusted connection with Apple APNs servers.
- **Bundle ID**: The unique app identifier assigned in Apple Developer portal (case-sensitive).
- **Certificate Password**: The passphrase set when exporting the `.p12` file from Keychain Access on macOS.

### 3.2 Uploading APNs Certificate in Admin Console

1. Log in to the Weiyu Admin Console using a Super Administrator account.
2. In the navigation bar, go to: **Super -> Push Management -> APNs Certificate** (`ApnsP12`).
3. Click the **Add Certificate** button in the top right corner to open the configuration drawer:
   - **Certificate Name**: A recognizable title, e.g., `Weiyu iOS Production Push 2026`.
   - **Bundle ID**: Enter the corresponding app bundle ID (e.g., `com.bytedesk.weiyu`).
   - **Certificate File (`.p12`)**: Click to upload your local `.p12` file.
   - **Certificate Password**: Enter the password set during export (leave blank if none).
   - **Environment Mode**: Select **Development** or **Production** (see guidelines in Section 3.3).
   - **Status**: Check **Enabled**.
4. Review your inputs and click **Save**.

> 📷 **[Screenshot 2-1]** Admin console APNs certificate list and add certificate drawer form  
> `docs/static/img/development/apns/admin_apns_p12_drawer.png`

### 3.3 Development (Sandbox) vs. Production Selection

:::warning Mismatched environment will cause Apple to drop notifications silently
Apple enforces strict separation between push environments:
- **Development (Sandbox)**: ONLY for debug builds compiled directly from Xcode by developers onto connected test devices.
- **Production**: **All builds distributed to employees** (including App Store downloads, Apple TestFlight builds, and Enterprise ad-hoc signed IPA packages) **MUST use Production**!
:::

> 📷 **[Screenshot 2-2]** Certificate drawer environment selector and configuration comparison  
> `docs/static/img/development/apns/admin_apns_env_select.png`

---

## 4. Step 3: Enabling Mobile Notifications and Token Synchronization

### 4.1 Granting iOS System Notification Permissions

Push notifications can only be displayed when the employee has granted system permissions on their device.

1. **Initial Permission Prompt**: When launching the Weiyu app for the first time, iOS presents a dialog: **"Weiyu" Would Like to Send You Notifications**. Make sure to tap **Allow**.
2. **Checking or Restoring Permissions**:
   - Open iPhone **Settings**.
   - Scroll down and tap **Weiyu** (or go to **Settings -> Notifications -> Weiyu**).
   - Toggle **Allow Notifications** to On.
   - Check all alert positions: **Lock Screen**, **Notification Center**, and **Banners**. We recommend setting the banner style to **Persistent**.
   - Enable **Sounds** and **Badges**.

> 📷 **[Screenshot 3-1]** iOS notification permission dialog and iPhone system notification settings  
> `docs/static/img/development/apns/mobile_ios_notification_perm.png`

### 4.2 Automatic Device Token Registration

When an employee logs into the Weiyu app:
1. The iOS app quietly requests a unique device identifier (Device Token) from Apple APNs servers.
2. The app automatically sends this Device Token to your Weiyu server, associating the logged-in account with the phone.
3. **This process is 100% automated and transparent to the end user.**

### 4.3 Admin Verifies Device Binding in Console

Administrators can verify whether employee devices have successfully registered:

1. In the admin console, go to **Super -> Push Management -> Device Binding** (`PushDevice`).
2. Search by employee account or timestamp:
   - Check that **Platform** shows `iOS`.
   - Verify that **Account** and **Device Identifier** are properly populated.
   - If the record exists, the device has successfully linked with the push server.

> 📷 **[Screenshot 3-2]** Admin console device binding list showing registered iOS devices  
> `docs/static/img/development/apns/admin_push_device_list.png`

---

## 5. Step 4: Testing Push Notifications and Real-Device Verification

### 5.1 Sending a Test Push from Admin Console

To verify the end-to-end channel from your server to Apple APNs and finally to the phone:

1. In **Super -> Push Management -> Device Binding**, find the target employee or test device row.
2. In the right action column, click the **Test Push** button.
3. In the pop-up modal:
   - **Title**: Enter a test title (e.g., `Weiyu Offline Test Alert`).
   - **Content**: Enter message content (e.g., `This is an instant offline test notification from Weiyu Admin.`).
4. Click **Send**.

> 📷 **[Screenshot 4-1]** Device binding action column "Test Push" button and modal form  
> `docs/static/img/development/apns/admin_push_test_modal.png`

### 5.2 Device Receipt Verification

1. **Preparation**: Press the power button to **lock the iPhone screen**, or minimize Weiyu to the background.
2. **Verify Delivery**:
   - Within 1 to 3 seconds, the phone screen should turn on with an alert sound and display a banner notification.
   - The banner reflects the title and content entered in the admin dialog.
3. **Interactive Launch**: Tap the notification banner; the system will open Weiyu directly to the main messaging screen.

> 📷 **[Screenshot 4-2]** iPhone lock screen receiving the test push notification banner  
> `docs/static/img/development/apns/mobile_lockscreen_banner.png`

### 5.3 Reviewing Push History and Status

Administrators can inspect delivery logs:

1. Go to **Super -> Push Management -> APNs Push**.
2. Locate the test record and verify that **Status** shows `SUCCESS`.
3. If an error occurred, expand the row to view the detailed diagnostic message returned by Apple.

> 📷 **[Screenshot 4-3]** Super admin APNs push history table displaying dispatch status and timestamps  
> `docs/static/img/development/apns/admin_apns_push_history.png`

---

## 6. Frequently Asked Questions and Troubleshooting

| Symptom | Potential Cause | Troubleshooting & Solution |
| --- | --- | --- |
| "Unable to connect to server" or timeout after scanning QR code | 1. Domain name DNS not resolved<br />2. Mobile device cannot reach internal IP<br />3. Firewall blocking service port | 1. Ensure the phone is connected to the same company Wi-Fi (for internal IPs) or public domain is active.<br />2. Check that ports (typically `9003` and `443`) are allowed in network security groups / routers.<br />3. Open Safari on iPhone and test accessing `https://yourdomain.com` directly. |
| Test push succeeds in console, but phone shows no alert | 1. Notification permissions disabled in iOS Settings<br />2. iPhone has "Do Not Disturb" or "Focus Mode" enabled<br />3. Weiyu app is currently open in foreground | 1. Go to iPhone Settings -> Weiyu -> Notifications, ensuring "Allow Notifications" and "Lock Screen" are checked.<br />2. Check iPhone Control Center to ensure Do Not Disturb or Sleep focus is off.<br />3. APNs is primarily for offline alerts; please lock the phone screen or minimize the app during testing. |
| Admin test push reports error `BadDeviceToken` | 1. Certificate environment does not match the app build type<br />2. App was reinstalled and token changed before user logged back in | 1. Crucial check: Distributed apps must use **Production** certificates. Sandbox certificates will fail on release builds.<br />2. Have the user open the app and log in again to sync their refreshed Device Token to the server. |
| Console reports invalid certificate password or expired certificate | 1. Incorrect password entered when uploading certificate<br />2. Apple push certificate reached its 1-year expiration date | 1. Verify the `.p12` export password.<br />2. Check certificate expiration in Apple Developer portal, renew/export a new `.p12`, and update it in Weiyu Admin. |
| User changed phone or uses multiple devices and stops receiving alerts | Device binding record still points to the old phone | Logging in on the new phone will automatically register the new Device Token. The administrator can verify the latest entry in the Device Binding table. |
