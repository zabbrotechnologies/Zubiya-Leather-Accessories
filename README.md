# Zubiya Leather Accessories

A full-stack Next.js App Router e-commerce storefront and admin console for **Zubiya Leather Accessories**, backed by **Neon Postgres**, **Neon Object Storage**, **Google OAuth 2.0**, and deployed on **Vercel**.

## Tech Stack

- **Framework**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS (`Space Grotesk` + `Inter`)
- **Database**: Neon Postgres (`pg`)
- **Object Storage**: Neon S3-Compatible Object Storage (`@aws-sdk/client-s3`, `assets` bucket)
- **Authentication**: Google OAuth 2.0 + Email/Password (`scrypt` hashing + HMAC-SHA256 HTTP-only session cookies)
- **Hosting**: Vercel

## Key Routes

- `/` — Storefront home (Hero, Category Index, Featured Objects, Craftsmanship)
- `/collections/[category]` — Dynamic collection pages (`/collections/all`, `/collections/bags`, `/collections/wallets`, `/collections/belt`, etc.) with search (`?q=`)
- `/products/[id]` — Dynamic product detail pages with swatch selector, optional 3-letter blind-deboss monogramming, and specs
- `/heritage` — Craftsmanship, hide provenance, leather care, and lifetime stitch warranty
- `/signin` — Sign-In / Sign-Up with Google OAuth and email/password
- `/account` — Customer account dashboard (Overview, My Orders, Saved Wishlist, Saved Addresses, Profile)
- `/checkout` — Checkout with auto-filled user profile/addresses, Indian States/UTs dropdown, and order validation
- `/admin` — Protected Admin Console (Products CRUD, Neon Object Storage image uploads, Category Add/Delete, Orders management, Users list)

## Environment Variables

Create a `.env.local` file for local development (and configure the same keys in **Vercel Project Settings → Environment Variables**):

```env
GOOGLE_CLIENT_ID=<your-google-oauth-client-id>
GOOGLE_CLIENT_SECRET=<your-google-oauth-client-secret>
AUTH_SECRET=<random-32-char-session-secret>
ADMIN_EMAILS=<comma-separated-admin-emails>
ADMIN_PASSWORD=<admin-login-password>
DATABASE_URL=<neon-postgres-pooled-connection-string>
AWS_ENDPOINT_URL_S3=<neon-object-storage-s3-endpoint>
AWS_ACCESS_KEY_ID=<neon-storage-access-key-id>
AWS_SECRET_ACCESS_KEY=<neon-storage-secret-access-key>
AWS_REGION=us-east-2
NEON_STORAGE_BUCKET=assets
```

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Production Build

```bash
npx tsc --noEmit
npm run build
npm run start
```
