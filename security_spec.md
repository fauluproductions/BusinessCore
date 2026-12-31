# BusinessCore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Public visitors can ONLY read `published == true` documents from public content collections (`services`, `industries`, `portfolio`, `case_studies`, `blog_posts`, `resources`, `faqs`, `team`, `partners`, `testimonials`, `jobs`) plus `/settings/site` and `/seo_pages/{pageId}`.
2. Private collections (`leads`, `job_applications`, `subscribers`, `users`, `audit_logs`, `media`) are NEVER readable by unauthenticated or non-staff users.
3. Public submission forms (`leads`, `job_applications`, `subscribers`) allow `create` ONLY with strict schema validation, server timestamp (`request.time`), and forced initial state (`stage == 'New Lead'`, `status == 'New'`, `status == 'active'`).
4. Role-based access control uses server-trusted `/users/{uid}` documents or the verified bootstrap administrator email (`hogajacquesolivier@gmail.com` with `email_verified == true`). Client users can never assign or elevate their own role.
5. Audit logs are strictly append-only (`allow update, delete: if false`) and must record `actorUid == request.auth.uid` and `createdAt == request.time`.
6. Every document ID validated with `isValidId()` (`<= 128` chars, `^[a-zA-Z0-9_-]+$`), and every string/list enforces strict size bounds.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated `list` on `/leads` -> DENIED
2. Unauthenticated `get` on `/job_applications/app_1` -> DENIED
3. Public `create` on `/leads` with `stage: "Won"` (state shortcutting) -> DENIED
4. Public `create` on `/leads` with extra shadow field `isVerified: true` -> DENIED
5. Public `create` on `/leads` with spoofed `createdAt` timestamp != `request.time` -> DENIED
6. Authenticated viewer updating `/leads/lead_1` stage -> DENIED
7. Unverified email matching admin email attempting to write `/settings/site` -> DENIED
8. Regular authenticated user creating `/users/{ownUid}` with `role: "admin"` -> DENIED
9. Editor modifying `/audit_logs/log_1` or deleting it -> DENIED
10. Document ID poisoning (`/services/` + 1KB junk string) -> DENIED
11. Unauthenticated `list` on `/services` without `published == true` filter -> DENIED
12. Value poisoning: updating `/services/svc_1` with 20KB string or non-boolean `published` -> DENIED
