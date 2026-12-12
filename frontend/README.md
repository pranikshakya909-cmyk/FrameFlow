# Frameflow frontend

React + Vite + Tailwind CSS v4 + React Router.

## Run
Start the backend first (`cd backend`, `npm start`, port 3000), then:
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Vite proxies `/api` to http://localhost:3000, so the login cookie works without CORS changes.

## Sprint 2 (static pages)
Landing, Login, Register, Terms, form validation, folder structure.

## Sprint 3 (connected to the backend)
- `src/api/client.js` talks to the backend (register, login, logout, me)
- `src/context/AuthProvider.jsx` keeps the logged-in user in state
- Register and Login send real requests and show server errors
- `/dashboard` shows username, role and created date and time (protected route)
- Logged-in users are redirected away from /login and /register
