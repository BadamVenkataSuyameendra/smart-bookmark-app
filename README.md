# Smart Bookmark App

A Smart Bookmark Manager built using:

- Next.js (App Router)
- Supabase (Google Auth + Database + Realtime)
- Tailwind CSS
- Deployable on Vercel

---

## Why Supabase?

Supabase is used because this assignment needs three major backend features:

1. Google OAuth Login
2. Database to store bookmarks
3. Realtime updates across tabs

Supabase provides all of these in one platform:

- Supabase Auth → Google OAuth without writing backend code
- Supabase Postgres DB → SQL table for bookmarks
- Supabase RLS (Row Level Security) → ensures bookmarks are private per user
- Supabase Realtime → instantly updates the UI across tabs/devices

This makes the solution secure, scalable, and fast to build.

---

## Features

- Google OAuth login only
- Add bookmark (URL + title)
- Bookmarks are private per user (RLS)
- Realtime update (if you add in one tab, it appears in another tab)
- Delete bookmarks
- Deployable on Vercel

---

## 1) Local Setup

### Step 1: Install dependencies

```bash
npm install
```

### Step 2: Add env variables

Create a `.env.local` file and copy from `.env.local.example`

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

### Step 3: Run the app

```bash
npm run dev
```

Open:

```
http://localhost:3000
```

---

## 2) Supabase Setup (Database + RLS)

Create a Supabase project.

Then go to SQL Editor and run:

```sql
create table public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  url text not null,
  created_at timestamp with time zone default now()
);

alter table public.bookmarks enable row level security;

create policy "Users can view their own bookmarks"
on public.bookmarks
for select
using (auth.uid() = user_id);

create policy "Users can insert their own bookmarks"
on public.bookmarks
for insert
with check (auth.uid() = user_id);

create policy "Users can delete their own bookmarks"
on public.bookmarks
for delete
using (auth.uid() = user_id);
```

---

## 3) Enable Realtime

Supabase Dashboard → Database → Replication → Realtime  
Enable realtime for:

- bookmarks

---

## 4) Enable Google OAuth

Supabase Dashboard → Authentication → Providers → Google → Enable.

Add Redirect URLs:

### Local:
```
http://localhost:3000/dashboard
```

### Vercel:
```
https://YOUR-APP.vercel.app/dashboard
```

Also set Supabase Site URL:

- Local: `http://localhost:3000`
- Prod: `https://YOUR-APP.vercel.app`

---

## 5) Deploy to Vercel

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Smart Bookmark App"
git branch -M main
git remote add origin YOUR_REPO_URL
git push -u origin main
```

### Step 2: Deploy
- Import GitHub repo into Vercel
- Add env vars in Vercel:
  - NEXT_PUBLIC_SUPABASE_URL
  - NEXT_PUBLIC_SUPABASE_ANON_KEY
- Deploy

---

## Common Problems & Fixes

### 1) RLS blocking insert/select
Problem: Bookmarks were not showing or insert was failing.  
Reason: RLS was enabled but policies were missing.  
Fix: Added correct RLS policies for `select`, `insert`, and `delete`.

---

### 2) Google OAuth redirect mismatch
Problem: Google login failed with `Error 400: redirect_uri_mismatch`.  
Reason: Redirect URI was not added correctly in Google Cloud Console.  
Fix: Added correct redirect URIs in both:
- Google Cloud Console
- Supabase Auth settings

---

### 3) Realtime not working
Problem: Bookmarks were updating only after refresh.  
Reason: Realtime publication did not include the bookmarks table.  
Fix: Enabled realtime replication for `bookmarks` table under:
Database → Publications → `supabase_realtime`.

---

### 4) Realtime websocket showing CLOSED / TIMED_OUT
Problem: Console showed:
- `Realtime status: CLOSED`
- `Realtime status: TIMED_OUT`
- WebSocket closed before connection established  
Reason: WebSockets were blocked in managed browser / system environment.  
Fix: Implemented polling fallback to refresh bookmarks every 2 seconds when realtime fails.

---

### 5) `next` is not recognized
Problem: Running `npm run dev` gave:  
`'next' is not recognized as an internal or external command`  
Reason: Node modules were not installed.  
Fix: Ran:
```bash
npm install

