# Creators.app — Login & Bookings (PurpleMerit Assignment)

A React + Vite single-page app built from the supplied Figma design ("Assignment"),
implementing the creator login/signup flows (Section 01) and the Bookings
dashboard (Calls / Availability / Pricing) as closely matching, fully interactive UI.

**Live demo:** https://sarveshsinghthakur.github.io/purplemerit-assignment/
**Repository:** https://github.com/sarveshsinghthakur/purplemerit-assignment

## Demo credentials (no backend — state is in-memory)

- Existing account: `aanya@example.com` / `Aanya@123`
- Any other valid email creates a new account (checkbox password rule: 8+ chars with a letter, a number and a symbol)
- Verification code (OTP): `482916` — wrong codes show the Figma "That code didn't match. Try again." state
- Username `aanya` is taken; suggestions `aanya.kapoor`, `aanya_k`, `itsaanya` work
- Profile photo: PNG/JPG under 5MB; oversized files and non-PNG/JPG show the Figma error / "Upload failed" modal

## Flows implemented from the Figma

Auth (Section 01, white card over blurred landing page):
- 3a Invalid email, 3b Incorrect password (+ Forgot password → recovery code → new password)
- 3c Weak password, Google/Apple buttons, 3e Incorrect code with 30s resend countdown
- 3f Username taken (with suggestion chips), no-photo warning, photo-too-large error, upload-failed modal (Cancel / Try Again), crop zoom slider

Bookings dashboard (C40b/C1/C5/C23/C25–C27/C32/C36/C40–C42/C48–C51b):
- Sidebar with creators.app/{username} website pill opening the fan view
- Calls: first-time intro (Get started), "call in 10 minutes" notification + Join now,
  pending requests with details side panel, Accept, Decline→refund ("Priya refunded"),
  upcoming calls with join-window state, More menu, call-started modal
- Availability: weekly hours with per-day toggles, editable ranges, + Add hours,
  Copy hours (incl. "already match" case), unavailable-days card + Add modal,
  booking rules (break between calls), timezone selector, Save disabled until dirty,
  Saving… → "Changes saved" toast, unsaved-changes guard when switching tabs
- Pricing: 15/30/60-minute prices sharing the same dirty/save guard
- Fan landing: duration/price cards, slots derived from availability, booking
  request that appears in the creator's Pending requests

## Run locally

```bash
npm install
npm run dev      # develop
npm test         # validation unit tests (node --test)
npm run build    # production build to dist/
```

Validation logic lives in `src/lib/validation.js` and is covered by
`tests/validation.test.js` (invalid email, weak password, taken username,
photo limits, OTP matching).

Built with React 18 + Vite 5. No backend; all state is client-side by design
for this frontend-focused assignment.
