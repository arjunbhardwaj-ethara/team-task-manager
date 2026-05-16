# Team Task Manager Backend

Production-ready Express API for the Team Task Manager MERN application.

## Features

- JWT authentication with HTTP-only cookie support and Bearer token support
- Admin and Member role-based access control
- Project, task, user, and dashboard REST APIs
- Mongoose models with validation and relationships
- Search, filters, pagination, comments, overdue detection, and dashboard analytics
- Security middleware: Helmet, CORS, rate limiting, MongoDB query sanitization
- Railway deployment configuration

## Setup

```bash
cd team-task-manager/backend
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

```env
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.mongodb.net/team_task_manager?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

For production, set `CLIENT_URL` to your deployed frontend URL. Multiple origins can be comma-separated.

## MongoDB Atlas

1. Create a MongoDB Atlas account and a new project.
2. Create a free or dedicated cluster.
3. Add a database user with a strong password.
4. Add your local IP address for development, and allow Railway egress for production as needed.
5. Copy the connection string and replace the username, password, and database name.
6. Put the final string in `MONGO_URI`.

## API Documentation

All protected routes accept `Authorization: Bearer <token>` and also support the `token` HTTP-only cookie.

### Auth

- `POST /api/auth/register` body: `{ name, email, password, role }`
- `POST /api/auth/login` body: `{ email, password }`
- `GET /api/auth/me`
- `POST /api/auth/logout`

### Projects

- `GET /api/projects?page=1&limit=10&search=&status=Active`
- `POST /api/projects` Admin only
- `GET /api/projects/:id`
- `PUT /api/projects/:id` Admin only
- `DELETE /api/projects/:id` Admin only

### Tasks

- `GET /api/tasks?page=1&limit=10&search=&status=&priority=&project=`
- `POST /api/tasks` Admin only
- `GET /api/tasks/:id`
- `PUT /api/tasks/:id` Admin can edit all fields; Member can update own task status and comment
- `DELETE /api/tasks/:id` Admin only

### Users

- `GET /api/users` Admin only
- `GET /api/users/:id` Admin only
- `PUT /api/users/profile`

### Dashboard

- `GET /api/dashboard`

## Railway Deployment

```bash
cd team-task-manager/backend
railway login
railway init
railway variables set PORT=5000
railway variables set MONGO_URI="mongodb+srv://..."
railway variables set JWT_SECRET="your-long-random-secret"
railway variables set JWT_EXPIRES_IN="7d"
railway variables set CLIENT_URL="https://your-frontend-domain.com"
railway up
```

Railway reads `railway.json` and runs `npm start`.

## Screenshots

Place backend API screenshots or Railway deployment screenshots here for assignment submission.
