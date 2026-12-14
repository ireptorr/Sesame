<p align="center">
  <img src="icons/logo.svg" width="88" alt="">
</p>

<h1 align="center">Sesame</h1>

<p align="center">
  Verification codes from your inbox, filled into the right field for you.<br>
  Like on iPhone, but in Chrome, Edge, Brave and Firefox.
</p>

<p align="center"><a href="README.fr.md">Version française</a></p>

<p align="center">
  <img src="docs/card-offer.png" width="640" alt="On a page asking for a 6-digit code, Sesame shows a ticket at the bottom with the code and a Fill button">
</p>

A site emails you a code: no more switching to your inbox, finding the email, copying and coming back.
Sesame spots the code field on the page, waits for the email and puts the code in.
It never submits the form for you.

- **Works with most inboxes**: Gmail, Outlook, Yahoo, iCloud, Proton and more (see below).
- **Every account at once**: all the Gmail accounts you're signed in to are read, nothing to pick.
- **No account, no API key**: it uses the sessions already open in your browser.
- **Nothing leaves your browser**: no server, no analytics, no dependencies. About 75 KB of plain JavaScript.

<p align="center">
  <img src="docs/popup-en-light.png" width="300" alt="Sesame window in light theme: the latest code on a ticket, older codes below, and the inboxes being read">
  &nbsp;&nbsp;
  <img src="docs/popup-en-dark.png" width="300" alt="The same window in dark theme">
</p>

## Supported inboxes

| Inbox | How it's read |
|---|---|
| **Gmail** (every signed-in account) | Directly, even with no Gmail tab open |
| **Outlook / Hotmail / Microsoft 365**, **Yahoo Mail**, **AOL**, **iCloud Mail**, **Proton Mail** | From your inbox tab |
| **Zoho**, **Fastmail**, **Tuta**, **GMX**, **WEB.DE**, **mail.com**, **Yandex**, **Infomaniak**, **OVHcloud** | From your inbox tab |
| **Orange**, **SFR**, **Free**, **La Poste**, **Bbox** | From your inbox tab |

Gmail offers a feed the extension can read with your existing session. The others don't, so Sesame
reads the message list of your inbox when it's open in a tab: keep it open (a pinned tab is perfect)
and new codes are picked up as they arrive. It only reads the list: nothing is clicked, opened or
marked as read.

> If your browser puts inactive tabs to sleep, add your inbox to the exceptions:
> Chrome → Settings → Performance → *Always keep these sites active*;
> Edge → Settings → System and performance → *Never put these sites to sleep*.

## Install

Sesame isn't on the extension stores (yet), so you install it from this repository.

**1. Get the folder**

Click **Code → Download ZIP** at the top of this page and unzip it somewhere it can stay (the browser
loads the extension from that folder: delete or move it and the extension goes away). Or:

```sh
git clone https://github.com/ireptorr/sesame.git
```

**2. Add it to your browser**

<details open>
<summary><b>Chrome, Edge, Brave</b></summary>

1. Open the extensions page:
   `chrome://extensions` in Chrome, `edge://extensions` in Edge, `brave://extensions` in Brave.
2. Turn on **Developer mode** (top right; on the left in Edge).
3. Click **Load unpacked** and pick the folder that contains `manifest.json`.
4. Pin the icon to the toolbar (puzzle piece → pin).

The browser says the extension can "read and change your data on all websites": that's how it finds
the code field, whatever the site.
</details>

<details>
<summary><b>Firefox (121 or later)</b></summary>

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and pick the `manifest.json` file.
3. Open the extension from the toolbar: if Firefox hasn't granted site access yet, click **Allow access**.

Firefox removes temporary add-ons when it closes. To keep Sesame installed you need a build signed by
Mozilla (free upload on [addons.mozilla.org](https://addons.mozilla.org/developers/), as "unlisted" if
you want to keep it to yourself). Firefox support is the newest part: if something's off, open an issue.
</details>

**3. Stay signed in to your inbox** in that browser: Gmail as usual, or your Outlook, Yahoo, iCloud…
inbox open in a tab. That's it.

## Using it

- **Automatic**: on a page asking for a code, Sesame watches your inboxes for 4 minutes. As soon as
  the email arrives, the code is filled in and a small ticket confirms it at the bottom of the page.
- **Ask first**: untick "Fill in automatically" in the extension window. The ticket then offers a
  **Fill** button, and nothing is filled until you click it.
- **Extension window**: the latest code and the ones from the last 30 minutes, plus the inboxes being
  read. One click fills a code into the open page (and copies it too).
- **Shortcut** `Alt` + `Shift` + `C`: fills the latest code into the focused field. Change it in
  `chrome://extensions/shortcuts` (or `about:addons` → gear icon → Manage Extension Shortcuts).
- **Language**: the interface follows your browser's language (English or French).

To try it: send yourself an email with the subject "Your verification code" and the text
"Your code is 482913", then open the extension window.

<p align="center">
  <img src="docs/card-filled.png" width="640" alt="The six boxes are filled in and the ticket says Filled">
</p>

## What it handles

- Fields marked `autocomplete="one-time-code"`, or labelled "code", "OTP", "PIN", "verification"…
  (sites in English and French).
- Codes split across 4 to 8 separate boxes.
- Sites built with React, Vue or Angular (the site is properly told the value changed).
- Fields inside iframes (payment pages, embedded sign-ins).
- It leaves postcode, promo code, bank card and search fields alone.
- In emails, it rules out order numbers, prices, years and promo codes, and ignores codes from
  emails older than 30 minutes.

## Limits

- **Inboxes other than Gmail need their tab open.** They're read from the page, so their layout
  matters. They've been tested on simulated pages; if yours isn't picked up, open an issue and say
  which provider.
- Only the **subject and preview** of an email are read. Nearly every service puts the code there,
  but a code buried in the middle of a long email can be missed.
- For Gmail, the email has to be **unread** when it arrives: once it's been opened elsewhere, Gmail
  stops returning it. A code already picked up stays in the extension window for 30 minutes.
- **Text messages (SMS)** aren't reachable from a browser extension.

## Privacy

Everything happens in your browser. The only network request Sesame makes is to `mail.google.com`,
using the session you already have open. Other inboxes are read from the page already displayed in
your tab. Nothing is sent anywhere else. Codes it finds stay in memory for 30 minutes and are wiped
when the browser closes. Your mailbox is never changed: nothing is marked as read, moved or deleted.

## Files

| File | What it does |
|---|---|
| `manifest.json` | Extension manifest (Manifest V3, Chromium and Firefox) |
| `background.js` | Reads Gmail, gathers codes from every inbox and picks the right one |
| `webmail.js` | Reads the message list in Outlook, Yahoo, iCloud, Proton… tabs |
| `codes.js` | Finds the code in an email and rules out false positives |
| `content.js` | Finds the field on the page, fills it and shows the ticket |
| `popup.html`, `popup.css`, `popup.js` | Extension window |
| `_locales/` | English and French text |
| `icons/` | Logo (SVG source) and icons |

## License

[MIT](LICENSE)
