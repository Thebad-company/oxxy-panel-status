# Oxxy.in - Frontend Technical Specification

The Oxxy.in frontend is engineered to be a premium, buttery-smooth Web App prioritizing perceived performance, stunning animations, and mobile-first responsiveness.

## Technology Stack

- **Core Framework**: React 18
- **Build Tool**: Vite (Lightning-fast HMR and optimized production bundling)
- **Styling**: Tailwind CSS + standard CSS modules for isolated complex animations.
- **Animations**: Framer Motion (for hardware-accelerated, dynamic UI transitions).
- **Routing**: React Router DOM
- **State Management**: React Context API (`AuthContext`, `CartContext`) for lightweight global state. Avoids Redux boilerplate.
- **Icons**: Lucide React

## Key Frontend Features

1. **Local Asset Serving**: All core static assets (logos, UI images) are served directly from the frontend `/public` directory to guarantee instant LCP (Largest Contentful Paint) and bypass backend wake-up times.
2. **Contextual State**:
   - `CartContext`: Manages local storage persistent cart, computing totals, and managing checkout states.
   - `AuthContext`: Syncs supabase session tokens and exposes login/logout methods across the app.
3. **Optimistic UI Updates**: Buttons immediately reflect state states (e.g., "Adding..." -> "Added") before API responses settle, keeping the app feeling responsive.
4. **Modular Components**:
   - `/components`: Reusable UI elements (ProductCards, Modals, Buttons).
   - `/pages`: Route-level container components (Home, Category, Checkout, Dashboard).
   - `/layouts`: Global wrappers (Navbar + Footer) outlining app structure.

## API Integration (`authClient.js`)
A centralized custom fetch wrapper is used for all backend communication:
- Automatically injects JWT Bearer tokens.
- Normalizes API base URLs automatically switching between `localhost` and `production` URLs.
- Handles global error catching and network failure fallback UI.
