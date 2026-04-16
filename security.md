# Oxxy.in - Security Policies

Oxxy.in mandates rigorous security checks given that it handles sensitive personal data (PII) and processes financial transactions via a Payment Gateway.

## 1. Authentication Layer (JWT)
- Uses Supabase Auth (`@supabase/supabase-js`) for identity verifications.
- **Stateless Verification**: The backend verifies JWTs cryptographically using the Supabase JWT secret. No session IDs are stored directly on our Nodes.
- **Magic Links/OTPs**: Phishing-resistant, passwordless authentication mitigates credential stuffing attacks.

## 2. Authorization & Database Layer (Supabase RLS)
- **Row Level Security (RLS)** is strictly enabled across all tables.
- Frontend queries can ONLY read their own records (e.g. `auth.uid() = user_id`) on private tables like `user_purchases`.
- The `products` table has its RLS configured for `Public Read`, but restricted `Admin-Only Write`.

## 3. Financial Security & Webhooks
- **Server-Side Order Generation**: The frontend NEVER generates transaction IDs. Calls are made strictly to the backend `create-order` endpoint.
- **Webhook Verifications**: 
  - The payment gateway (Cashfree/Razorpay) posts asynchronous success hits to our `/api/webhook` routes.
  - The backend universally calculates and verifies the incoming **cryptographic signature** (HMAC-SHA256) matching the payload body before updating `orders` tables to prevent spoofed success payloads.

## 4. API & Transport Infrastructure
- **CORS Mitigation**: The backend API specifies strict `ALLOWED_ORIGINS` dynamically. Wildcard origins (`*`) are prohibited in production.
- **HTTPS/TLS**: Render/Vercel enforces strictly secured HTTPS connections. All requests are securely terminated at load balancers.
- **Rate-Limiting**: To prevent API abuse, generic IP-based rate limiting should be established around the authentication and checkout endpoints natively or at the CDN level.

## 5. Input Sanitization
- Even internal IDs are parameterized when communicating with Postgres (handled by Supabase DB connector inherently stopping SQL injection).
- User inputs (such as emails or addresses) undergo basic sanitation parsing prior to backend processing or Supabase injection.
