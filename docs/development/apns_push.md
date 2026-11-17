---
sidebar_label: APNs Offline Push
sidebar_position: 86.2
---

<!-- markdownlint-disable MD060 MD033 -->

# iOS APNs Offline Push Configuration Guide

This guide is designed for **enterprise administrators, IT operations engineers, and end users**. It explains how to configure Apple Push Notification service (APNs) offline push: uploading the push certificate, choosing the correct environment, enabling mobile notification permissions, synchronizing device tokens, and running end-to-end push tests.

> Employees' phones must be connected to your corporate server before they can receive pushes from it — see [Custom Server](./custom_server.md). For the full integration walkthrough, see [Custom Server & APNs Push Integration](./custom_server_apns_push.md).

---

## 1. Overview and Prerequisites

### 1.1 What is iOS APNs Offline Push

When an employee closes the Weiyu app or locks their iPhone, background processes are suspended by iOS. Apple Push Notification service (APNs) delivers new chat messages, ticket notifications, and urgent alerts directly to the device lock screen and banner, ensuring zero missed communications.

### 1.2 Preparation Checklist

| Item | Responsible Role | Details |
| --- | --- | --- |
| APNs Push Certificate (`.p12`) | IT Admin / Ops | Exported from the Apple Developer portal with private key included |
| Certificate Password | IT Admin / Ops | The password set when exporting the `.p12` file from Keychain Access (leave empty if not password protected) |
| App Bundle ID | IT Admin / Ops | The unique identifier of your iOS app (e.g., `com.kefux.im`), strictly matching the certificate |
| Weiyu iOS App | End User | Installed on an iPhone or iPad |

### 1.3 End-to-End Workflow

```text
[Step 1: Server APNs Certificate Setup]
       │
       ▼ Admin uploads .p12 certificate and selects environment (Sandbox/Production)
[Step 2: Mobile Token Synchronization]
       │
       ▼ User grants iOS notification permission, app automatically registers device token
[Step 3: Push Testing and Troubleshooting]
       │
       ▼ Admin clicks "Test Push" in console, user receives banner alert on lock screen
```

### 1.4 Two Integration Paths: Official App Store Build vs. Self-Built Source Code

Before proceeding, identify which integration path applies to your company. **The certificate acquisition process and Bundle ID configuration differ significantly between the two**:

#### Path A: Using the Official Weiyu App from the App Store (most companies)

If employees use the official [Weiyu](https://apps.apple.com/cn/app/%E5%BE%AE%E8%AF%AD/id6470106586) app downloaded from the Apple App Store:

- **Why you cannot create the certificate yourself**: Push certificates are bound to the app's Bundle ID. The official app is signed with Weiyu's Apple Developer account — a company cannot (and is not permitted to) issue a push certificate for that Bundle ID using its own developer account.
- **Correct integration flow**:
  1. Visit the [Weiyu official website](https://www.weiyuai.cn/admin) and **apply for a Custom Server**.
  2. After Weiyu approves your server application, **contact Weiyu staff to obtain the matching `.p12` push certificate and its password**.
  3. Upload the certificate to your Weiyu admin console (see Chapter 2).
- **Certificate configuration essentials**:
  - **Bundle ID**: Must be `com.kefux.im`
  - **Environment**: Select **Production** (App Store builds must use the production environment).
  - **Status**: Must be set to **Enabled**.

#### Path B: Building from the weiyu Mobile Source Code (developer route)

If your company has obtained the Weiyu mobile (weiyu) source code and plans to compile and distribute the app yourself:

- **No custom server application required**: Simply modify the server address constant in the source code to point to your private deployment (see [Custom Server](./custom_server.md)).
- **Create the certificate yourself**: Use your own Apple Developer account to create a push certificate matching your app's Bundle ID, export the `.p12`, and upload it to the admin console.
- **Environment**: Follow the rules in Section 2.3 — choose Sandbox for Xcode debug builds, Production for formal distribution (enterprise signing / TestFlight / App Store).

| Comparison | Path A: Official App Store Build | Path B: Self-Built Source Code |
| --- | --- | --- |
| Certificate source | Provided by Weiyu officially | Created by your company |
| How to obtain | Apply for custom server on the official website, then contact Weiyu after approval | Create and export via Apple Developer portal |
| Bundle ID | Fixed: `com.kefux.im` | Depends on actual source code configuration |
| Environment | Always **Production** | Depends on build type (see Section 2.3) |
| Custom server application required | **Yes** | **No** |

---

## 2. Uploading iOS APNs Certificate in Admin Console

### 2.1 Key Concepts

- **`.p12` Certificate File**: Contains the cryptographic private key authorized by Apple, allowing your server to establish a trusted connection with Apple APNs servers.
- **Bundle ID**: The unique app identifier assigned in Apple Developer portal (case-sensitive).
- **Certificate Password**: The passphrase set when exporting the `.p12` file from Keychain Access on macOS.

### 2.2 Uploading APNs Certificate in Admin Console

1. Log in to the Weiyu Admin Console using a Super Administrator account.
2. In the navigation bar, go to: **Super -> Push -> APNs Certificate**.
3. Click **New Certificate** in the upper-right corner and fill in the configuration drawer:
   - **Certificate Name**: A recognizable name, e.g., `Weiyu iOS Production Push Certificate-2026`.
   - **Bundle ID**: The app's bundle identifier (e.g., `com.kefux.im`).
   - **Certificate File (p12)**: Upload the locally stored `.p12` certificate file.
   - **Certificate Password**: The password set when exporting the certificate (leave empty if not encrypted).
   - **Environment**: Choose **Sandbox** or **Production** (see Section 2.3).
   - **Status**: Check **Enabled**.
4. Confirm everything is correct and click **Save**.

> 📷 **[Screenshot 2-1]** Admin console APNs certificate list and new-certificate drawer form  

![super_apns_p12](/img/development/apns/super_apns_p12.png)

![super_apns_p12_create](/img/development/apns/super_apns_p12_create.png)

### 2.3 Sandbox vs. Production Environment Selection Rules

:::warning Wrong environment selection causes pushes to be silently dropped by Apple
Apple enforces a strict separation between push environments. Configure strictly according to the following rules:

- **Sandbox (Development)**: Only for Debug builds that developers compile and install directly onto test phones from Xcode on a Mac.
- **Production**: **Every build officially delivered to employees** (App Store downloads, TestFlight builds, enterprise-signed internal releases) **must use the Production environment**!
:::

---

## 3. Enabling Mobile Notifications and Token Synchronization

### 3.1 Granting iOS Notification Permission

Push notifications can only be displayed after the employee grants system-level notification permission.

1. **First-launch prompt**: When the Weiyu app is installed and opened for the first time, iOS shows the dialog: **"Weiyu" Would Like to Send You Notifications** — be sure to tap **Allow**.
2. **If permission was denied**:
   - Open the iPhone **Settings**.
   - Scroll down and tap **Weiyu** (or go to Settings -> Notifications -> Weiyu).
   - Turn on **Allow Notifications**.
   - Enable all alert placements: **Lock Screen**, **Notification Center**, and **Banners**; banner style is recommended to be set to **Persistent**.
   - Enable **Sounds** and **Badges**.

> 📷 **[Screenshot 3-1]** iOS permission dialog and notification settings screen  

import mobile_ios_notification from '/img/development/apns/mobile_ios_notification.png';
import mobile_ios_notification_allow from '/img/development/apns/mobile_ios_notification_allow.png';
import mobile_ios_notification_settings from '/img/development/apns/mobile_ios_notification_settings.png';
import mobile_ios_notification_perm from '/img/development/apns/mobile_ios_notification_perm.png';
import mobile_ios_notification_open from '/img/development/apns/mobile_ios_notification_open.png';

<img src={mobile_ios_notification} alt="mobile_ios_notification" width="260" />
<img src={mobile_ios_notification_allow} alt="mobile_ios_notification_allow" width="260" />
<img src={mobile_ios_notification_open} alt="mobile_ios_notification_open" width="260" />
<img src={mobile_ios_notification_settings} alt="mobile_ios_notification_settings" width="260" />
<img src={mobile_ios_notification_perm} alt="mobile_ios_notification_perm" width="260" />

> Long-press "Notifications" in the third screenshot above to open the debug page.

import mobile_ios_notification_debug from '/img/development/apns/mobile_ios_notification_debug.png';

<img src={mobile_ios_notification_debug} alt="mobile_ios_notification_debug" width="260" />

### 3.2 Automatic Device Token Sync After Login

After an employee successfully logs in on the phone:

1. The Weiyu iOS app quietly requests the unique push credential (Device Token) for this phone from Apple's push service in the background.
2. The app automatically calls the backend API to bind and register the logged-in employee account with the device token.
3. **The whole process is fully automatic — employees do not need any manual configuration**.

### 3.3 Verifying Device Binding Records in Admin Console

Administrators can verify whether employee devices have reported their bindings:

1. Log in to the Weiyu Admin Console.
2. Go to **Super -> Push -> APNs Token**.
3. In the device list, search by employee account or time:
   - Check that **Platform** is `iOS`.
   - Verify that the **Bound Account** and **Device Identifier** are displayed correctly.
   - The presence of a record means the device has successfully registered with the push system.

> 📷 **[Screenshot 3-2]** Device binding list showing iOS device records  

![super_push_token](/img/development/apns/super_push_token.png)

---

## 4. Sending a Test Push and Verifying on Device

### 4.1 Sending a Single-Device Test Push from Admin Console

To verify the entire channel — from your server to Apple's servers and finally to the employee's phone — the system provides a convenient online debugging feature:

1. In the admin console, go to **Super -> Push -> APNs Token**.
2. Locate the row of the target employee or test device.
3. Click **Test Push** in the actions column on the right.
4. In the **Test Push** dialog:
   - **Push Title**: Enter a test title (e.g., `Weiyu offline test alert`).
   - **Push Content**: Enter test content (e.g., `This is an instant test notification from the Weiyu admin console.`).
5. Click **Send**.

> 📷 **[Screenshot 4-1]** "Test Push" button in the device binding list and the test push dialog  

![super_push_token_push](/img/development/apns/super_push_token_push.png)

### 4.2 Verifying Receipt on the Phone

1. **Before testing**: Press the power button to **lock** the target iPhone, or move the Weiyu app to the background.
2. **Watch for the notification**:
   - Within 1–3 seconds after sending, the screen lights up with a sound and a banner alert appears at the top.
   - The banner shows the title and content entered in the console.
3. **Tap interaction**: Tap the banner — iOS automatically opens the Weiyu app and enters the main work screen.

> 📷 **[Screenshot 4-2]** Test push banner received on a locked iPhone  

import super_push_token_ios from '/img/development/apns/super_push_token_ios.png';

<img src={super_push_token_ios} alt="super_push_token_ios" width="260" />

### 4.3 Viewing Push History and Status

Administrators can trace the underlying execution status of every push:

1. Go to **Super -> Push -> APNs Push**.
2. Find the test record and confirm the **Push Status** shows `SUCCESS`.
3. If an error occurred, expand the details to view the diagnostic message returned by Apple.

> 📷 **[Screenshot 4-3]** APNs push history table showing status and time  

![super_push_token_history](/img/development/apns/super_push_token_history.png)

---

## 5. Troubleshooting (Push)

| Symptom | Possible Cause | Diagnosis and Solution |
| --- | --- | --- |
| Console test push succeeds but no notification appears on the phone | 1. iOS notification permission disabled<br />2. Do Not Disturb / Focus mode enabled<br />3. App is currently in the foreground | 1. Go to Settings -> Weiyu -> Notifications and make sure **Allow Notifications** and **Lock Screen** are enabled.<br />2. Check whether Do Not Disturb or Sleep Focus is on in the iOS Control Center.<br />3. Push is mainly for offline/background alerts — move the app to the background or lock the screen when testing. |
| Test push fails with `BadDeviceToken` | 1. Certificate environment mismatch with client build<br />2. App reinstalled and token changed, but user hasn't logged in again | 1. Key check: officially packaged apps **must** use a **Production** certificate — sandbox certificates cannot push to production builds.<br />2. Open the app and log in once again so the latest device token is re-uploaded. |
| Console reports wrong certificate password or expired certificate | 1. Incorrect password entered during upload<br />2. Apple push certificate expired (usually valid for 1 year) | 1. Re-check the passphrase used when exporting the `.p12`.<br />2. Check the expiration date in the Apple Developer portal, regenerate and export a new `.p12`, then upload it to the Weiyu console. |
| Employee switched to a new phone or uses multiple devices and receives no notifications | The device binding record still points to the old phone's token | After logging in on the new phone, the client automatically reports the new device token. Admins can verify the latest device record for the account in the device binding list. |

## Related Documentation

- [Custom Server](./custom_server.md): corporate private server connection setup
- [Custom Server & APNs Push Integration](./custom_server_apns_push.md): full end-to-end integration guide

## References

- [Weiyu Admin Console](https://www.weiyuai.cn/admin)
- [Download Weiyu iOS App](https://apps.apple.com/cn/app/%E5%BE%AE%E8%AF%AD/id6470106586)
- [Download Weiyu Android App](https://www.weiyuai.cn/download/weiyu-android.apk)
