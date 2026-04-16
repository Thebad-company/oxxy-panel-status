# Oxxy.in - System Architecture

Oxxy.in is a high-performance, premium digital storefront tailored for digital/physical product sales. The architecture is a modular, dual-tier Client-Server application, built for scalability, fast loading speeds, and robust security.

## High-Level Diagram

```text
[ Client Device ] <---> [ Frontend (React / Vite via CDN) ]
                                 |
                                 v
                     [ Backend API (Node.js / Express) ]
                                 |
            +--------------------+--------------------+
            |                                         |
            v                                         v
   [ Supabase (PostgreSQL) ]                [ Payment Gateway (Cashfree) ]
    - Database                               - Order Creation
    - Auth & JWT                             - Webhook Processing
    - Storage (Assets)
```

## Core Components

1. **Frontend (Client Tier)**
   - Hosted on a global CDN (e.g., Vercel / Netlify).
   - Responsible for UI rendering, routing, localized caching.
   - Communicates strictly with the Backend API (no direct DB access for sensitive flows, though public static assets can be fetched directly).

2. **Backend (App Server Tier)**
   - A Node.js/Express monolith providing RESTful APIs.
   - Hosted on a reliable PAAS (e.g., Render / Heroku / DigitalOcean).
   - Acts as the central orchestrator: handles auth validation, secure checkout flows, data mutations, and payment webhook processing.

3. **Database & Auth (Data Tier)**
   - Powered by Supabase (Managed PostgreSQL).
   - Handles User Authentication (Magic Links / Email-Password) and generates JWTs.
   - Stores configuration, product catalogs, and transactional order histories.

4. **External Integrations**
   - **Payments**: Cashfree (or similar) for secure transaction processing.
   - **Emails**: Nodemailer + SMTP (or SendGrid/Resend) for transactional receipts and OTPs.

## Directory Structure Strategy
The project follows a localized monorepo structure for developer velocity:
```
/oxxy.in
  /frontend       # React + Vite Application
  /backend        # Node.js Express Server
  /docs           # Architectural documentation
```
