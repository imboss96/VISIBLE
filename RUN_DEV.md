# 🚀 Run Development Servers

## ✅ Dependencies Installed!

Both backend and frontend dependencies are now installed.

---

## 🎯 Start Development (Follow These Steps)

### Step 1: Start Backend Server
**Open a new PowerShell terminal and run:**

```powershell
cd C:\Users\ADMIN\Documents\Visible\backend
npm run dev
```

**You should see:**
```
✓ MongoDB Connected
🚀 Server running on port 5000
```

### Step 2: Start Frontend Server
**Open another new PowerShell terminal and run:**

```powershell
cd C:\Users\ADMIN\Documents\Visible\frontend
npm run dev
```

**You should see:**
```
  VITE v5.0.2  ready in 123 ms

  ➜  Local:   http://localhost:3000/
  ➜  press h to show help
```

### Step 3: Access the App
Open your browser and go to: **http://localhost:3000**

---

## ⚠️ Before Running - Important!

You need to create `.env` files with your credentials:

### Backend .env File
**Location:** `C:\Users\ADMIN\Documents\Visible\backend\.env`

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/visible
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
JWT_SECRET=your-secret-key-here-min-32-chars
```

### Frontend .env File
**Location:** `C:\Users\ADMIN\Documents\Visible\frontend\.env`

```env
VITE_API_URL=http://localhost:5000
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
```

---

## 📖 How to Get Credentials

### MongoDB Connection String
1. Go to: https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster
4. Click "Connect" → "Drivers"
5. Copy connection string
6. Replace `<username>`, `<password>`, `<dbname>`

### Firebase Service Account
1. Go to: https://firebase.google.com
2. Create project
3. Enable Firestore
4. Go to: Project Settings → Service Accounts
5. Click "Generate New Private Key"
6. Copy entire JSON content
7. Paste in `FIREBASE_SERVICE_ACCOUNT`

### Cloudinary API Keys
1. Go to: https://cloudinary.com
2. Sign up for free
3. Go to Dashboard
4. Copy: Cloud Name, API Key, API Secret

---

## 🎮 Quick Commands

### Backend Only
```powershell
cd C:\Users\ADMIN\Documents\Visible\backend
npm run dev          # Start with nodemon (auto-reload)
npm start            # Start normally
```

### Frontend Only
```powershell
cd C:\Users\ADMIN\Documents\Visible\frontend
npm run dev          # Start dev server
npm run build        # Build for production
```

### View Logs
Backend logs appear in the terminal where you ran `npm run dev`
Frontend logs also appear in that terminal

---

## 🐛 Troubleshooting

### "Port 5000 already in use"
```powershell
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### "Port 3000 already in use"
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### "MongoDB connection failed"
- Check `.env` has correct `MONGODB_URI`
- Verify IP is whitelisted in MongoDB Atlas
- Check username/password

### "Firebase error"
- Verify `FIREBASE_SERVICE_ACCOUNT` is valid JSON
- Check it's all on one line or properly formatted
- Verify Project ID matches

### "Can't see changes"
- Ctrl+C to stop server
- Run `npm run dev` again
- Frontend auto-reloads with Vite
- Backend auto-reloads with nodemon

---

## ✨ What You Can Do After Starting

1. **Create Account**: Go to Sign Up page
2. **Create Gig**: Post a service
3. **Post Job**: Create a job listing
4. **Search**: Try searching for content
5. **Admin**: Check admin features (if admin role)

---

## 📊 Expected Output

### Backend Terminal
```
✓ MongoDB Connected
🚀 Server running on port 5000
POST /api/auth/signup - 200 (User created)
GET /api/gigs - 200 (Gigs fetched)
```

### Frontend Terminal
```
VITE v5.0.2  ready in 234 ms

  ➜  Local:   http://localhost:3000/
  ➜  press h to show help
```

### Browser at localhost:3000
- Homepage loads with hero section
- Search bar visible
- Navigation links work
- No console errors

---

## 🎯 Test Everything Works

1. ✅ Backend running on port 5000
2. ✅ Frontend running on port 3000
3. ✅ Sign up works
4. ✅ Sign in works
5. ✅ Create gig works
6. ✅ Search works

---

## 📝 Keep These Terminals Open

- **Terminal 1**: Backend server (don't close!)
- **Terminal 2**: Frontend server (don't close!)
- Both need to keep running while you develop

---

## 🚀 Next Steps

After everything is running:
1. Test all features
2. Customize styling
3. Add more features
4. Deploy when ready

---

**Version**: 1.0.0
**Created**: December 2, 2025
**Status**: Ready to Run

---

# 🎉 Ready to Go!

Follow the steps above to start your development servers.

**Questions?** Check SETUP_GUIDE.md in the Visible folder.
