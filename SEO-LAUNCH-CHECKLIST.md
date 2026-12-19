# SEO launch checklist

The final Netlify hostname is not yet known. Do not publish a guessed canonical host.

After the first deployment:
1. Set `VITE_SITE_URL=https://your-real-site-name.netlify.app` in Netlify environment variables.
2. Replace `YOUR-NETLIFY-SITE.netlify.app` in `public/robots.txt` and `public/sitemap.xml` with the real host.
3. Rebuild and redeploy.
4. Inspect each route's title, description and canonical URL.
5. Submit the sitemap to Google Search Console after launch.

Update these values again when a custom domain is connected.
