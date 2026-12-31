# For Zainab ❤️

A romantic, mobile-first React (Vite) + Framer Motion experience for Zainab, paired with a Vercel serverless API (`/api/response.js`) backed by MongoDB Atlas and a private `/admin` page to view her reply.

## Features

- Deep wine-to-black glassmorphic theme with rose pink and soft gold accents
- Floating hearts, falling rose petals, and soft Web Audio music box (play/pause)
- Six guided sections with smooth transitions and a **Next ❤️** button:
  1. Animated envelope with wax seal (*"Zainab, I have something for you..."*)
  2. Typewriter apology letter
  3. Polaroid photo gallery with captions & lightbox preview
  4. Three 3D flip promise cards
  5. Forgiveness question with optional message saved to MongoDB Atlas (confetti & hearts for *Yes*, gentle reassurance for *Let me think*)
  6. Interactive New Year 2027 fireworks canvas
- Private `/admin` view protected by `ADMIN_KEY` sent via request header (`x-admin-key`)

## Customize Photos & Music

- **Photos**: Place your images in `public/photos/` (for example `photo-1.jpg` … `photo-4.jpg`) and update the `src` and `caption` values in [`src/data/photos.js`](./src/data/photos.js). Until then, tasteful romantic placeholder artwork is displayed automatically.
- **Music**: Built-in soft romantic music box plays cleanly with zero external audio files.

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

> Note: `vite dev` runs the frontend only. To test `/api/response` locally, install the Vercel CLI (`npm i -g vercel`) and run `vercel dev` with your `.env` values configured.

## MongoDB Atlas Setup

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access and copy your connection string (`MONGODB_URI`).
3. Under **Network Access**, allow access from Vercel serverless functions (e.g., `0.0.0.0/0` for a personal project, using a strong database password).

## Deploy to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Vite**).
3. Add these **Environment Variables** in Vercel Project Settings (never prefix with `VITE_`):
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `MONGODB_DB` — optional database name (defaults to `for_zainab` or the DB in your URI)
   - `ADMIN_KEY` — a strong secret passphrase for `/admin`
4. Click **Deploy**.
5. Share the root URL (`/`) with Zainab. Visit `/admin` and enter your `ADMIN_KEY` to read her reply.

## Security Notes

- `MONGODB_URI` and `ADMIN_KEY` are read exclusively inside `/api/response.js` on the server.
- `GET /api/response` compares the admin key using a constant-time hash comparison.
- `POST /api/response` validates `choice` (`"yes"` or `"think"`) and enforces a 1,000-character message limit.
- Responses are served with `Cache-Control: no-store`.
