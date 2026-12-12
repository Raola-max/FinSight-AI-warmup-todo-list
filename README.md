# ATF Warmup To-Do List - FinSight AI

## What was built
A to-do list web app for the ATF Team Warmup. Team FinSight AI.
Users sign up, log in, create lists, rename and delete lists, add, edit, mark done and undone, and delete items.
Done items are struck through and moved to the bottom. Each list shows how many items are open.
Stretch goals included: due dates with Overdue highlight, filter All / Open / Done, Clear completed, dark mode.

## Stack and hosting
- Frontend: plain HTML, CSS, JavaScript, no build step
- Backend: Supabase Auth + Supabase Postgres
- Hosting: Vercel, public HTTPS URL
- Security: passwords are never stored in plain text, Supabase Auth hashes them. Row Level Security blocks one user from reading or changing another user's data. No secrets in the repo. Only the anon key is in config.js, never the service role key.

## How to run it locally
1. Create a Supabase project at supabase.com
2. In Supabase, open SQL Editor, paste all of supabase.sql, Run
3. In Supabase, go to Authentication, Settings, turn OFF Confirm email, for the warmup test, so test users can log in at once
4. In Supabase Project Settings, API, copy the Project URL and anon key
5. Copy config.example.js to config.js and paste your URL and anon key there
6. Serve the folder locally, for example: `npx serve .` or `python -m http.server 8000`
7. Open http://localhost:8000, sign up, create a list, add an item

## How to deploy
1. Push this repo to 【entity-GitHub¦canonical_name=GitHub】, public, without config.js
2. In Vercel, Import Project from 【entity-GitHub¦canonical_name=GitHub】, Deploy, no build settings needed
3. After deploy, you need config.js on the live site. In Vercel, add your config.js file with your real URL and anon key, or upload it in the project settings. Do not commit config.js to 【entity-GitHub¦canonical_name=GitHub】.
4. Copy the Vercel HTTPS URL for ATF submission

## Test account
Create this account in the app after deploy, for judges:
- Email: demo@finsightai.example
- Password: set a strong password in the app, do not commit it here
- Then create one list named FinSight AI Warmup, with at least one done item and one open item
- Put the real test email and password in the ATF submission form, not in this README if the repo is public

## Known issues
- No password reset screen in this version, use Supabase Auth reset if needed
- No list sharing, lists are private to each user by design
- App needs Supabase config to work, without config.js it shows Setup needed

## Team
FinSight AI, ATF AI Challenge, warmup deadline 18 Dec 2026, 16:13 UTC