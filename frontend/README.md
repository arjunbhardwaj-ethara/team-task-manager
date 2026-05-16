# Team Task Manager Frontend

React + Vite frontend for the Team Task Manager SaaS dashboard.

## Features

- React Router protected routes
- Context API authentication with persistent login
- Axios API client connected to the backend
- React Hook Form + Yup validation
- Toast notifications
- Admin and Member role-aware navigation
- Project and task CRUD UI
- Dashboard cards and Recharts analytics
- Responsive tables, cards, modals, loading states, empty states, and filters

## Setup

```bash
cd team-task-manager/frontend
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`.

## Environment Variables

```env
VITE_API_URL=http://localhost:5000/api
```

For deployment, set `VITE_API_URL` to your Railway backend URL plus `/api`.

## Deployment

Any static hosting service works after building the app:

```bash
npm run build
npm run preview
```

Deploy the generated `dist` folder to Vercel, Netlify, Railway static hosting, or another static host.

## Demo Flow

1. Start backend and frontend.
2. Sign up as an Admin.
3. Create Member accounts from the signup page or invite team users to sign up.
4. As Admin, create projects and tasks, then assign tasks to members.
5. Sign in as a Member and update assigned task statuses.
6. Review charts and activity from the dashboard.

## Screenshots

Add screenshots here after running locally:

- Login page
- Dashboard
- Projects page
- Tasks page
- Mobile sidebar
