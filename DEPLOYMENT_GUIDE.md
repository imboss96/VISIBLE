# VISIBLE - Deployment Guide

## 🚀 Deployment Overview

This guide covers deploying the Visible marketplace to production using popular platforms:
- **Backend**: Railway, Render, or Heroku
- **Frontend**: Vercel or Netlify
- **Database**: MongoDB Atlas (Cloud)
- **Storage**: Cloudinary (Cloud)

---

## 📊 Architecture Diagram

```
┌─────────────────────┐
│   Vercel/Netlify    │ Frontend (React)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Render/Railway     │ Backend (Express)
└──────────┬──────────┘
           │
    ┌──────┴──────┬────────────┐
    ▼             ▼            ▼
┌────────┐  ┌──────────┐  ┌──────────┐
│MongoDB │  │Firebase  │  │Cloudinary│
│ Atlas  │  │Firestore │  │ Storage  │
└────────┘  └──────────┘  └──────────┘
```

---

## Backend Deployment

### Option 1: Deploy to Railway

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Push Code to GitHub**
   ```powershell
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/username/visible-backend.git
   git push -u origin main
   ```

3. **Deploy on Railway**
   - Connect GitHub repository
   - Select the `backend` folder
   - Add environment variables:
     - `MONGODB_URI`
     - `FIREBASE_SERVICE_ACCOUNT`
     - `CLOUDINARY_CLOUD_NAME`
     - `CLOUDINARY_API_KEY`
     - `CLOUDINARY_API_SECRET`
     - `JWT_SECRET`
   - Railway auto-deploys on push

4. **Get Backend URL**
   - Railway provides: `https://your-service.railway.app`

### Option 2: Deploy to Render

1. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Sign up with GitHub

2. **Create New Web Service**
   - Select GitHub repo
   - Set build command: `npm install`
   - Set start command: `npm start`
   - Add Environment Variables

3. **Configure Environment**
   - MONGODB_URI
   - FIREBASE_SERVICE_ACCOUNT
   - CLOUDINARY_* keys
   - JWT_SECRET

### Option 3: Deploy to Heroku (Legacy)

1. **Install Heroku CLI**
   ```powershell
   npm install -g heroku
   heroku login
   ```

2. **Create Heroku App**
   ```powershell
   heroku create visible-backend
   ```

3. **Set Environment Variables**
   ```powershell
   heroku config:set MONGODB_URI=your_uri
   heroku config:set JWT_SECRET=your_secret
   # ... other vars
   ```

4. **Deploy**
   ```powershell
   git push heroku main
   ```

---

## Frontend Deployment

### Option 1: Deploy to Vercel

1. **Create Vercel Account**
   - Go to [vercel.com](https://vercel.com)
   - Sign up with GitHub

2. **Import Project**
   - Connect GitHub repository
   - Select `frontend` folder as root
   - Framework: React
   - Build command: `npm run build`
   - Output directory: `dist`

3. **Environment Variables**
   In Vercel dashboard, add:
   ```
   VITE_API_URL=https://your-backend.railway.app
   VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
   ```

4. **Deploy**
   - Vercel auto-deploys on GitHub push

### Option 2: Deploy to Netlify

1. **Create Netlify Account**
   - Go to [netlify.com](https://netlify.com)
   - Sign up with GitHub

2. **Connect Repository**
   - New site from Git
   - Connect GitHub repo
   - Select `frontend` folder

3. **Build Settings**
   - Build command: `npm run build`
   - Publish directory: `dist`

4. **Environment Variables**
   - Site settings → Build & deploy → Environment
   - Add `VITE_API_URL` and `VITE_CLOUDINARY_CLOUD_NAME`

5. **Deploy**
   - Auto-deploys on push

---

## Environment Variables Setup

### Backend Production (.env)

```env
PORT=5000
NODE_ENV=production

# MongoDB
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/visible?retryWrites=true&w=majority

# Firebase
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# JWT
JWT_SECRET=generate_a_strong_random_string_min_32_chars
```

### Frontend Production (.env)

```env
VITE_API_URL=https://your-backend-domain.com
VITE_FIREBASE_CONFIG={}
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
```

---

## Database Configuration

### MongoDB Atlas Setup

1. **Create Cluster**
   - Go to [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
   - Create free M0 cluster
   - Create database user

2. **Get Connection String**
   - Connect → Drivers
   - Copy connection string
   - Replace `<username>`, `<password>`, `<dbname>`

3. **IP Whitelist**
   - Go to Network Access
   - Allow access from: `0.0.0.0/0` (all IPs)
   - Or add specific IP ranges

### Firestore Setup

1. **Enable in Firebase Console**
   - Project Settings → Firestore
   - Start in production mode
   - Set security rules

2. **Get Service Account**
   - Project Settings → Service Accounts
   - Generate new private key (JSON)
   - Copy entire JSON content

---

## Domain & SSL Setup

### Add Custom Domain (Vercel)

1. **Buy Domain**
   - Namecheap, GoDaddy, Route 53, etc.

2. **Add to Vercel**
   - Vercel dashboard → Settings → Domains
   - Enter domain name
   - Follow DNS configuration

3. **Update DNS Records**
   - Point domain to Vercel nameservers
   - SSL automatically provisioned

### Add Custom Domain (Railway)

1. **Set Domain**
   - Project → Domains
   - Add custom domain
   - Point DNS to Railway

---

## CI/CD Pipeline

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  backend-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Railway
        run: |
          npm install -g @railway/cli
          railway deploy

  frontend-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: |
          npm install -g vercel
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

---

## Post-Deployment Checklist

- [ ] Backend API is responding: `curl https://your-backend.com/`
- [ ] Frontend loads without errors
- [ ] Sign up/sign in works
- [ ] Create gig/job functions work
- [ ] Search functionality works
- [ ] Admin dashboard accessible
- [ ] Images upload to Cloudinary
- [ ] MongoDB connection verified
- [ ] No CORS errors
- [ ] Environment variables set correctly
- [ ] SSL certificate active
- [ ] Performance is acceptable
- [ ] Error logging configured
- [ ] Backups scheduled

---

## Monitoring & Maintenance

### Set Up Monitoring

1. **Backend Errors**
   - Use Sentry: [sentry.io](https://sentry.io)
   - Monitor API response times
   - Track database performance

2. **Frontend Errors**
   - Use Sentry for frontend
   - Monitor bundle size
   - Track user analytics

3. **Database**
   - MongoDB Atlas monitoring
   - Set up alerts for disk space
   - Regular backups

### Performance Optimization

1. **Frontend**
   - Enable compression (Gzip)
   - Optimize images
   - Implement code splitting
   - Cache static assets

2. **Backend**
   - Add caching layer (Redis)
   - Optimize database queries
   - Use pagination for large datasets
   - Implement rate limiting

3. **Database**
   - Add indexes to frequently queried fields
   - Archive old data
   - Regular maintenance

---

## Scaling Strategy

### Horizontal Scaling

1. **Backend**
   - Use Railway or Render auto-scaling
   - Load balancer configuration
   - Stateless API design

2. **Database**
   - MongoDB Atlas sharding
   - Read replicas for heavy queries
   - Connection pooling

### Vertical Scaling

1. **Upgrade Instance**
   - Railway: increase plan tier
   - Render: upgrade instance size

2. **Performance**
   - Optimize code
   - Add caching
   - Database indexing

---

## Cost Estimation

### Monthly Costs (Approximate)

| Service | Free Tier | Pro Tier |
|---------|-----------|----------|
| Backend (Railway) | $5 | $15-50 |
| Frontend (Vercel) | Free | $20-100 |
| MongoDB Atlas | Free | $50-500 |
| Firebase Firestore | Free | $10-100 |
| Cloudinary | Free (10GB) | $50-200 |
| **Total** | **~$15** | **$150-850** |

---

## Troubleshooting Deployment

### Backend Won't Start

```bash
# Check logs
railway logs
# or
render logs

# Verify environment variables
echo $MONGODB_URI
echo $JWT_SECRET

# Test locally
npm run dev
```

### Frontend Shows 404

- Ensure build directory is set to `dist`
- Check framework selection (React)
- Verify environment variables

### CORS Errors

Update backend `server.js`:
```javascript
app.use(cors({
  origin: 'https://your-frontend-domain.com'
}));
```

### Database Connection Failing

- Check MongoDB Atlas IP whitelist
- Verify connection string format
- Test with MongoDB Compass locally

### Images Not Uploading

- Verify Cloudinary credentials
- Check upload preset exists
- Test API key permissions

---

## Rollback & Recovery

### Rollback Deployment

**Railway/Render:**
- Go to Deployments
- Select previous version
- Click Redeploy

**Vercel:**
- Go to Deployments
- Click on previous build
- Use "Promote to Production"

### Database Backup & Restore

**MongoDB Atlas:**
1. Automated daily backups
2. Go to Backup section
3. Select snapshot
4. Restore to same/new cluster

---

## Security Best Practices

1. **Environment Variables**
   - Never commit `.env` files
   - Use strong JWT_SECRET (min 32 chars)
   - Rotate secrets regularly

2. **SSL/TLS**
   - Enable HTTPS everywhere
   - Certificate auto-renewal

3. **Database**
   - Use strong passwords
   - Enable IP whitelisting
   - Enable authentication

4. **API Security**
   - Rate limiting
   - Input validation
   - CORS configuration
   - JWT expiration

5. **Monitoring**
   - Error tracking
   - Performance monitoring
   - Security alerts

---

## Support & Resources

- Railway Docs: [docs.railway.app](https://docs.railway.app)
- Vercel Docs: [vercel.com/docs](https://vercel.com/docs)
- Render Docs: [render.com/docs](https://render.com/docs)
- MongoDB Docs: [docs.mongodb.com](https://docs.mongodb.com)
- Firebase Docs: [firebase.google.com/docs](https://firebase.google.com/docs)

---

**Your Visible marketplace is now live! 🎉**
