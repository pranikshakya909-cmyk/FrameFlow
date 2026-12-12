# Frameflow frontend (Sprint 2)

React + Vite + Tailwind CSS v4 + React Router.

## Run
```
npm install
npm run dev
```
Open http://localhost:5173

## Sprint 2 scope (static pages, no backend calls yet)
- `/` Landing page
- `/login` Login page (validation only)
- `/register` Register page (validation only)
- `/terms` Terms and Conditions

## Folder structure
```
src/
  components/
    auth/      AuthCard
    landing/   Hero, Features, HowItWorks, CallToAction
    layout/    Navbar, Footer, Layout, Logo, Container
    ui/        Button, Input, PasswordInput, Alert, Card
  pages/       Home, Login, Register, Terms, NotFound
  utils/       validators.js
  App.jsx      routes
  main.jsx     entry point
```
Sprint 3 connects login/register to the backend and adds the dashboard.
