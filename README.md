# Frameflow

A community for photographers and filmmakers to share frames (photos and films).

**Stack:** React + Vite + Tailwind CSS (frontend), Express + PostgreSQL (backend), JWT in an httpOnly cookie.

## Run
```
# backend (port 3000)
cd backend
npm install
npm start

# frontend (port 5173)
cd frontend
npm install
npm run dev
```
Create `backend/.env` from `backend/.env.example`.

## Folder structure
```
backend/
  server.js
  src/
    config/       db.js, initDb.js
    controllers/  authController, postController, userController
    middleware/   authmiddleware (protect), roleMiddleware (authorize), logger, notFound, errorHandler
    models/       userModel, userAdminModel, postModel
    routes/       authRoutes, postRoutes, userRoutes
    utils/        AppError, token, validator
    script/       makeAdmin.js
frontend/
  src/
    api/          client.js
    components/   auth, landing, layout, posts, ui
    context/      AuthProvider
    hooks/        useAuth
    pages/        Home, Login, Register, Terms, Dashboard, Posts, PostCreate, PostEdit, AdminUsers, NotFound
    utils/        validators.js, roles.js
```

## CRUD: Frames (posts)
| Action | Endpoint | Page |
|---|---|---|
| Create | `POST /api/posts` | `/posts/new` |
| Read | `GET /api/posts`, `GET /api/posts/:id` | `/posts` |
| Update | `PUT /api/posts/:id` | `/posts/:id/edit` |
| Delete | `DELETE /api/posts/:id` | Delete button on `/posts` |

## RBAC (role based access control)
Roles: `student` (default on register), `teacher`, `admin`.

| Action | student | teacher | admin |
|---|---|---|---|
| View frames | yes | yes | yes |
| Create frame | yes | yes | yes |
| Edit a frame | own only | any | any |
| Delete a frame | own only | own only | any |
| List users / change roles (`/api/users`, `/admin/users`) | no (403) | no (403) | yes |
| Remove a user (`DELETE /api/users/:id`, their frames are removed too) | no (403) | no (403) | yes (not themselves) |

The backend enforces every rule (`protect` + `authorize` middleware and ownership checks). The frontend only hides buttons and shows a 403 page.

## Two logins
| Page | Endpoint | Who can use it |
|---|---|---|
| `/login` | `POST /api/auth/login` | student, teacher (admins get 403) |
| `/admin/login` | `POST /api/auth/admin/login` | admin only (others get 403) |

Make the first admin: `cd backend` then `npm run make-admin -- your@email.com`.
