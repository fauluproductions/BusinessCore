# BusinessCore Deployment & Reuse Guide

Developed by **Olivier De Pro Digital Marketing Agency** (demonstration brand: *Meridian Business Solutions*).

## Workspace Database Note
Because this project's Cloud SQL quota limit was reached in AI Studio, the live workspace database and authentication run on **Firebase Firestore + Firebase Google Authentication**, secured by `firestore.rules`. For independent external client deployments using **Supabase**, an equivalent PostgreSQL + RLS migration is included at `supabase/migrations/001_businesscore_schema.sql`.

## 1. Customising for a New Client
1. Sign in at `/login` using an authorised Administrator Google account.
2. Open `/admin` → **Overview** and click **Seed Demo Content to DB** to initialise collections in Firestore.
3. Open **Branding & Settings** to update:
   - Company name, wordmark, industry, and registration number
   - Brand colours (Primary, Secondary, Accent) and fonts
   - Contact email, phone, WhatsApp number, Calendly URL, and office address
   - Footer attribution, demo notice, and default SEO metadata
4. Edit or add Services, Industries, Portfolio, Case Studies, Blog articles, Resources, FAQs, Team profiles, Partners, Testimonials, and Job listings inside the CMS.

## 2. Role-Based Access Control (RBAC)
- **Administrator**: Full CMS, CRM, Branding Settings, User Role management, deletions, and Audit Logs.
- **Editor**: Create/update public content, move CRM lead stages, update notes, manage applications and subscribers.
- **Viewer**: Read-only access to dashboards, CRM leads, applications, and subscribers (CSV export permitted).

## 3. Deploying Frontend to Cloudflare Pages
1. Push this repository to GitHub (excluding `.env` and any private keys).
2. Connect the repository in **Cloudflare Pages**:
   - Build command: `npm run build`
   - Build output directory: `dist`
3. Configure SPA fallback (`/* /index.html 200`) via `_redirects` if using non-root routes.
4. Update `public/robots.txt` and `public/sitemap.xml` with the client's production domain.

## 4. Security Checklist Before Production Launch
- Review `firestore.rules` (or `supabase/migrations/001_businesscore_schema.sql` for Supabase deployments).
- Replace all fictional demonstration content and legal policies (`Privacy Policy`, `Terms`, `Cookie Policy`).
- Restrict `BOOTSTRAP_ADMIN_EMAIL` or configure dedicated admin role documents in `/users/{uid}`.
- Verify HTTPS, custom domain canonical URLs, and email notifications via your chosen provider.
