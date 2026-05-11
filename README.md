# HackerNews Full-Stack Application

A MERN stack application that scrapes top stories from Hacker News and allows users to browse, bookmark, and manage stories.

## Features

- Scrapes top 10 stories from Hacker News on server start (triggerable via `POST /api/scrape`)
- JWT-based user authentication (register/login)
- Browse stories sorted by points (descending)
- Bookmark/unbookmark stories
- Protected bookmarks page
- Pagination support

## Tech Stack

- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, Cheerio, Axios
- **Frontend:** React, React Router, Axios, Context API
- **Scraping:** Axios + Cheerio

## Setup Instructions

### Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)

### Environment Variables

Create `backend/.env`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hackernews
JWT_SECRET=your_jwt_secret_key_change_in_production
```

### Install Dependencies

```bash
npm run install:all
```

### Run the Application

```bash
# Run both backend and frontend
npm run dev

# Or run separately:
npm run start:backend   # Backend on port 5000
npm run start:frontend  # Frontend on port 3000
```

### API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register a user | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/stories` | Fetch stories (pagination) | No |
| GET | `/api/stories/:id` | Fetch single story | No |
| POST | `/api/stories/:id/bookmark` | Toggle bookmark | Yes |
| GET | `/api/stories/bookmarks` | Get user bookmarks | Yes |
| POST | `/api/scrape` | Trigger scraping | No |

## Project Structure

```
├── backend/
│   ├── config/        # DB configuration
│   ├── controllers/   # Route handlers
│   ├── middleware/     # Auth middleware
│   ├── models/        # Mongoose models
│   ├── routes/        # Express routes
│   └── scraper/       # Hacker News scraper
├── frontend/
│   └── src/
│       ├── api/        # Axios config
│       ├── components/ # Reusable components
│       ├── context/    # Auth context
│       └── pages/      # Page components
└── README.md
```
