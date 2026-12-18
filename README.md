<p align="center">
  <img src="icons/logo.svg" width="96" alt="Sesame logo">
</p>

<h1 align="center">Sesame</h1>

<p align="center">
  <b>Verification codes from your inbox, filled in for you.</b><br>
  The iPhone's "code from Mail" trick, for Chrome, Edge, Brave and Firefox.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome-1A1A19?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome">
  <img src="https://img.shields.io/badge/Edge-1A1A19?style=for-the-badge&logo=microsoftedge&logoColor=white" alt="Edge">
  <img src="https://img.shields.io/badge/Brave-1A1A19?style=for-the-badge&logo=brave&logoColor=white" alt="Brave">
  <img src="https://img.shields.io/badge/Firefox-1A1A19?style=for-the-badge&logo=firefoxbrowser&logoColor=white" alt="Firefox">
</p>
<p align="center">
  <a href="https://github.com/ireptorr/Sesame/releases/latest"><img src="https://img.shields.io/github/v/release/ireptorr/Sesame?style=flat-square&label=version&color=B83C27" alt="Latest version"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-B83C27?style=flat-square" alt="Manifest V3">
  <a href="https://github.com/ireptorr/Sesame/releases/latest"><img src="https://img.shields.io/github/downloads/ireptorr/Sesame/total?style=flat-square&label=downloads&color=B83C27" alt="Downloads"></a>
  <img src="https://img.shields.io/badge/size-75_KB-B83C27?style=flat-square" alt="75 KB">
  <img src="https://img.shields.io/badge/license-MIT-B83C27?style=flat-square" alt="MIT license">
</p>

<p align="center">
  <a href="#-install">Install</a> ·
  <a href="#-supported-inboxes">Inboxes</a> ·
  <a href="#-how-it-works">How it works</a> ·
  <a href="#-privacy">Privacy</a> ·
  <a href="#-faq">FAQ</a> ·
  <a href="README.fr.md">🇫🇷 Français</a>
</p>

<p align="center">
  <img src="docs/demo.png" width="620" alt="Animation: a site asks for a 6-digit code, the email arrives, Sesame fills in the six boxes and a ticket slides in saying Filled">
</p>

---

## ✨ Why Sesame

<table>
  <tr>
    <td width="50%">⚡ <b>Hands-free</b><br>The code lands in the field and the form is submitted, like on an iPhone. No tab switching, no copy and paste.</td>
    <td width="50%">📬 <b>Most inboxes</b><br>Gmail, Outlook, Yahoo, iCloud, Proton and a dozen more.</td>
  </tr>
  <tr>
    <td>👥 <b>Every account</b><br>All your Gmail accounts are read at once. Nothing to set up.</td>
    <td>🔒 <b>Private</b><br>No server, no tracking. Nothing leaves your browser.</td>
  </tr>
  <tr>
    <td>🧩 <b>Any code field</b><br>Single box, 6 split boxes, React apps, payment iframes.</td>
    <td>🌗 <b>Light and dark</b><br>Follows your system theme, in English or French.</td>
  </tr>
</table>

<p align="center">
  <img src="docs/popup-en-light.png" width="300" alt="Sesame window in light theme: the latest code on a ticket, with older codes below">
  &nbsp;&nbsp;
  <img src="docs/popup-en-dark.png" width="300" alt="The same window in dark theme">
</p>

## 🚀 Install

Sesame isn't on the extension stores yet: it installs from this repository in about a minute.

**1. Download** the latest version and unzip it somewhere it can stay (the browser loads the extension
from that folder):

<a href="https://github.com/ireptorr/Sesame/releases/latest/download/Sesame.zip"><img src="https://img.shields.io/badge/Download-Sesame.zip-B83C27?style=for-the-badge&logo=github&logoColor=white" alt="Download Sesame.zip"></a>

Or, with git:

```sh
git clone https://github.com/ireptorr/Sesame.git
```

**2. Load it in your browser**

<details open>
<summary><img src="https://img.shields.io/badge/Chrome_·_Edge_·_Brave-1A1A19?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome, Edge, Brave" align="center"></summary>
<br>

1. Open `chrome://extensions` (`edge://extensions` in Edge, `brave://extensions` in Brave).
2. Turn on **Developer mode** (top right, on the left in Edge).
3. Click **Load unpacked** and pick the folder that contains `manifest.json`.
4. Pin the icon: 🧩 → 📌.

The browser warns that the extension can "read and change your data on all websites": that's how it
finds the code field, whatever the site.
</details>

<details>
<summary><img src="https://img.shields.io/badge/Firefox_121%2B-1A1A19?style=flat-square&logo=firefoxbrowser&logoColor=white" alt="Firefox 121+" align="center"></summary>
<br>

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and pick `manifest.json`.
3. Open the extension: if Firefox hasn't granted site access yet, click **Allow access**.

Temporary add-ons are removed when Firefox closes. To keep it, get a build signed by Mozilla (free,
on [addons.mozilla.org](https://addons.mozilla.org/developers/), "unlisted" if it's just for you).
Firefox support is the newest part: if something's off, open an issue.
</details>

**3. Stay signed in to your inbox** — Gmail as usual, or your Outlook, Yahoo, iCloud… inbox open in a tab. Done 🎉

> [!TIP]
> Try it: email yourself "Your verification code is 482913" and open the Sesame window.

## 📬 Supported inboxes

**Read directly, no tab needed**

<p><img src="https://img.shields.io/badge/Gmail-EA4335?style=for-the-badge&logo=gmail&logoColor=white" alt="Gmail"></p>

**Read from your open inbox tab**

<p>
<img src="https://img.shields.io/badge/Outlook-0078D4?style=for-the-badge&logo=microsoftoutlook&logoColor=white" alt="Outlook">
<img src="https://img.shields.io/badge/Yahoo_Mail-6001D2?style=for-the-badge&logo=yahoo&logoColor=white" alt="Yahoo Mail">
<img src="https://img.shields.io/badge/iCloud_Mail-3693F3?style=for-the-badge&logo=icloud&logoColor=white" alt="iCloud Mail">
<img src="https://img.shields.io/badge/Proton_Mail-6D4AFF?style=for-the-badge&logo=protonmail&logoColor=white" alt="Proton Mail">
<img src="https://img.shields.io/badge/AOL-31459E?style=for-the-badge&logo=aol&logoColor=white" alt="AOL">
<img src="https://img.shields.io/badge/Zoho_Mail-E42527?style=for-the-badge&logo=zoho&logoColor=white" alt="Zoho Mail">
<img src="https://img.shields.io/badge/Fastmail-0067B9?style=for-the-badge&logo=fastmail&logoColor=white" alt="Fastmail">
<img src="https://img.shields.io/badge/Tuta-850122?style=for-the-badge&logo=tuta&logoColor=white" alt="Tuta">
<img src="https://img.shields.io/badge/GMX-1C449B?style=for-the-badge" alt="GMX">
<img src="https://img.shields.io/badge/WEB.DE-FFD800?style=for-the-badge" alt="WEB.DE">
<img src="https://img.shields.io/badge/mail.com-004788?style=for-the-badge" alt="mail.com">
<img src="https://img.shields.io/badge/Yandex_Mail-FC3F1D?style=for-the-badge" alt="Yandex Mail">
<img src="https://img.shields.io/badge/Infomaniak-0098FF?style=for-the-badge" alt="Infomaniak">
<img src="https://img.shields.io/badge/OVHcloud-123F6D?style=for-the-badge&logo=ovh&logoColor=white" alt="OVHcloud">
<img src="https://img.shields.io/badge/Orange-FF7900?style=for-the-badge&logo=orange&logoColor=white" alt="Orange">
<img src="https://img.shields.io/badge/SFR-E2001A?style=for-the-badge" alt="SFR">
<img src="https://img.shields.io/badge/Free-CD1E25?style=for-the-badge" alt="Free">
<img src="https://img.shields.io/badge/La_Poste-FFC800?style=for-the-badge" alt="La Poste">
<img src="https://img.shields.io/badge/Bbox-0055A4?style=for-the-badge" alt="Bbox">
</p>

Gmail offers a feed Sesame can read with your existing session. The others don't, so Sesame reads the
message list of your inbox while it's open in a tab. Keep it open (a 📌 pinned tab is perfect) and new
codes are picked up as they arrive.

> [!NOTE]
> If your browser puts inactive tabs to sleep, add your inbox to the exceptions:
> Chrome → Settings → Performance → *Always keep these sites active*;
> Edge → Settings → System and performance → *Never put these sites to sleep*.

## 🎛️ Using it

| | |
|---|---|
| 🤖 **Automatic** | On a page asking for a code, Sesame watches your inboxes for 4 minutes. The code is filled in as soon as the email arrives, and a ticket confirms it. |
| ✅ **Submit** | Once the code is in, Sesame clicks the page's confirm button (*Verify*, *Continue*…), never *Resend* or *Cancel*. Untick *Submit automatically* in the Sesame window to click it yourself. |
| ✋ **Ask first** | Untick *Fill in automatically* in the Sesame window: the ticket then shows a **Fill** button and nothing happens without your click. |
| 🪟 **Sesame window** | The latest code and the ones from the last 30 minutes. One click fills a code into the page. Hover *Connected* to see which inboxes are read. |
| ⌨️ **Shortcut** | `Alt` + `Shift` + `C` fills the latest code into the focused field. Change it in `chrome://extensions/shortcuts`. |

<p align="center">
  <img src="docs/card-offer.png" width="560" alt="With automatic filling off, the ticket offers the code with a Fill button">
</p>

## 🔧 How it works

```mermaid
flowchart LR
    site["🌐 A site asks<br>for a code"] --> watch["👀 Sesame finds<br>the code field"]
    gmail["📨 Gmail feed"] --> spot["🔎 Code spotted<br>in the new email"]
    tabs["🗂️ Outlook, Yahoo,<br>iCloud… tab"] --> spot
    watch --> fill["✍️ Filled in,<br>submitted + ticket"]
    spot --> fill
```

- **Finding the field**: `autocomplete="one-time-code"`, or a field labelled code, OTP, PIN,
  verification… Postcode, promo code, card and search fields are left alone.
- **Finding the code**: the number next to words like *code*, *verification* or *security*.
  Order numbers, prices, years and promo codes are ruled out.
- **Picking the right one**: only emails that arrived while the page was waiting, preferably from the
  same site. Emails older than 30 minutes are ignored.

## 🔒 Privacy

- 🏠 Everything happens in your browser. There is no Sesame server.
- 🌐 The only network request goes to `mail.google.com`, with the session you already have.
  Other inboxes are read from the page already open in your tab.
- 🧹 Codes are kept in memory for 30 minutes and wiped when the browser closes.
- ✋ Your mailbox is never changed: nothing is marked as read, moved or deleted.

## ❓ FAQ

<details>
<summary><b>Does it submit the form for me?</b></summary>
<br>Yes, like on an iPhone: once the code is in, Sesame clicks the page's confirm button. It waits a moment first,
never clicks <i>Resend</i>, <i>Cancel</i> or <i>Back</i>, and does nothing if the site already submits on its own or if the
full code isn't in the field. To click yourself, untick <i>Submit automatically</i> in the Sesame window.
</details>

<details>
<summary><b>Why do Outlook, Yahoo and the others need a tab open?</b></summary>
<br>Only Gmail offers a feed an extension can read with your existing session. For the others, Sesame
reads what your inbox tab already shows, which needs no password or API key.
</details>

<details>
<summary><b>My inbox isn't picked up.</b></summary>
<br>Those inboxes are read from their page layout, which providers change from time to time. They're
tested on simulated pages: open an issue with the provider's name and it'll get fixed.
</details>

<details>
<summary><b>It missed a code.</b></summary>
<br>Sesame reads the subject and preview of each email: a code buried deep in a long email can be
missed. With Gmail, the email also has to be unread when it arrives. Codes already spotted stay in the
Sesame window for 30 minutes.
</details>

<details>
<summary><b>What about text messages (SMS)?</b></summary>
<br>Browser extensions can't reach them, so Sesame only handles email.
</details>

## 🗂️ Project structure

```
manifest.json     Manifest V3, works in Chromium and Firefox
background.js     reads Gmail, gathers codes from every inbox, picks the right one
webmail.js        reads the message list in Outlook, Yahoo, iCloud, Proton… tabs
codes.js          finds the code in an email, rules out false positives
content.js        finds the field, fills it, clicks confirm, shows the ticket
popup.*           the Sesame window
_locales/         English and French text
icons/            logo (SVG source) and icons
```

## 📄 License

[MIT](LICENSE). If Sesame saves you a few seconds a day, a ⭐ helps others find it.
