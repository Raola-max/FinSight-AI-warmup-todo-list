# FinSight AI - ATF Warmup To-Do List

Team: FinSight AI
Challenge: ATF AI Challenge - Warmup Exercise
Product: To-Do List Web App
Warmup deadline: 18 Dec 2026, 16:13 UTC
No real personal data. Test data only.

## What was built

A simple to-do list web app with user accounts.

A first-time user can sign up, create a list, add an item, tick it done, and see it still there after log out and log in again, without instructions.

### Authentication

- Sign up with email and password
- Log in and log out
- Session persists across page refreshes until the user logs out or it expires
- Signed-out visitors cannot see or reach any list data, they are sent to the login page
- Clear errors for wrong credentials, duplicate accounts, and empty fields
- Show and hide password toggle on the password field, eye button on the trailing side

### Lists

- Create a new list with a name
- Rename a list
- Delete a list, with a confirmation step
- See all of your own lists, and only your own lists

### Items

- Add an item to a list
- Edit an item text
- Mark an item as done, and mark it as not done again
- Done items are visibly different from open items, struck through and moved to the bottom
- Delete an item
- Each list shows how many items are open

### Data

- All lists and items are stored on the server in Supabase, not only in the browser
- A user who logs in from a different browser or device sees the same lists and items
- One user can never read or change another user's data, including by editing URLs or API requests. This is enforced by Supabase Row Level Security.

### UX polish

- Clearer empty filters: if Open has zero open tasks, the app shows "No open tasks right now. Nice work, you are all caught up." If Done has zero completed tasks, it shows "No completed tasks yet. Tick an item done and it will show here."
- Friendlier rate-limit notice: if Supabase returns too many requests, the app shows a calm countdown, "Too many tries. Please wait 30 seconds, then try again", instead of a raw error.
- Filter a list by All, Open and Done, plus Clear completed button
- Responsive on phone and desktop
- Full keyboard use and screen-reader labels

## Stack and hosting used

- Frontend: HTML, CSS, JavaScript, no framework, no build step
- Backend and Auth: Supabase, Supabase Auth, Supabase PostgreSQL, Supabase Row Level Security
- Hosting, main: Vercel, https://project-5m55d.vercel.app
- Hosting, backup: Netlify, https://finsight-ai-warmup-todo-list.netlify.app/
- Repository: https://github.com/Raola-max/FinSight-AI-warmup-todo-list

The app is a static site. Vercel and Netlify just serve the files. There is no server code.

## How to run it locally

### 1. Clone the repo

```bash
git clone https://github.com/Raola-max/FinSight-AI-warmup-todo-list
cd FinSight-AI-warmup-todo-list