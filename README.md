# QuickCash LP Backend

Separate Express + TypeScript + PostgreSQL + Sequelize CLI backend for the QuickCash LP lead form.

## Requirements
- Node.js 20+
- PostgreSQL 14+

## 1. Install
```bash
npm install
cp .env.example .env
```
Update `DATABASE_URL`, `PII_ENCRYPTION_KEY`, `JWT_SECRET`, and `FRONTEND_ORIGIN` in `.env`.
Generate encryption key:
```bash
openssl rand -hex 32
```
Generate the JWT signing secret:
```bash
openssl rand -hex 32
```
Create database:
```sql
CREATE DATABASE quickcash_lp;
```

## 2. Run migration and server
```bash
npm run db:migrate
npm run dev
```
API: `http://localhost:5000`

To seed the initial admin account, set `ADMIN_SEED_PASSWORD` in `.env` to the desired password, then run `npm run db:seed`. The seeder creates `pabitra@gmail.com` and refuses to overwrite an existing account. Remove `ADMIN_SEED_PASSWORD` after seeding.

## Endpoints
- `GET /api/v1/health`
- `POST /api/v1/lead`
- `POST /api/v1/admin/register` (bootstraps the first admin; later registrations require an admin session)
- `POST /api/v1/admin/login` (rate limited; returns a 15-minute access token and a 7-day refresh token, and sets Secure, HttpOnly cookies)
- `POST /api/v1/admin/refresh` (rotates the refresh token and issues a new access token)
- `POST /api/v1/admin/logout` (revokes the current session)
- `GET /api/v1/admin/me`
- `GET /api/v1/admin/dashboard`
- `GET /api/v1/admin/leads?page=1&limit=25&search=email-or-phone`
- `GET /api/v1/admin/leads/:id` (decrypts DOB/income, so restrict access)

Run the migrations before using admin authentication. Register the initial admin with an email and a password of at least 12 characters, then log in. Send the access token as `Authorization: Bearer <access_token>` for API clients. When it expires, post the refresh token to `/api/v1/admin/refresh` to rotate the pair. Browser clients can use the HttpOnly cookies with `credentials: "include"`.

## Lead request body
```json
{
  "first_name": "Jane",
  "last_name": "Doe",
  "email": "jane@example.com",
  "phone": "(212) 555-0123",
  "zip": "10001",
  "loan_purpose": "rent_utilities",
  "dob": "1995-04-12",
  "monthly_income": 4500,
  "employment_type": "full_time",
  "housing_status": "rent",
  "terms_privacy_consent": true,
  "email_consent": true,
  "tcpa_consent": false,
  "consent_text": {
    "terms_privacy": "PASTE THE EXACT APPROVED TERMS AND PRIVACY CONSENT TEXT HERE",
    "email": "PASTE THE EXACT APPROVED EMAIL CONSENT TEXT HERE",
    "tcpa": ""
  },
  "consent_version": "2026-12-07-v1",
  "page_url": "https://example.com/",
  "referrer": "",
  "utm_source": "newsletter",
  "utm_medium": "email",
  "utm_campaign": "winter",
  "list_id": "",
  "sid": "",
  "cid": "",
  "form_version": "v1",
  "turnstile_token": "",
  "website": ""
}
```

Allowed enums:
- `loan_purpose`: `rent_utilities`, `vehicle_repair`, `medical_bills`, `debt_consolidation`, `moving`, `other`
- `employment_type`: `full_time`, `part_time`, `self_employed`, `retired`, `benefits_disability`, `not_employed`
- `housing_status`: `rent`, `own`

The frontend must send the exact consent text shown to the applicant. The server stores it with each consent decision and timestamp. Update `CONSENT_VERSION` whenever approved consent copy changes. Never pre-check consent in the browser.

## Frontend connection
Set frontend environment:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```
Then submit to `${process.env.NEXT_PUBLIC_API_URL}/lead`.

## Security notes before production
- Set strong unique `PII_ENCRYPTION_KEY` and `JWT_SECRET` values; keep them in a secrets manager. Back up the encryption key securely or encrypted PII cannot be recovered.
- Set `TURNSTILE_SECRET_KEY` and implement the matching Turnstile widget in the frontend before production. CAPTCHA is intentionally bypassed only in development when no secret is configured.
- Deploy behind HTTPS, use a managed PostgreSQL service with encryption at rest, restrict DB/network access, and rotate credentials.
- Replace the simple shared admin API key with proper admin authentication (hashed passwords, MFA, short-lived sessions, audit logs, role-based access) before exposing admin endpoints publicly.
- Add email MX verification, suppression/unsubscribe workflow, email delivery, session-recording vendor evidence integration (if used), and retention/deletion automation before launch.
- Do not use this starter as legal approval. Have qualified US counsel review TCPA, email, privacy, state lending/advertising, and record-retention requirements. Confirm whether collecting these fields is appropriate for the actual business model.
- Do not log request bodies: DOB and income must never appear in logs.
