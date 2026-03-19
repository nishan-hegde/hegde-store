# Hegde Store

A billing platform for **Hegde Store** — a village general store in Donderangadi, Udupi, Karnataka, India.

## Purpose

1. **Real use** — Customers log in via OTP to view their unpaid bills
2. **Portfolio project** — Full-stack web app using Firebase and modern tooling

## Tech Stack

- **Frontend:** Pure HTML, CSS, JavaScript (no frameworks)
- **Hosting:** Firebase Hosting (free tier)
- **Database:** Firebase Firestore (free tier)
- **Auth:** Firebase Phone Authentication (OTP via SMS)
- **SMS Alerts:** Fast2SMS API (Indian SMS provider)

## Design System

- **Primary color:** Fun Green `#17a84a`
- **Dark green:** `#052e16`
- **Background:** Warm cream `#f7f3ec`
- **Fonts:** Syne (headings), DM Sans (body) from Google Fonts

## Pages

| File | Description |
|------|-------------|
| `public/index.html` | Main website / landing page |
| `public/login.html` | Customer OTP login |
| `public/dashboard.html` | Customer bill view |
| `public/admin.html` | Admin bill entry |

## Setup

1. **Firebase** — Create a project at [Firebase Console](https://console.firebase.google.com) and enable:
   - Authentication → Sign-in method → Phone
   - Firestore Database
   - Hosting

2. **Replace placeholders** in all HTML files:
   - `YOUR_API_KEY`, `YOUR_PROJECT_ID`, `YOUR_SENDER_ID`, `YOUR_APP_ID` — from Firebase Console → Project Settings → Your apps
   - `YOUR_FAST2SMS_API_KEY` — from [fast2sms.com](https://fast2sms.com) dashboard

3. **Firestore rules** — Deploy `firestore.rules` via Firebase Console or CLI.

4. **Admin access** — For Firestore rules to allow bill creation, the admin must sign in with Firebase Auth using `hegdeadmin@gmail.com`. The current admin page uses a simple password (`hegde@admin`) and `localStorage`. To use Firestore rules as written, add Firebase Email/Password auth for admin or temporarily relax rules for testing.

## Commands

```bash
# Preview locally
firebase serve

# Deploy
firebase deploy --only hosting
```

## License

Private / Portfolio use.
