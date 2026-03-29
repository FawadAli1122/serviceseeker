# ServiceSeeker – Local Development & Deployment Guide

This guide covers everything you need to run ServiceSeeker on your local machine after cloning from GitHub, as well as how to deploy it with Docker.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Clone the Repository](#clone-the-repository)
3. [Set Up Supabase](#set-up-supabase)
4. [Configure Environment Variables](#configure-environment-variables)
5. [Install Dependencies & Run Locally](#install-dependencies--run-locally)
6. [Seed the Database (Optional)](#seed-the-database-optional)
7. [Create Your First Admin User](#create-your-first-admin-user)
8. [Run with Docker](#run-with-docker)
9. [Project Structure](#project-structure)
10. [Common Issues & Fixes](#common-issues--fixes)

---

## Prerequisites

Make sure you have the following installed before you begin:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v20 or later | https://nodejs.org |
| npm | v10 or later | (comes with Node.js) |
| Git | any recent | https://git-scm.com |
| Docker Desktop | v24 or later | https://docker.com/products/docker-desktop *(only for Docker deployment)* |

---

## Clone the Repository

```bash
git clone https://github.com/FawadAli1122/serviceseeker.git
cd serviceseeker
```

---

## Set Up Supabase

ServiceSeeker uses [Supabase](https://supabase.com) as its backend (database, auth, storage). Follow these steps to create your free project:

### Step 1 – Create a Supabase project

1. Go to https://supabase.com and sign in (or create a free account).
2. Click **New Project**.
3. Choose a name (e.g. `serviceseeker`), set a strong database password, and pick a region close to you.
4. Wait ~2 minutes for the project to be provisioned.

### Step 2 – Run the database schema

1. In your Supabase dashboard, click **SQL Editor** in the left sidebar.
2. Click **New Query**.
3. Open the file `supabase/schema.sql` from this repository and paste its contents into the editor.
4. Click **Run** (or press Ctrl+Enter / Cmd+Enter).
5. You should see "Success. No rows returned."

### Step 3 – Apply Row Level Security policies

1. Create another new query in SQL Editor.
2. Open `supabase/rls.sql` and paste its contents.
3. Click **Run**.

### Step 4 – Apply Site Settings table

1. Create another new query in SQL Editor.
2. Open `supabase/site_settings.sql` and paste its contents.
3. Click **Run**.

### Step 5 – Create a Storage bucket

1. Go to **Storage** in the left sidebar.
2. Click **New Bucket**.
3. Name it `avatars`.
4. Check **Public bucket** (so profile images are publicly accessible).
5. Click **Create bucket**.

### Step 6 – Enable Email Auth

1. Go to **Authentication → Providers**.
2. Make sure **Email** is enabled (it is by default).
3. Optionally configure your SMTP settings under **Authentication → Email Templates** for production use. For local dev the default Supabase mailer works fine.

### Step 7 – Copy your API keys

1. Go to **Project Settings → API**.
2. Copy the following three values — you'll need them in the next step:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role / secret key** → `SUPABASE_SERVICE_ROLE_KEY` *(keep this secret!)*

---

## Configure Environment Variables

```bash
# Copy the template
cp .env.example .env.local
```

Open `.env.local` in your editor and fill in the values:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...

# App URL — use localhost for development
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Important:** Never commit `.env.local` to Git. It is already listed in `.gitignore`.

Also update your Supabase **Auth → URL Configuration**:
- **Site URL**: `http://localhost:3000`
- **Redirect URLs**: Add `http://localhost:3000/**`

---

## Install Dependencies & Run Locally

```bash
# Install packages
npm install

# Start the development server
npm run dev
```

Open http://localhost:3000 in your browser. The app should be running!

### Other useful scripts

```bash
npm run build    # Build for production
npm run start    # Start production build (after npm run build)
npm run lint     # Run ESLint
```

---

## Seed the Database (Optional)

To populate the database with sample categories so you can explore the UI immediately:

1. Go to your Supabase **SQL Editor**.
2. Run the following SQL to add starter categories:

```sql
INSERT INTO public.categories (name, slug, icon, description, is_active) VALUES
  ('Plumbing',          'plumbing',          '🔧', 'Water pipes, fixtures, and drainage',          TRUE),
  ('Electrical',        'electrical',        '⚡', 'Wiring, panels, and electrical repairs',        TRUE),
  ('Cleaning',          'cleaning',          '🧹', 'Home and office cleaning services',             TRUE),
  ('Landscaping',       'landscaping',       '🌿', 'Lawn care, gardening, and outdoor work',        TRUE),
  ('Painting',          'painting',          '🎨', 'Interior and exterior painting',                TRUE),
  ('Carpentry',         'carpentry',         '🪚', 'Furniture, cabinets, and woodwork',             TRUE),
  ('HVAC',              'hvac',              '❄️', 'Heating, ventilation, and air conditioning',    TRUE),
  ('Moving',            'moving',            '📦', 'Residential and commercial moving services',    TRUE),
  ('Tutoring',          'tutoring',          '📚', 'Academic tutoring and private lessons',         TRUE),
  ('Photography',       'photography',       '📷', 'Events, portraits, and commercial photography', TRUE),
  ('Personal Training', 'personal-training', '💪', 'Fitness coaching and personal training',        TRUE),
  ('Pet Care',          'pet-care',          '🐾', 'Dog walking, grooming, and pet sitting',        TRUE);
```

---

## Create Your First Admin User

The admin panel is at `/admin`. To access it, your user account must have the `admin` role in the database.

### Steps:

1. Register a new account at `/auth/register`.
2. Verify your email (click the link Supabase sends you).
3. Go to your Supabase dashboard → **Table Editor → profiles**.
4. Find your user row (by email) and change the `role` column from `customer` to `admin`.
5. Click **Save**.
6. Navigate to http://localhost:3000/admin — you should now have access.

---

## Run with Docker

### Option A – Docker Compose (recommended)

Make sure Docker Desktop is running, then:

```bash
# 1. Copy and fill in environment variables
cp .env.example .env.local

# 2. Build and start the container
docker compose up --build

# 3. Open http://localhost:3000
```

To run in the background:
```bash
docker compose up --build -d
```

To stop:
```bash
docker compose down
```

To rebuild after code changes:
```bash
docker compose up --build --force-recreate
```

### Option B – Build image manually

```bash
# Build the image (pass your env values as build args)
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co \
  --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ... \
  --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:3000 \
  -t serviceseeker .

# Run the container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ... \
  -e SUPABASE_SERVICE_ROLE_KEY=eyJ... \
  -e NEXT_PUBLIC_SITE_URL=http://localhost:3000 \
  serviceseeker
```

### Docker Notes

- The Dockerfile uses **Next.js standalone output** for a minimal production image (~200MB).
- The `SUPABASE_SERVICE_ROLE_KEY` is passed at **runtime** only (not baked into the image), keeping it secure.
- `NEXT_PUBLIC_*` variables must be passed at **build time** because they are inlined into the JavaScript bundle.

---

## Project Structure

```
serviceseeker/
├── src/
│   ├── app/                      # Next.js App Router pages
│   │   ├── page.tsx              # Homepage
│   │   ├── about/                # About page
│   │   ├── providers/            # Provider listings & detail
│   │   ├── jobs/                 # Job listings
│   │   ├── auth/                 # Login, register, verify, signout
│   │   ├── dashboard/            # Authenticated user dashboard
│   │   │   ├── page.tsx          # Overview
│   │   │   ├── profile/          # Provider profile editor
│   │   │   ├── listings/         # Job listing management (CRUD)
│   │   │   ├── messages/         # Messaging interface
│   │   │   ├── reviews/          # Reviews received
│   │   │   └── suggest-category/ # Category suggestion form
│   │   ├── admin/                # Admin panel (role: admin only)
│   │   │   ├── page.tsx          # Admin overview & stats
│   │   │   ├── categories/       # Category management
│   │   │   ├── providers/        # Provider approval workflow
│   │   │   ├── users/            # User management
│   │   │   ├── reviews/          # Review moderation
│   │   │   ├── category-requests/# Category request review
│   │   │   └── settings/         # Site customization (logo, colors, name)
│   │   └── api/
│   │       └── upload/           # Image upload endpoint
│   ├── components/               # Reusable UI components
│   ├── lib/                      # Supabase clients, utils, validations, site-settings
│   ├── types/                    # TypeScript type definitions
│   ├── hooks/                    # Custom React hooks
│   └── middleware.ts             # Route protection
├── supabase/
│   ├── schema.sql               # Database schema (run first)
│   ├── rls.sql                  # Row Level Security policies
│   ├── seed.sql                 # Optional seed data
│   └── site_settings.sql        # Site customization table
├── public/                      # Static assets
├── Dockerfile                   # Production Docker image
├── docker-compose.yml           # Docker Compose configuration
├── .env.example                 # Environment variable template
└── next.config.js               # Next.js configuration
```

---

## Common Issues & Fixes

### "Invalid API key" / 401 errors
- Double-check that `.env.local` has the correct Supabase URL and keys.
- Make sure there are no trailing spaces in your `.env.local` values.

### Auth redirect loops
- Verify that your Supabase **Site URL** and **Redirect URLs** include `http://localhost:3000`.
- Go to Supabase → Authentication → URL Configuration.

### "relation does not exist" database errors
- The schema hasn't been applied yet. Run `supabase/schema.sql` in the SQL Editor.
- Then run `supabase/rls.sql`, then `supabase/site_settings.sql`.

### Admin panel shows "Access Denied" / redirects to dashboard
- Your user's `role` in the `profiles` table is not `admin`.
- Update it manually in Supabase → Table Editor → profiles.

### Images not loading from Supabase Storage
- Make sure the `avatars` bucket exists and is set to **public**.
- The `next.config.js` already whitelists `*.supabase.co` for `next/image`.

### Docker build fails with "output: standalone"
- Ensure you are using Next.js 14+ (already set in `package.json`).
- The `output: 'standalone'` setting is already configured in `next.config.js`.

### Port 3000 already in use
```bash
# Find what's using port 3000
npx kill-port 3000
# or
lsof -i :3000 && kill -9 <PID>
```

---

## Deployment to Production

For a quick cloud deployment without Docker, use **Vercel**:

1. Push your repository to GitHub.
2. Go to https://vercel.com → New Project → Import your repo.
3. Add all environment variables from `.env.example` in the Vercel dashboard.
4. Set **NEXT_PUBLIC_SITE_URL** to your production domain (e.g. `https://serviceseeker.com`).
5. Update Supabase Auth → URL Configuration with your production domain.
6. Deploy!

For Docker-based production deployment (VPS/cloud VM):
1. Copy `docker-compose.yml` and `.env.example` to your server.
2. Fill in production values in `.env.local`.
3. Run `docker compose up --build -d`.
4. Set up Nginx as a reverse proxy pointing to port 3000.
5. Use Certbot for HTTPS (Let's Encrypt).

---

*Built with Next.js 14, Supabase, Tailwind CSS, and shadcn/ui.*
