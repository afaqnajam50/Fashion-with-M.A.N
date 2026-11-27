# M.A.N 3D SHOPPING STORE
React + Vite + Three.js (react-three-fiber) + Supabase. Pakistan (PKR, Cash on Delivery). Fully portable: no Bolt/vendor dependency; the build is static files.

## Run locally
1. Extract the ZIP, open a terminal in the folder. Install Node.js 18+.
2. `npm install`
3. Copy `.env.example` to `.env`. Without keys the site runs in clearly labelled **DEMO MODE** (sample products, browser-only data, no real login/admin).
4. `npm run dev` → open the printed URL.

## Configure Supabase (free tier works)
1. Create a project at supabase.com. In Project Settings > API copy the URL and the **anon** key into `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Never use the service-role key in this project.
2. SQL Editor → paste and run `supabase/schema.sql` (tables, indexes, RLS policies, the `product-media` storage bucket and its policies).
3. Register on your site, then in SQL Editor run (your email): `update profiles set is_admin=true where id=(select id from auth.users where email='you@example.com');`
4. Open `/#/admin` while logged in. Only users with `is_admin=true` pass; RLS enforces this in the database too.
5. Authentication > URL Configuration: add your live domain as Site URL. For testing you may disable email confirmation.
6. Add products in Admin; upload images and optional `.glb/.gltf` models (keep models under ~5 MB for low-end PCs; compress with gltf-transform/Draco).

## Build & host
`npm run build` creates `dist/`. Upload the **contents** of `dist` to any static host (cPanel `public_html`, Netlify, Cloudflare Pages, VPS/Nginx). It uses hash routing (`/#/shop`), so no server rewrite rules are needed. Set the two env vars before building (they are baked in at build time).

## Customize
WhatsApp number: `src/App.jsx` (`wa.me/92...`). Delivery fee/free threshold: `src/pages/Orders.jsx` (`FEE`, `FREE`). Replace policy texts in `src/pages/Info.jsx` with your own reviewed text.

## Known limits
Checkout requires login when Supabase is on. Stock is not auto-reduced on order (adjust in Admin). Delivery fee is computed in the browser; for strict integrity add a database trigger.
