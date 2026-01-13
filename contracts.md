# Asana Clone - Backend Integration Contracts

## Overview
This document outlines the API contracts and integration plan for converting the frontend mock data to a full-stack application with MongoDB and FastAPI backend.

---

## Current Mock Data (Frontend - localStorage)

### Data Stored in localStorage:
1. **Users** - `asana_users`
2. **Projects** - `asana_projects`
3. **Tasks** - `asana_tasks`
4. **Comments** - `asana_comments`
5. **Themes** - `asana_themes`
6. **Current User** - `asana_current_user`
7. **Current Theme** - `asana_current_theme`

---

## MongoDB Collections

### 1. Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique, indexed),
  password: String (hashed with bcrypt),
  role: String (enum: 'admin', 'user'),
  avatar: String (URL),
  color: String (hex color),
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### 2. Projects Collection
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  color: String (hex color),
  members: [ObjectId] (User references),
  createdBy: ObjectId (User reference),
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### 3. Tasks Collection
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  projectId: ObjectId (Project reference),
  status: String (enum: 'todo', 'in-progress', 'review', 'done'),
  assignedTo: ObjectId (User reference),
  priority: String (enum: 'low', 'medium', 'high'),
  dueDate: DateTime,
  tags: [String],
  createdBy: ObjectId (User reference),
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### 4. Comments Collection
```javascript
{
  _id: ObjectId,
  taskId: ObjectId (Task reference),
  userId: ObjectId (User reference),
  content: String,
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### 5. Themes Collection
```javascript
{
  _id: ObjectId,
  name: String,
  isDefault: Boolean,
  backgroundImage: String (URL),
  backgroundColor: String (hex color),
  primaryColor: String (hex color),
  secondaryColor: String (hex color),
  textColor: String (hex color),
  fontFamily: String,
  buttonStyle: String (enum: 'solid', 'outline', 'gradient'),
  buttonImage: String (URL),
  createdBy: ObjectId (User reference, null for system themes),
  createdAt: DateTime,
  updatedAt: DateTime
}
```

---

## API Endpoints

### Authentication Routes (`/api/auth`)

#### POST /api/auth/register
**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "avatar": "avatar_url",
    "color": "#3498db"
  }
}
```

#### POST /api/auth/login
**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:** Same as register

#### GET /api/auth/me
**Headers:** `Authorization: Bearer <token>`
**Response:** Current user object

---

### User Routes (`/api/users`)

#### GET /api/users
Get all users (for task assignment)
**Headers:** `Authorization: Bearer <token>`
**Response:**
```json
[
  {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "avatar": "avatar_url",
    "color": "#3498db"
  }
]
```

#### GET /api/users/:id
Get user by ID

#### PUT /api/users/:id
Update user profile (only own profile or admin)

---

### Project Routes (`/api/projects`)

#### GET /api/projects
Get all projects for current user
**Headers:** `Authorization: Bearer <token>`
**Response:**
```json
[
  {
    "id": "project_id",
    "name": "Website Redesign",
    "description": "Redesign company website",
    "color": "#8b5cf6",
    "members": ["user_id_1", "user_id_2"],
    "createdBy": "user_id",
    "createdAt": "2025-01-01T00:00:00Z"
  }
]
```

#### POST /api/projects
Create new project
**Request Body:**
```json
{
  "name": "New Project",
  "description": "Project description",
  "color": "#8b5cf6",
  "members": ["user_id_1"]
}
```

#### PUT /api/projects/:id
Update project (admin or creator only)

#### DELETE /api/projects/:id
Delete project (admin or creator only)

---

### Task Routes (`/api/tasks`)

#### GET /api/tasks
Get all tasks (with query filters)
**Query Params:** `projectId`, `status`, `assignedTo`
**Headers:** `Authorization: Bearer <token>`

#### POST /api/tasks
Create new task
**Request Body:**
```json
{
  "title": "Task title",
  "description": "Task description",
  "projectId": "project_id",
  "status": "todo",
  "assignedTo": "user_id",
  "priority": "high",
  "dueDate": "2025-02-15T00:00:00Z",
  "tags": ["design", "ui"]
}
```

#### PUT /api/tasks/:id
Update task (assignee, creator, or admin only)

#### DELETE /api/tasks/:id
Delete task (creator or admin only)

---

### Comment Routes (`/api/comments`)

#### GET /api/comments/:taskId
Get all comments for a task

#### POST /api/comments
Add comment to task
**Request Body:**
```json
{
  "taskId": "task_id",
  "content": "Comment text"
}
```

#### DELETE /api/comments/:id
Delete comment (author or admin only)

---

### Theme Routes (`/api/themes`)

#### GET /api/themes
Get all themes (system + user-created)

#### POST /api/themes
Create new theme (admin only)
**Request Body:** Full theme object

#### PUT /api/themes/:id
Update theme (admin only, creator for user themes)

#### DELETE /api/themes/:id
Delete theme (admin only, cannot delete default)

---

## Frontend Integration Changes

### Files to Update:

1. **src/context/AuthContext.js**
   - Replace localStorage login/register with API calls
   - Store JWT token in localStorage
   - Add token to all API requests

2. **src/context/ThemeContext.js**
   - Fetch themes from API
   - Save/update themes via API

3. **src/components/KanbanBoard.js**
   - Replace localStorage task operations with API calls
   - Implement real-time task updates

4. **src/components/TaskDetailModal.js**
   - API calls for task updates
   - API calls for comments

5. **src/components/Sidebar.js**
   - Fetch projects from API
   - Create projects via API

6. **src/components/AdminThemeModal.js**
   - Save/update themes via API

### Axios Configuration
Create `src/api/axios.js`:
```javascript
import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL + '/api'
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
```

---

## Backend Implementation Priority

### Phase 1: Authentication
1. User model with password hashing
2. JWT token generation
3. Login/Register endpoints
4. Auth middleware for protected routes

### Phase 2: Core Features
1. Project CRUD operations
2. Task CRUD operations
3. Comment operations
4. User listing for assignments

### Phase 3: Advanced Features
1. Role-based access control (admin permissions)
2. Theme management (admin only)
3. Project member management
4. Task filtering and search

---

## Security & Permissions

### Role-Based Permissions:
- **Admin**: All permissions (create/edit/delete any resource, theme management)
- **User**: Create projects, create tasks, edit own resources, comment on tasks

### Access Rules:
- Tasks: Editable by assignee, creator, or admin
- Projects: Editable by creator or admin
- Comments: Deletable by author or admin
- Themes: Only admin can create/edit system themes

---

## Testing Checklist

### Backend API Testing:
- [ ] User registration and login
- [ ] JWT token validation
- [ ] Project CRUD operations
- [ ] Task CRUD operations
- [ ] Comment operations
- [ ] Theme management (admin)
- [ ] Role-based access control
- [ ] Error handling

### Frontend Integration Testing:
- [ ] Login/Register flow
- [ ] Project creation and selection
- [ ] Task creation, editing, deletion
- [ ] Task drag-and-drop (status updates)
- [ ] Comment creation
- [ ] Theme customization (admin)
- [ ] User assignments
- [ ] Logout flow

---

## Notes

- All data currently in mock.js will be seeded into MongoDB during development
- Frontend currently fully functional with localStorage
- No breaking changes to UI/UX during backend integration
- JWT tokens will expire in 7 days (configurable)
- Passwords will be hashed using bcrypt (10 rounds)
