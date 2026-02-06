# GunnercFit Workout Tracker

Free workout tracker built for hardgainers. Deployable as a lead magnet with email capture gate.

## Deploy in 5 Minutes (Vercel — Free)

### Step 1: Push to GitHub
```bash
cd gunnercfit-tracker
git init
git add .
git commit -m "GunnercFit Workout Tracker v1"
```
Push to a new GitHub repo (public or private).

### Step 2: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click "Add New Project"
3. Import your gunnercfit-tracker repo
4. Framework preset: **Vite**
5. Click **Deploy**
6. Done. You'll get a URL like `gunnercfit-tracker.vercel.app`

### Step 3: Custom Domain (Optional)
In Vercel dashboard → Settings → Domains → Add `tracker.gunnercfit.com` (or whatever subdomain you want).

## Connect Email Capture

### Using Beehiiv
1. Create a Beehiiv account and publication
2. Go to Grow → Forms → Create Form
3. Copy the form action URL
4. Open `src/App.jsx`, find the `CONFIG` object at the top
5. Set `emailFormAction` to your Beehiiv form URL

### Using MailerLite
1. Create a subscriber group for "Workout Tracker Users"
2. Go to Forms → Embedded Forms → Create
3. Copy the form action URL
4. Set `emailFormAction` in the CONFIG object

### No Email Gate
Leave `emailFormAction` as `null` — the app will show a simple "Start Tracking" button instead.

## Local Development

```bash
npm install
npm run dev
```
Opens at `http://localhost:5173`

## Build for Production

```bash
npm run build
```
Output goes to `dist/` folder.

## Customization

All config lives in the `CONFIG` object at the top of `src/App.jsx`:

```js
const CONFIG = {
  emailFormAction: null,           // Your email form URL
  instagram: "https://instagram.com/gunnercfit",
  tiktok: "https://tiktok.com/@gunnercfit",
  productLink: null,              // Link to paid products (for future upsells)
};
```

## Tech Stack
- React 18 + Vite 5
- Tailwind CSS
- Recharts (progress charts)
- Lucide React (icons)
- localStorage (data persistence)
