# 🚀 Quick Deployment Checklist

Use this checklist to deploy your Stogrow application step by step.

## ✅ Pre-Deployment (Done!)

- [x] Environment variables configured
- [x] API endpoints use environment variables
- [x] .gitignore created
- [x] Production build tested
- [x] Deployment configurations created

## 📝 Deployment Steps

### 1. MongoDB Atlas Setup
- [ ] Create free MongoDB Atlas account
- [ ] Create a new cluster (M0 Free tier)
- [ ] Add database user with password
- [ ] Allow network access from anywhere (0.0.0.0/0)
- [ ] Copy connection string
- [ ] Replace `<password>` in connection string
- [ ] Add database name `/stogrow` to connection string

**Your connection string should look like:**
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/stogrow?retryWrites=true&w=majority
```

### 2. GitHub Setup
- [ ] Create GitHub account (if needed)
- [ ] Create new repository named `stogrow`
- [ ] Initialize git locally:
  ```bash
  cd /Users/vishva/Desktop/stogrow
  git init
  git add .
  git commit -m "Initial commit - Ready for deployment"
  ```
- [ ] Connect to GitHub:
  ```bash
  git remote add origin https://github.com/YOUR_USERNAME/stogrow.git
  git branch -M main
  git push -u origin main
  ```

### 3. Render (Backend) Setup
- [ ] Create Render account
- [ ] Click "New +" → "Web Service"
- [ ] Connect GitHub repository
- [ ] Configure:
  - Name: `stogrow-backend`
  - Root Directory: `server`
  - Build Command: `npm install`
  - Start Command: `npm start`
- [ ] Add environment variables:
  - `NODE_ENV` = `production`
  - `PORT` = `10000`
  - `MONGO_URI` = (your MongoDB connection string)
- [ ] Click "Create Web Service"
- [ ] Wait for deployment
- [ ] Copy your backend URL: `https://stogrow-backend.onrender.com`
- [ ] Test: Visit URL, should see "Stogrow API is running..."

### 4. Vercel (Frontend) Setup
- [ ] Create Vercel account
- [ ] Click "Add New..." → "Project"
- [ ] Import `stogrow` repository
- [ ] Configure:
  - Framework: Vite
  - Root Directory: `client`
  - Build Command: `npm run build`
  - Output Directory: `dist`
- [ ] Add environment variable:
  - `VITE_API_URL` = (your Render backend URL, NO trailing slash)
- [ ] Click "Deploy"
- [ ] Wait for deployment
- [ ] Copy your frontend URL: `https://stogrow-xyz.vercel.app`

### 5. Seed Database (Optional)
- [ ] Run seed command:
  ```bash
  curl -X POST https://YOUR-BACKEND-URL.onrender.com/api/funds/seed
  ```

### 6. Final Testing
- [ ] Visit your Vercel URL
- [ ] Check if dashboard loads
- [ ] Click on a fund card
- [ ] Verify fund details page loads
- [ ] Test the future value calculator

## 🎉 Success!

Your website is now live at: **https://your-project.vercel.app**

## 🔄 Future Updates

To update your live website:
```bash
git add .
git commit -m "Your update message"
git push
```

Both Vercel and Render will automatically redeploy!

## 📚 Need Help?

See the detailed guide: [DEPLOYMENT.md](./DEPLOYMENT.md)

## 🐛 Common Issues

**Frontend shows "Network Error"**
- Check `VITE_API_URL` in Vercel settings
- Ensure no trailing slash in URL

**Backend is slow**
- Render free tier sleeps after inactivity
- First request may take 30-60 seconds

**Database connection error**
- Verify MongoDB connection string
- Check Network Access allows 0.0.0.0/0
