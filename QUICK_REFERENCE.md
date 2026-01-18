# VISIBLE - Quick Reference Card

## ⚡ Start Development (60 Seconds)

### Terminal 1 - Backend
```powershell
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB, Firebase, Cloudinary credentials
npm run dev
# ✓ Running on http://localhost:5000
```

### Terminal 2 - Frontend
```powershell
cd frontend
npm install
cp .env.example .env
# Edit .env with API_URL and Cloudinary key
npm run dev
# ✓ Running on http://localhost:3000
```

---

## 🔐 Get Your Credentials (10 minutes)

### MongoDB Atlas
1. Go to [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Create free cluster
3. Create database user
4. Copy connection string
5. Paste in backend `.env` as `MONGODB_URI`

### Firebase (Firestore)
1. Go to [firebase.google.com](https://firebase.google.com)
2. Create project
3. Enable Firestore
4. Generate service account JSON
5. Copy entire JSON to `FIREBASE_SERVICE_ACCOUNT`

### Cloudinary
1. Go to [cloudinary.com](https://cloudinary.com)
2. Sign up free
3. Dashboard → Settings
4. Copy: Cloud Name, API Key, API Secret
5. Paste in both `.env` files

---

## 📁 Project Structure at a Glance

```
backend/
  ├── server.js           → Main Express app
  ├── config/             → Firebase & Cloudinary setup
  ├── models/             → User, Gig, Job schemas
  ├── routes/             → API endpoints (6 route files)
  ├── middleware/         → Auth middleware
  └── package.json        → Dependencies

frontend/
  ├── src/
  │   ├── pages/          → 8 page components
  │   ├── components/     → 3 reusable components
  │   ├── styles/         → 10 CSS files
  │   ├── App.jsx         → Main app
  │   └── main.jsx        → React entry
  ├── vite.config.js      → Build config
  └── package.json        → Dependencies
```

---

## 🔌 API Endpoints Cheat Sheet

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/signup` | Register user |
| POST | `/api/auth/signin` | Login user |
| GET | `/api/gigs` | All gigs |
| GET | `/api/gigs/trending` | Trending gigs |
| GET | `/api/gigs/popular` | Popular gigs |
| POST | `/api/gigs` | Create gig |
| GET | `/api/jobs` | All jobs |
| POST | `/api/jobs` | Post job |
| POST | `/api/jobs/:id/propose` | Submit proposal |
| GET | `/api/search?q=query` | Search |
| GET | `/api/users/me` | My profile |
| PUT | `/api/users/update` | Update profile |
| POST | `/api/users/:id/follow` | Follow user |
| GET | `/api/admin/flagged-gigs` | Moderation panel |

---

## 🎯 Common Tasks

### Create Test User Account
1. Go to `http://localhost:3000/signup`
2. Fill form and submit
3. Token saved automatically
4. Redirected to home

### Post a Gig
1. Click "Sell Service" in navbar
2. Fill gig form
3. Upload cover image
4. Click "Create Gig"

### Post a Job
1. Click "Post Job" in navbar
2. Fill job form
3. Add skills required
4. Click "Post Job"

### Search
1. Use search bar on home
2. Type keyword
3. See results (gigs, jobs, users)

### Admin Functions
1. Go to `/admin-dashboard` (if admin)
2. View flagged listings
3. Approve or unlist
4. Add reason if unlisting

---

## 🐛 Troubleshooting 101

### Backend won't start
```
✓ Check .env file exists and is filled
✓ Check MongoDB connection string
✓ Check PORT not in use: netstat -ano | findstr :5000
✓ Run: npm install (missing dependencies)
```

### Frontend won't load
```
✓ Check backend is running
✓ Check VITE_API_URL in .env
✓ Check PORT 3000 not in use
✓ Run: npm install
✓ Clear browser cache: Ctrl+Shift+Delete
```

### CORS Error
```
✓ Frontend must match: http://localhost:3000
✓ Update in backend if different port
✓ Check Authorization header in requests
```

### Can't upload images
```
✓ Check Cloudinary credentials in .env
✓ Verify API key is active
✓ Test in Cloudinary dashboard
✓ Check file size (< 10MB)
```

### MongoDB Connection Error
```
✓ Check username/password in URI
✓ Check database name exists
✓ Add IP to whitelist: 0.0.0.0/0
✓ Check network connectivity
```

---

## 🚀 Deployment Quick Links

### Backend
- **Railway**: `railway.app` → Connect GitHub
- **Render**: `render.com` → Select repo
- **Heroku**: `heroku.com` → `heroku deploy`

### Frontend
- **Vercel**: `vercel.com` → Import repo
- **Netlify**: `netlify.com` → Connect Git

### Databases (Already Cloud)
- MongoDB Atlas: Already in cloud
- Firebase: Already in cloud
- Cloudinary: Already in cloud

---

## 📊 User Roles & Permissions

| Role | Can | Cannot |
|------|-----|---------|
| **User** | Browse, post jobs, apply | Sell services |
| **Seller** | Create gigs, browse | Moderate content |
| **Moderator** | Flag, approve listings | Manage users |
| **Admin** | Everything | - |
| **Super Admin** | Everything | - |

---

## 🔑 Key Files to Understand

| File | Purpose |
|------|---------|
| `backend/server.js` | Express app initialization |
| `backend/routes/auth.js` | Sign up/in logic |
| `backend/middleware/auth.js` | JWT verification |
| `frontend/App.jsx` | Route definitions |
| `frontend/pages/Home.jsx` | Landing page |
| `.env` | Credentials & secrets |

---

## 💡 Pro Tips

✅ Use Postman to test API endpoints
✅ Keep .env files locally (never commit)
✅ Test with mock data first
✅ Use browser DevTools to debug frontend
✅ Check MongoDB Atlas logs for DB issues
✅ Use Cloudinary dashboard to verify uploads
✅ Save tokens in localStorage for persistence
✅ Use React DevTools browser extension

---

## 📈 Performance Checklist

- [ ] Images optimized on Cloudinary
- [ ] Database queries indexed
- [ ] Frontend components memoized
- [ ] API responses paginated
- [ ] CORS configured correctly
- [ ] Environment variables separated
- [ ] Error logging implemented
- [ ] Rate limiting added

---

## 🎓 Learning Resources

- **Express.js**: [expressjs.com](https://expressjs.com)
- **React**: [react.dev](https://react.dev)
- **MongoDB**: [docs.mongodb.com](https://docs.mongodb.com)
- **Vite**: [vitejs.dev](https://vitejs.dev)
- **Cloudinary**: [cloudinary.com/docs](https://cloudinary.com/docs)

---

## 📱 Test the App

1. **Sign Up**: Register a new account
2. **Create Gig**: Post a sample service
3. **Post Job**: Create a test job listing
4. **Search**: Try searching for content
5. **Profile**: Check profile page works
6. **Follow**: Follow another user
7. **Admin**: Check admin dashboard (if admin)

---

## ✨ Features Checklist

- [x] User authentication with JWT
- [x] Role-based access control
- [x] Gig marketplace
- [x] Job posting
- [x] Search functionality
- [x] User profiles
- [x] Follow system
- [x] Admin moderation
- [x] Cloudinary image upload
- [x] MongoDB database
- [x] Firebase Firestore ready
- [x] Responsive design
- [x] Error handling
- [x] Production ready

---

## 🎯 Next Milestone

After setup works:
1. ✅ Add payment gateway (Stripe)
2. ✅ Implement real-time chat
3. ✅ Add rating system
4. ✅ Email notifications
5. ✅ Advanced analytics
6. ✅ Mobile app (React Native)

---

## 📞 Need Help?

1. **Check Docs**: Review SETUP_GUIDE.md
2. **Check Errors**: Look at browser console
3. **Check Server Logs**: Terminal output
4. **Test API**: Use Postman
5. **Verify Credentials**: Check all .env values

---

**You're all set! Happy coding! 🎉**
