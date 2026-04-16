# Oxxy.in - Database Documentation

Oxxy.in utilizes **Supabase (PostgreSQL)** as its core database engine. It leverages Supabase's built-in authentication tightly integrated with the database layer via Row Level Security (RLS).

## Schema Definitions

The architecture centers around the following foundational tables:

### 1. `users` Table
Stores non-sensitive core identity data. Kept in sync with Supabase Auth (`auth.users`).
- `id` (uuid, primary key, references `auth.users`)
- `email` (string, unique)
- `created_at` (timestamp, default now())

### 2. `products` Table
The central catalog storing what can be sold.
- `id` (string, primary key)
- `title` (string)
- `description` (text)
- `price` (string/formatted text)
- `price_value` (numeric)
- `image` (string, absolute URL paths)
- `category_id` (string, index)

### 3. `orders` Table
Tracks transient checkouts and intent creation.
- `id` (uuid, primary key)
- `order_number` (string)
- `user_id` (uuid, foreign key, optional if guest checkout allowed)
- `amount` (numeric)
- `status` (enum: PENDING, SUCCESS, FAILED)
- `created_at` (timestamp)

### 4. `user_purchases` Table
The permanent ledger granting a user access to a digital product.
- `id` (uuid, primary key)
- `user_id` (uuid, foreign key)
- `product_id` (string, foreign key)
- `order_id` (uuid, foreign key)
- `granted_at` (timestamp)

## Supabase specifics
- **Row Level Security (RLS)** is enabled on all tables.
  - Users can strictly `SELECT` their own records in `user_purchases` (`where auth.uid() = user_id`).
  - No public inserts directly from the frontend to critical tables (`user_purchases` or `orders`); mutations are handled via secure secure Service keys in the Node.js backend environment.
