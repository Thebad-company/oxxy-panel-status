# Oxxy.in - Backend Technical Specification

The Oxxy.in backend is built in Node.js, functioning as a robust, secure REST API server. It is strictly monolithic to minimize operational complexity but cleanly separated by functional modules.

## Technology Stack

- **Runtime**: Node.js
- **Server Framework**: Express.js
- **Environment config**: `dotenv` loading variables automatically.
- **Dependency Management**: `npm`
- **Database Client**: `@supabase/supabase-js`.
- **Cors Headers**: `cors` module.

## Core Modules & Duties

1. **Routing & Controllers (`/routes`, `/controllers`)**
   - **`api/auth`**: Validates JWTs, requests OTP codes via magic links, processes profile fetches.
   - **`api/payment`**: Interfaces with the Payment Gateway (e.g., Cashfree). Creates secure server-side orders before passing session IDs to the client.
   - **`api/webhook`**: Listens for asynchronous payment success notifications (server-to-server).

2. **Middleware (`/middleware`)**
   - **Authentication (`authMiddleware.js`)**: Inspects incoming API headers for `Authorization: Bearer <token>`. Validates the JWT cryptographically via Supabase before allowing the route to proceed.
   - **Error Handling**: Global try/catch wrappers returning standardized JSON payload structures.

3. **Services (`/services`)**
   - Abstracts logic separated from HTTP controllers.
   - **Supabase Service**: Singleton client initialization. Handles DB read/writes safely.
   - **Email Service**: Uses Nodemailer + SMTP to distribute order confirmations or access codes asynchronously.

## Startup & Execution flow
The main entry point is `server.js`.
1. Bootstraps environment variables.
2. Initializes middleware (`express.json()` and `cors`).
3. Registers API namespace (`app.use('/api', routes)`).
4. Listens on a configured port (usually `8787`).
