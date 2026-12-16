# ExamCraft AI — Vercel Deployment Package

## Files Included
- `index.html` — Mobile & desktop question paper studio with Smart Paper Studio, live A4 pagination, and 12px print/PDF layout.
- `api/generate.js` — Vercel Serverless Function calling Gemini using `process.env.GEMINI_API_KEY`.

## Deploy to Vercel
1. Upload `index.html` and `api/generate.js` to a GitHub repository.
2. Import the repository into **Vercel**.
3. Go to **Project Settings → Environment Variables** and add `GEMINI_API_KEY` with your Gemini API key.
4. Deploy or redeploy the project so the environment variable is active.
