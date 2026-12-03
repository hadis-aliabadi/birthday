Vercel password protection patch for the existing static Birthday Surprise project

Keep your existing index.html, script.js, style.css, images, audio and other assets in the project root.
Copy these files/folders into that same root. Do not move your existing files into public/.

1) Install the Vercel helper:
   npm install @vercel/functions

2) Add environment variables in Vercel:
   Project -> Settings -> Environment Variables
   SITE_PASSWORD = the password you will share with the recipient
   SESSION_SECRET = a long random secret, different from SITE_PASSWORD

   Generate SESSION_SECRET locally with:
   openssl rand -hex 32

3) Add the same variables to a local .env file only if you want to test locally.
   Never commit .env. The .env.example file is only a template.

4) Deploy again. The recipient opens the normal site URL, enters the password,
   and receives an HttpOnly signed cookie valid for 12 hours.

The proxy protects the home page and every static asset (including script.js,
style.css and audio). Only /login.html and /api/login are exempted so the
login screen and password submission can load.

Important: do not create a second vercel.json if your project already has one.
Merge the "proxy" configuration into the existing JSON instead.
