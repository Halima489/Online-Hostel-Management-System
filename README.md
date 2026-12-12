# Moonmoon Hostel Management System

React + Vite front-end, Express.js + SQLite back-end. Documentation: `docs/PROJECT_DOCUMENTATION.md`.

## Run
```
npm install
npm start        # starts web (http://localhost:5173) and API (http://localhost:3001)
```
Needs Node.js 20.19+ (check with `node -v`) and internet (Tailwind is loaded from CDN).
The database file `server/hostel.db` is created automatically on first run.

## If it does not run
- `node -v` is below 20.19: install the LTS version from nodejs.org.
- `npm install` was skipped: run it inside the project folder first (node_modules is not in the zip).
- Port 3001 or 5173 busy: close the other program and run `npm start` again.
- Only the web part: `npm run dev` (works alone in offline demo mode, any login).

## Demo accounts
| Role | ID | Password |
|---|---|---|
| Student | 2021-114-0457 | student123 |
| Manager | HM-0032 | manager123 |

New users can register from the login page. If the API is not running, the app still works in offline demo mode (any login) using localStorage, exactly as before.

## Git
```
git init && git add . && git commit -m "Hostel management" 
git remote add origin <your-github-url> && git push -u origin main
```
