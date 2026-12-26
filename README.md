# Frameflow

**Create. Organise. Showcase.** A video portfolio and project management system for freelance video creators and small teams. Creators run projects on a task board and upload videos and photos, clients review and approve with comments pinned to exact seconds, and public work appears on a portfolio anyone can browse.

**Stack:** React 19 + Vite + Tailwind v4 (frontend), Express 5 + PostgreSQL (backend), JWT in an httpOnly cookie, multer for uploads.

## Run
```
# backend (port 3000), needs backend/.env (copy .env.example)
cd backend
npm install
npm start

# frontend (port 5173)
cd frontend
npm install
npm run dev
```
Make the first admin: register normally, then `cd backend` and `npm run make-admin -- your@email.com`.

## Features
**Create**
- Projects with a brief, client, deadline and progress bar.
- Upload pictures (up to 5 MB) or videos (MP4, MOV, WEBM, up to 80 MB) from your own computer, with tags.
- Profile picture is **required** for creators and clients, optional for admins.

**Organise**
- Kanban task board (To do, In progress, Review, Done) with drag and drop, plus a "Move to" menu for phones.
- Deadline list sorted by urgency, shown on the Projects page and the dashboard.
- Client approval workflow: Draft, In review, Changes requested, Approved. Approving locks the project and records who approved it and when.
- Timed feedback: comments pinned to a second of the video, click to jump, creator can mark them resolved.
- In-app alerts (unread badge) and a project timeline.

**Showcase**
- Three visibility levels per upload: Private, Shared (clients), Public.
- Public portfolio at `/portfolio` with search, tag filter and view counts. No account needed.

**Admin**
- Manage users, create and run challenges, moderate any frame (set it to private) and read the platform activity log.

Roles in the database are `student`, `teacher`, `admin`. The interface calls them **Creator**, **Client** and **Admin**.

## Folder structure
```
backend/
  server.js
  uploads/            avatars/, frames/, challenges/ (created at start, not committed)
  src/
    config/           db.js, initDb.js
    controllers/      auth, profile, post, comment, challenge, user, project (+tasks), notification, portfolio
    middleware/       authmiddleware (protect), roleMiddleware (authorize), upload, logger, notFound, errorHandler
    models/           user, userAdmin, post, comment, challenge, project (+tasks), notification (+activity)
    routes/           auth, profile, post, comment, challenge, user, project, task, notification, public
    utils/            AppError, token, validator, files
    script/           makeAdmin.js, resetUsers.js
frontend/
  src/
    api/              client.js (every API call)
    assets/art/       drawn SVG artwork
    components/       ui, layout, auth, landing, posts, comments, challenges, projects
    context/          AuthProvider
    lib/              useFetch, format
    pages/            public + member pages, admin/ for admin-only pages
    utils/            validators.js, roles.js
docs/API.md           endpoint reference
postman/              collection + sample-files/
```

## Pages
| Route | Who |
|---|---|
| `/`, `/terms`, `/portfolio`, `/portfolio/:id` | everyone |
| `/login`, `/register`, `/admin/login` | guests |
| `/dashboard`, `/profile`, `/notifications` | logged in |
| `/projects`, `/projects/new`, `/projects/:id`, `/projects/:id/edit` | logged in (clients cannot create) |
| `/posts`, `/posts/new`, `/posts/:id`, `/posts/:id/edit`, `/challenges`, `/challenges/:id` | logged in |
| `/admin/users`, `/admin/activity`, `/admin/challenges/new`, `/admin/challenges/:id/edit` | admin only (others see a 403 page) |

## RBAC
| Action | creator | client | admin |
|---|---|---|---|
| Browse the public portfolio | yes | yes | yes |
| See Shared videos | own | yes | yes |
| See Private videos | own | no | yes |
| Upload, edit own frames | yes | yes | yes |
| Edit any frame | no | yes | yes |
| Delete a frame | own | own | any |
| Change visibility | own | own | any (moderation) |
| Comment, pin to a second | yes | yes | yes |
| Resolve feedback | on own frames | on own frames | any |
| Create / edit / delete projects and tasks | own | no | any |
| Send a project for review | own | no | any |
| Approve or request changes | no | yes | yes |
| Challenges: create, edit, delete | no | no | yes |
| Users: list, change role, remove | no | no | yes (not themselves) |
| Activity log | no | no | yes |

The backend enforces every rule. The frontend only hides buttons and shows a 403 page.

## Upload security
Memory storage (5 MB for pictures, 80 MB for videos), mime filter, magic-byte check (fake images and fake videos are rejected), random file names, no SVG, files served with `X-Content-Type-Options: nosniff`, old files deleted when replaced or when the record is removed.

## Testing the API
Import `postman/Frameflow.postman_collection.json` (178 tests across 115 requests). Run folder **0 Setup**, promote the admin (`npm run make-admin -- frameflow.admin@example.com`), then run the whole collection. In Postman set the working directory to the `postman` folder so the sample files are found. See `docs/API.md`.
