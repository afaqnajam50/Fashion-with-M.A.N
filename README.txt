KHALID SANITARY & ELECTRICAL STORE — WEBSITE + ADMIN DASHBOARD
=============================================================

PACKAGE CONTENTS
----------------
index.html                 Public 3D scrolling website
admin.html                 Secure admin login + dashboard UI
integration.js             Public website database connection
supabase-config.js          Your Supabase Project URL + public key go here
supabase-setup.sql          Database tables, security rules and image bucket
frames/                     Original scrolling-animation frames
models/                     Original 3D wash basin, commode and bathtub models

ADMIN FEATURES
--------------
1. Password-based Supabase login with an explicit admin allow-list.
2. Add, edit and delete products.
3. Set product prices in PKR or leave price blank (shown as Price on request).
4. Update stock status: Available, Low stock or Out of stock.
5. Upload product photos (JPG, PNG or WEBP; maximum 5 MB per image).
6. Publish or hide products on the public website.
7. View customer enquiries submitted through the public website form.
8. Mark enquiries New, Read, Answered or Archived; delete enquiries; open WhatsApp reply.
9. Update store phone, WhatsApp, address, opening hours and Google Maps link.
10. Public website reads the published product catalogue and store details from Supabase.

IMPORTANT: ONE-TIME SUPABASE SETUP IS REQUIRED
----------------------------------------------
The ZIP cannot contain your private Supabase account connection. Complete these steps once.

STEP 1 — Create/open a Supabase project
  - Open https://supabase.com/ and create a project (or use an existing project).
  - Keep your project database password private.

STEP 2 — Create the tables and security policies
  - Open your Supabase project.
  - Open SQL Editor > New query.
  - Open supabase-setup.sql from this package, copy its complete contents and run it.
  - The script creates products, site_settings, enquiries and store_admins tables,
    enables Row Level Security, and creates the public product-images storage bucket.

STEP 3 — Create the owner login
  - In Supabase, open Authentication > Users > Add user.
  - Create the store owner's email and password. Use a strong password.
  - Copy the SQL below, replace the email with the exact account email, and run it
    in SQL Editor. This approves that account as the store administrator:

    insert into public.store_admins (user_id)
    select id from auth.users
    where lower(email) = lower('YOUR_ADMIN_EMAIL')
    on conflict (user_id) do nothing;

  - Replace YOUR_ADMIN_EMAIL before running. Do not share the password.
  - Only a user in public.store_admins can open the admin dashboard after login.

STEP 4 — Connect the website to Supabase
  - In Supabase open Project Settings > API (or API Keys).
  - Copy the Project URL.
  - Copy the public anon key / publishable key. This public browser key is designed
    for frontend use; Row Level Security policies protect the database.
  - Open supabase-config.js in this package.
  - Replace YOUR-PROJECT-ID in KHALID_SUPABASE_URL with your Project URL.
  - Replace YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY with your public anon/publishable key.
  - Save the file.

  NEVER paste a service_role key or secret key into supabase-config.js or any website file.

STEP 5 — Upload to GitHub Pages
  - Extract this ZIP on your computer.
  - Upload/replace all package contents in the ROOT of your existing
    Khalid-sanitary-store GitHub repository.
  - Keep the frames and models folders and their contents. Do not rename them.
  - Make sure index.html, admin.html, integration.js and supabase-config.js are
    in the repository root (same level as each other).
  - Commit the changes and wait for GitHub Pages to publish.

WEBSITE AND ADMIN LINKS
-----------------------
Public website:
https://afaq1406.github.io/Khalid-sanitary-store/

Admin dashboard:
https://afaq1406.github.io/Khalid-sanitary-store/admin.html

HOW TO USE THE DASHBOARD
------------------------
- Sign in with the owner email/password created in Supabase Authentication.
- Open Products to add products, enter prices, set stock, upload photos and publish.
- Open Customer enquiries to read visitor messages and update their status.
- Open Store settings to edit the public phone, WhatsApp, address, hours and map link.
- Public product and store information updates when visitors reload the public website.

NOTES
-----
- The current public website keeps its original cinematic scroll animation and 3D models.
- Existing store details are prefilled: phone 0302 8923749, Shabqaddar Road / Doaba /
  Charsadda address, and daily 8:00 AM–9:00 PM hours. Verify/update them in Store settings.
- Products you create in Admin are stored in Supabase and shown on the public catalogue
  when marked Published. Until Supabase is configured, the original category guide remains.
- Admin enquiries are saved only after Supabase is configured and the SQL setup has run.
- The public WhatsApp form fallback still prepares a WhatsApp message if Supabase is not
  configured; it does not save a database enquiry in that fallback mode.
- Use only product images that you own or have permission to publish.
