# VISIBLE - Fiverr-like Marketplace Platform

A full-stack MERN marketplace application with MongoDB, Firestore, and Cloudinary integration.

## Project Structure

```
visible/
├── backend/
│   ├── config/
│   │   ├── firebase.js
│   │   └── cloudinary.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Gig.js
│   │   └── Job.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── gigs.js
│   │   ├── jobs.js
│   │   ├── users.js
│   │   ├── search.js
│   │   └── admin.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── GigCard.jsx
    │   │   └── SearchBar.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── SignUp.jsx
    │   │   ├── SignIn.jsx
    │   │   └── Profile.jsx
    │   ├── styles/
    │   │   ├── auth.css
    │   │   ├── navbar.css
    │   │   ├── home.css
    │   │   ├── gigcard.css
    │   │   ├── search.css
    │   │   └── profile.css
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── package.json
    ├── vite.config.js
    └── .env.example
```

## Features

### User Authentication & Profiles
- Sign up / Sign in with JWT
- Role-based access (User, Seller, Moderator, Admin, Super Admin)
- User profiles with earnings, ratings, and reviews
- Follow/unfollow functionality

### Gig/Service Listing
- Create and manage gigs
- Trending gigs section
- Popular services section
- Gig details with seller info and ratings

### Job Listings
- Post jobs with budget and requirements
- Freelancers can submit proposals
- Job status tracking (open, in_progress, completed, cancelled)

### Search & Discovery
- Global search for gigs, jobs, and users
- Advanced filtering
- Search results aggregation

### Admin & Moderation
- Admin dashboard
- Flag and unlist fraudulent listings
- User role management
- Moderation workflow

### Storage & Media
- Cloudinary integration for image uploads
- MongoDB for user and listing data
- Firestore for real-time features (optional)

## Backend Setup

### Prerequisites
- Node.js 14+
- MongoDB Atlas account
- Firebase project with Firestore
- Cloudinary account

### Installation

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Fill in your credentials:
```
MONGODB_URI=your_mongodb_connection_string
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
JWT_SECRET=your-secret-key
```

5. Start the server:
```bash
npm run dev
```

Server runs on `http://localhost:5000`

## Frontend Setup

### Prerequisites
- Node.js 14+
- npm or yarn

### Installation

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

App runs on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login user

### Gigs
- `GET /api/gigs` - Get all gigs
- `GET /api/gigs/trending` - Get trending gigs
- `GET /api/gigs/popular` - Get popular gigs
- `GET /api/gigs/:id` - Get single gig
- `POST /api/gigs` - Create gig (authenticated)

### Jobs
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs` - Post job (authenticated)
- `POST /api/jobs/:id/propose` - Submit proposal (authenticated)

### Users
- `GET /api/users/profile/:id` - Get user profile
- `GET /api/users/me` - Get current user (authenticated)
- `PUT /api/users/update` - Update profile (authenticated)
- `POST /api/users/change-password` - Change password (authenticated)
- `POST /api/users/:id/follow` - Follow user (authenticated)

### Search
- `GET /api/search?q=query` - Search gigs, jobs, users

### Admin
- `GET /api/admin/flagged-gigs` - Get flagged gigs (moderator)
- `GET /api/admin/flagged-jobs` - Get flagged jobs (moderator)
- `PUT /api/admin/approve-gig/:id` - Approve gig (moderator)
- `PUT /api/admin/unlist-gig/:id` - Unlist gig (moderator)
- `PUT /api/admin/unlist-job/:id` - Unlist job (moderator)
- `PUT /api/admin/user/:id/role` - Update user role (admin)
- `GET /api/admin/users` - Get all users (admin)

## Technologies Used

### Backend
- Express.js
- MongoDB + Mongoose
- Firebase Admin SDK (Firestore)
- Cloudinary
- JWT Authentication
- bcryptjs

### Frontend
- React 18
- React Router v6
- Axios
- Vite
- CSS3

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=
FIREBASE_PROJECT_ID=
FIREBASE_SERVICE_ACCOUNT=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
JWT_SECRET=
NODE_ENV=development
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000
VITE_FIREBASE_CONFIG={}
VITE_CLOUDINARY_CLOUD_NAME=
```

## Future Enhancements

- Real-time messaging system
- Payment gateway integration
- Rating and review system
- User verification
- Advanced analytics
- Seller verification badges
- Dispute resolution system
- Mobile app (React Native)

## License

MIT License
