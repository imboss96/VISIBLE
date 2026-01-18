# VISIBLE - Setup & Quick Start Guide

## 🚀 Project Overview

**Visible** is a full-stack MERN marketplace platform that rivals Fiverr with advanced features. It includes:
- User authentication with role-based access control
- Gig/Service listing and management
- Job posting and proposals
- Search & discovery
- Admin moderation dashboard
- Multi-database support (MongoDB + Firestore)
- Cloudinary image hosting

---

## 📋 Prerequisites

Before starting, ensure you have:
- **Node.js** (v14+) and **npm** installed
- **MongoDB Atlas** account (free tier available)
- **Firebase** project with Firestore enabled
- **Cloudinary** account (free tier available)
- **Git** for version control

---

## 🔧 Backend Setup

### Step 1: Navigate to Backend
```powershell
cd backend
```

### Step 2: Install Dependencies
```powershell
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the backend folder:
```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/visible

# Firebase Firestore
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"...","private_key_id":"..."}

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
```

### Step 4: Get Credentials

#### MongoDB Atlas:
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up/Login
3. Create a free cluster
4. Get connection string: `mongodb+srv://user:password@cluster.mongodb.net/visible`

#### Firebase:
1. Go to [firebase.google.com](https://firebase.google.com)
2. Create project
3. Enable Firestore
4. Go to Project Settings → Service Accounts
5. Generate new private key (JSON format)
6. Copy the entire JSON content to `FIREBASE_SERVICE_ACCOUNT`

#### Cloudinary:
1. Go to [cloudinary.com](https://cloudinary.com)
2. Sign up for free account
3. Dashboard → Settings
4. Copy Cloud Name, API Key, API Secret

### Step 5: Start Backend Server
```powershell
npm run dev
```

Expected output:
```
✓ MongoDB Connected
🚀 Server running on port 5000
```

---

## 🎨 Frontend Setup

### Step 1: Navigate to Frontend
```powershell
cd frontend
```

### Step 2: Install Dependencies
```powershell
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the frontend folder:
```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:5000
VITE_FIREBASE_CONFIG={}
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
```

### Step 4: Start Frontend Dev Server
```powershell
npm run dev
```

Expected output:
```
  VITE v5.0.2  ready in 123 ms

  ➜  Local:   http://localhost:3000/
  ➜  press h to show help
```

Open `http://localhost:3000` in your browser.

---

## 📂 Project Structure

```
Visible/
├── backend/
│   ├── config/           # Firebase & Cloudinary configs
│   ├── models/           # MongoDB Mongoose schemas
│   ├── routes/           # API endpoints
│   ├── middleware/       # Auth middleware
│   ├── server.js         # Entry point
│   ├── package.json
│   └── .env              # (Create this)
│
├── frontend/
│   ├── public/           # Static assets
│   ├── src/
│   │   ├── components/   # Reusable React components
│   │   ├── pages/        # Page components
│   │   ├── styles/       # CSS files
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── .env              # (Create this)
│
└── README.md
```

---

## 🔐 Authentication Workflow

### Sign Up
```
POST /api/auth/signup
Body: { username, email, password }
Returns: { token, user }
```

### Sign In
```
POST /api/auth/signin
Body: { email, password }
Returns: { token, user }
```

### Protected Routes
All authenticated routes require:
```javascript
Headers: {
  Authorization: "Bearer <token>"
}
```

---

## 👥 User Roles

| Role | Permissions |
|------|-------------|
| **user** | Browse gigs, apply for jobs, create jobs |
| **seller** | Create gigs, manage services |
| **moderator** | Review flagged listings, approve content |
| **admin** | Manage users, change roles, access reports |
| **super_admin** | Full system access |

---

## 🎯 Core Features Implementation

### 1. Browse Gigs (Homepage)
- Displays trending gigs
- Shows popular services
- Search functionality
- Filter by category

### 2. User Profile
- View/edit profile information
- My jobs posted
- Jobs I applied for
- Earnings dashboard
- Settings

### 3. Create Gig
- Service title, description
- Category selection
- Pricing
- Delivery time
- Image upload (Cloudinary)

### 4. Post Job
- Job title, description
- Budget specification
- Required skills
- View proposals from freelancers

### 5. Admin Dashboard
- Flagged listings
- User management
- Role assignment
- Fraud detection

---

## 📡 API Endpoints Quick Reference

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/signin`

### Gigs
- `GET /api/gigs` - All gigs
- `GET /api/gigs/trending`
- `GET /api/gigs/popular`
- `GET /api/gigs/:id`
- `POST /api/gigs` - Create (auth required)

### Jobs
- `GET /api/jobs`
- `GET /api/jobs/:id`
- `POST /api/jobs` - Create (auth required)
- `POST /api/jobs/:id/propose` - Submit proposal (auth required)

### Users
- `GET /api/users/profile/:id`
- `GET /api/users/me` - Current user (auth required)
- `PUT /api/users/update` - Update profile (auth required)
- `POST /api/users/:id/follow`

### Search
- `GET /api/search?q=query`

### Admin (Moderator/Admin only)
- `GET /api/admin/flagged-gigs`
- `GET /api/admin/flagged-jobs`
- `PUT /api/admin/approve-gig/:id`
- `PUT /api/admin/unlist-gig/:id`

---

## 🛠 Common Commands

### Backend
```powershell
npm run dev          # Start dev server with nodemon
npm start            # Start production server
npm install          # Install dependencies
```

### Frontend
```powershell
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm install          # Install dependencies
```

---

## 🐛 Troubleshooting

### MongoDB Connection Error
- Check `MONGODB_URI` format
- Ensure IP whitelist includes your IP in MongoDB Atlas
- Verify network access in MongoDB dashboard

### Firebase Error
- Ensure Firestore is enabled in Firebase Console
- Verify `FIREBASE_SERVICE_ACCOUNT` JSON is valid
- Check Firebase project ID matches

### Cloudinary Upload Error
- Verify API credentials in dashboard
- Check Cloud Name matches exactly
- Ensure API key and secret are correct

### Port Already in Use
```powershell
# Kill process on port 5000 (backend)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Kill process on port 3000 (frontend)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### CORS Error
- Backend CORS is configured to accept requests from `http://localhost:3000`
- If frontend is on different port, update in `server.js`:
```javascript
app.use(cors({
  origin: 'http://localhost:YOUR_PORT'
}));
```

---

## 📝 Next Steps

1. **Test Authentication**
   - Sign up a new account
   - Sign in and verify token is saved
   - Check profile page

2. **Create Test Data**
   - Post a few sample gigs
   - Create a job listing
   - Test search functionality

3. **Advanced Features**
   - Add payment gateway (Stripe/PayPal)
   - Implement real-time messaging
   - Add review/rating system
   - Build admin analytics

4. **Deployment**
   - Backend: Heroku, Railway, Render
   - Frontend: Vercel, Netlify
   - Database: MongoDB Atlas (cloud)
   - Storage: Cloudinary (already cloud)

---

## 📚 Resources

- [Express.js Docs](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Firebase Guide](https://firebase.google.com/docs)
- [React Documentation](https://react.dev)
- [Cloudinary Docs](https://cloudinary.com/documentation)

---

## 📞 Support

For issues or questions:
1. Check troubleshooting section
2. Review API documentation
3. Check browser console for errors
4. Review server logs

---

**Happy Coding! 🎉**
