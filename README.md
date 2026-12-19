# Phish & Tell 🎣

**A Chrome extension that spots phishing links and teaches you why they're dangerous.**

Most phishing warnings just say "this site is unsafe." Phish & Tell gives every page a risk score and explains, in plain language, *which* warning signs it found, so students learn to recognize scams on their own. It was built with university students in mind: fake "queensu" login pages are one of the most common scams on campus.

Built at a hackathon in February 2026.

## What it does

- **Scores every page you visit** from 0–100% and shows a badge on the toolbar icon: red `!` for high risk, yellow `?` for be careful.
- **Explains the result**: click the icon to see the domain and each reason it was flagged.
- **Gets you out fast** with a "Go Back to Safety" button.
- **Runs entirely in your browser**: no data is sent anywhere.

### Warning signs it checks

| Check | Example |
| --- | --- |
| No HTTPS | `http://…` |
| URL shorteners that hide the destination | `bit.ly`, `tinyurl.com` |
| Unrecognized domain | not a university or major provider |
| Login / password language on an untrusted site | `/verify-account`, `/reset-password` |
| Redirect tricks | `?redirect=`, `?url=` |
| University look-alikes | `queensu-verify.tk` |
| Raw IP addresses | `http://192.168.4.20/login` |
| Very deep subdomains | `login.secure.account.example.com` |

## Install the extension

1. Download or clone this repo.
2. Open Chrome and go to `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the `extension` folder.
5. Pin Phish & Tell to your toolbar and visit any site.

## Run the API (optional)

The same risk rules are also available as a small Express API, so other apps (for example, an email client) can check links.

```bash
cd api
npm install
npm start   # http://localhost:8000
```

```bash
# Check one link
curl -X POST localhost:8000/check -H "Content-Type: application/json" \
  -d '{"url": "http://queensu-verify.tk/login"}'

# Check every link in an email (returns the riskiest one)
curl -X POST localhost:8000/details -H "Content-Type: application/json" \
  -d '{"sender": "it@queensu.ca", "subject": "Verify your account", "links": ["https://bit.ly/abc"]}'
```

## Project structure

```text
extension/      Chrome extension (Manifest V3)
  riskchecker.js  the risk rules, shared by the extension and the API
  background.js   scores each page and sets the toolbar badge
  popup.*         the results panel
api/            Express API exposing the same checks
ui-prototype/   React + Tailwind design prototype (exported from Figma)
```

To view the design prototype: `cd ui-prototype && npm install && npm run dev`.

## Tech

JavaScript, Chrome Extensions (Manifest V3), Node.js, Express, Joi, React, Tailwind CSS, Figma

## Team

Built by [@naveiniv](https://github.com/naveiniv), [@Salmaelsay](https://github.com/Salmaelsay), [@grace-512](https://github.com/grace-512), and [@rokasoleil](https://github.com/rokasoleil).

## Ideas for next steps

- Expand shortened links to check the real destination
- Scan links inside Gmail and Outlook before you click
- Let users add their own trusted domains
