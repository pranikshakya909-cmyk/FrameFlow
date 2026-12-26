# Frameflow API

Base URL `http://localhost:3000`. Auth is a cookie (`frameflow_token`) set by login. Errors look like `{ "message": "..." }`.
Rows marked *multipart* take `multipart/form-data`; the others take JSON.

## Auth
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | multipart: `name`, `email`, `password` (min 8), `avatar` (file, **required**) | 201, 400, 409 (email taken), 413 (file over 5 MB) |
| POST | `/api/auth/login` | `email`, `password` | members and mentors; admins get 403 |
| POST | `/api/auth/admin/login` | `email`, `password` | admins only; others get 403 |
| GET | `/api/auth/me` | | 401 if not logged in |
| POST | `/api/auth/logout` | | |

## Profile (logged in)
| Method | Path | Body |
|---|---|---|
| PUT | `/api/profile` | multipart: `name`, `bio` (max 300), `avatar` (file, optional), `removeAvatar=true` (admins only) |
| PUT | `/api/profile/password` | `currentPassword`, `newPassword` |

## Frames (logged in)
| Method | Path | Body | Who |
|---|---|---|---|
| GET | `/api/posts?challengeId=&userId=` | | all |
| GET | `/api/posts/:id` | | all |
| POST | `/api/posts` | multipart: `title` (3-120), `caption` (max 1000), `category` (photography, film, other), `challengeId`, `projectId`, `visibility` (private, shared, public; default public), `tags` (comma separated, max 8), `image` (picture up to 5 MB **or** video MP4/MOV/WEBM up to 80 MB, **required**) | all |
| PUT | `/api/posts/:id` | same fields; `image` optional (keeps old one) | owner, mentor, admin |
| DELETE | `/api/posts/:id` | | owner, admin |
| PATCH | `/api/posts/:id/visibility` | `visibility` | owner, admin (moderation) |

Frames have `media_type` (`image` or `video`), `visibility`, `tags`, `views` and `project_id`. Private frames look like they do not exist to other people (404). Shared frames are visible to the owner, clients and admins.

## Comments (logged in)
| Method | Path | Body | Who |
|---|---|---|---|
| GET | `/api/posts/:id/comments` | | all |
| POST | `/api/posts/:id/comments` | `body` (1-500), `timeMarker` (optional second in the video) | all who can see the frame |
| PATCH | `/api/comments/:id/resolve` | `resolved` (true/false) | frame owner, admin |
| PUT | `/api/comments/:id` | `body` | author |
| DELETE | `/api/comments/:id` | | author, admin |

## Challenges (logged in)
| Method | Path | Body | Who |
|---|---|---|---|
| GET | `/api/challenges` | | all |
| GET | `/api/challenges/:id` | returns `{ challenge, posts }` | all |
| POST | `/api/challenges` | multipart: `title` (3-100), `description` (max 2000), `deadline` (`YYYY-MM-DD`), `cover` (file, optional) | admin |
| PUT | `/api/challenges/:id` | same; `removeCover=true` deletes the cover | admin |
| DELETE | `/api/challenges/:id` | frames stay, just unlinked | admin |

## Projects and tasks (logged in)
| Method | Path | Body | Who |
|---|---|---|---|
| GET | `/api/projects` | | creators: own, clients: those sent for review, admin: all |
| GET | `/api/projects/deadlines` | | upcoming project and task deadlines |
| POST | `/api/projects` | `title` (3-120), `description`, `clientName`, `deadline` (`YYYY-MM-DD`) | creator, admin (clients get 403) |
| GET | `/api/projects/:id` | returns `{ project, tasks, posts, activity }` | see list rules |
| PUT | `/api/projects/:id` | same as create | owner, admin (not when approved) |
| DELETE | `/api/projects/:id` | frames stay, just unlinked | owner, admin |
| PATCH | `/api/projects/:id/status` | `status`: `in_review` (owner), `draft` (owner, after changes), `approved` or `changes_requested` (client or admin, only while in review) | |
| POST | `/api/projects/:id/tasks` | `title`, `dueDate` | owner, admin (not when approved) |
| PUT | `/api/tasks/:id` | `title`, `stage` (todo, in_progress, review, done), `dueDate`, `position` | owner, admin |
| DELETE | `/api/tasks/:id` | | owner, admin |

## Alerts and logs
| Method | Path | Notes |
|---|---|---|
| GET | `/api/notifications` | my alerts and the unread count |
| PATCH | `/api/notifications/read` | marks all of mine as read |
| GET | `/api/activity` | admin only, newest first |

## Public portfolio (no login)
| Method | Path | Notes |
|---|---|---|
| GET | `/api/public/portfolio?q=&tag=` | only Public frames, plus the list of tags |
| GET | `/api/public/portfolio/:id` | one public frame, counts a view; 404 if not public |

## Users (admin only)
| Method | Path | Body |
|---|---|---|
| GET | `/api/users` | |
| PATCH | `/api/users/:id/role` | `role`: student, teacher or admin |
| DELETE | `/api/users/:id` | removes the user, their frames, comments and files |

## Status codes
400 validation or bad file, 401 not logged in, 403 role or ownership, 404 missing, 409 duplicate, 413 file too large.
