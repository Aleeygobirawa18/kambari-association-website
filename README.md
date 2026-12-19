# Association of Kambari Tribe — Kano State Chapter

Independent React + TypeScript + Vite rebuild, prepared for Netlify.

## Included
- 11 routes: Home, About, Culture, Leadership, Membership, News & Events, Gallery, Donations, Members' Portal, Downloads and Contact.
- Supplied association crest in `public/images/kambari-association-logo.jpg`.
- Responsive mobile navigation and layouts, keyboard focus indicators, skip link and reduced-motion support.
- Netlify-ready Contact and Membership form markup.
- Netlify SPA redirects and SEO starter files.

## Run locally
Install Node.js 20+, then run:
```bash
npm install
npm run dev
```
For a production build:
```bash
npm run build
npm run preview
```
Vite creates the deployable `dist/` folder.

## Deploy to Netlify
1. Extract this ZIP on your computer.
2. Create a GitHub repository and upload/push the **contents** of the extracted folder.
3. In Netlify choose Add new site → Import an existing project → GitHub.
4. Select the repository. Build command: `npm run build`. Publish directory: `dist`.
5. Deploy. Netlify assigns a temporary `*.netlify.app` URL.
6. Set `VITE_SITE_URL` to that exact URL in Netlify environment variables and redeploy.
7. In Netlify Forms, confirm form detection is enabled. Test both Contact and Membership forms on the deployed site.

## Environment variables and secrets
`.env.example` is a template. `VITE_SITE_URL` is public, not secret. Supabase variables are reserved for future member authentication and are not currently used. Never put a Supabase `service_role` key, database password or other server secret in frontend code or any `VITE_` variable.

## Members' Portal status
The two paths are shown separately: new users apply for membership; existing users see a login screen. Real authentication, password recovery, member records and private content are NOT connected. Configure a secure authentication provider and server-side authorisation before accepting member logins. The current login form deliberately does not claim to authenticate.

## Forms
Contact and Membership forms are prepared for Netlify Forms. Live form delivery is not verified; test after deployment. Newsletter was not added because no newsletter service or consent process was provided.

## Update content
- Add approved community photographs to `public/images/`.
- Update Gallery in `src/App.tsx` with the actual image filenames, captions and accurate alt text.
- Replace leadership placeholders only after the chapter approves names and biographies.
- Put approved documents in `public/documents/` and link them from Downloads.
- Confirm cultural spellings, external links and image permissions with the association.

## SEO
After first deploy, replace the sample hostname in `public/robots.txt` and `public/sitemap.xml` with the actual Netlify URL. Set `VITE_SITE_URL` to the same URL and redeploy. When a custom domain is purchased, update all three locations.

## Rollback
Netlify → Deploys → select the last known-good deployment → Publish deploy. Alternatively revert the faulty GitHub commit and let Netlify redeploy.

## Before public launch
- Add the high-resolution logo and approved photographs.
- Verify cultural facts and external links with the association.
- Add approved leadership directory and documents.
- Confirm Netlify Forms detection, then test real submissions.
- Configure form notifications and an approved privacy notice.
- Configure actual member authentication or keep the portal clearly marked as not activated.
- Set Netlify URL in SEO files and `VITE_SITE_URL`.
- Run `npm install` and `npm run build`; test on phone, tablet and desktop.
- Check the live website over HTTPS.

## Verification status
This is a generated source project, not a live deployment. No production build, Netlify form delivery, member authentication, Lighthouse score, live console check or cross-device browser test is claimed as passed. Run and record those checks before announcing launch.
