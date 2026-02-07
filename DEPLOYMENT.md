# 🚀 Deployment Guide - Stogrow

This guide will help you deploy your Stogrow application to production using **Vercel** (frontend) and **Render** (backend).

## 📋 Prerequisites

1. **GitHub Account** - To host your code repository
2. **Vercel Account** - Sign up at [vercel.com](https://vercel.com)
3. **Render Account** - Sign up at [render.com](https://render.com)
4. **MongoDB Atlas Account** - Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

---

## 🗄️ Step 1: Set Up MongoDB Atlas (Database)

### 1.1 Create a Free Cluster
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign in and click **"Build a Database"**
3. Choose **FREE** tier (M0 Sandbox)
4. Select a cloud provider and region (choose one close to your users)
5. Click **"Create Cluster"**

### 1.2 Configure Database Access
1. In the left sidebar, click **"Database Access"**
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication
4. Create a username and strong password (save these!)
5. Set privileges to **"Read and write to any database"**
6. Click **"Add User"**

### 1.3 Configure Network Access
1. In the left sidebar, click **"Network Access"**
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (0.0.0.0/0)
4. Click **"Confirm"**

### 1.4 Get Your Connection String
1. Go to **"Database"** in the left sidebar
2. Click **"Connect"** on your cluster
3. Choose **"Connect your application"**
4. Copy the connection string (looks like: `mongodb+srv://username:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`)
5. Replace `<password>` with your actual database password
6. Add your database name at the end: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/stogrow?retryWrites=true&w=majority`

**Save this connection string - you'll need it for Render!**

---

## 📦 Step 2: Push Code to GitHub

### 2.1 Initialize Git Repository
```bash
cd /Users/vishva/Desktop/stogrow
git init
git add .
git commit -m "Initial commit - Ready for deployment"
```

### 2.2 Create GitHub Repository
1. Go to [github.com](https://github.com) and sign in
2. Click the **"+"** icon → **"New repository"**
3. Name it `stogrow`
4. Keep it **Public** or **Private** (your choice)
5. **DO NOT** initialize with README (we already have code)
6. Click **"Create repository"**

### 2.3 Push to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/stogrow.git
git branch -M main
git push -u origin main
```

---

## 🖥️ Step 3: Deploy Backend to Render

### 3.1 Create New Web Service
1. Go to [render.com](https://render.com) and sign in
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub account if not already connected
4. Select the **`stogrow`** repository

### 3.2 Configure Service
Fill in the following settings:

- **Name**: `stogrow-backend` (or any name you prefer)
- **Region**: Choose closest to your users
- **Branch**: `main`
- **Root Directory**: `server`
- **Runtime**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Instance Type**: `Free`

### 3.3 Add Environment Variables
Click **"Advanced"** → **"Add Environment Variable"** and add:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `PORT` | `10000` |
| `MONGO_URI` | Your MongoDB Atlas connection string from Step 1.4 |

### 3.4 Deploy
1. Click **"Create Web Service"**
2. Wait for deployment to complete (5-10 minutes)
3. Once deployed, you'll see a URL like: `https://stogrow-backend.onrender.com`
4. **Copy this URL - you'll need it for Vercel!**

### 3.5 Verify Backend
Visit `https://stogrow-backend.onrender.com` in your browser.
You should see: **"Stogrow API is running..."**

---

## 🌐 Step 4: Deploy Frontend to Vercel

### 4.1 Create New Project
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New..."** → **"Project"**
3. Import your **`stogrow`** repository from GitHub

### 4.2 Configure Project
- **Framework Preset**: Vite
- **Root Directory**: `client`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### 4.3 Add Environment Variable
Click **"Environment Variables"** and add:

| Key | Value |
|-----|-------|
| `VITE_API_URL` | Your Render backend URL (e.g., `https://stogrow-backend.onrender.com`) |

**Important**: Do NOT include a trailing slash!

### 4.4 Deploy
1. Click **"Deploy"**
2. Wait for deployment to complete (2-5 minutes)
3. Once deployed, you'll get a URL like: `https://stogrow-xyz123.vercel.app`

### 4.5 Verify Frontend
1. Visit your Vercel URL
2. You should see your Stogrow dashboard
3. Test the functionality to ensure it connects to the backend

---

## 🔧 Step 5: Seed Your Production Database (Optional)

To add sample data to your production database:

```bash
curl -X POST https://stogrow-backend.onrender.com/api/funds/seed
```

---

## ✅ Post-Deployment Checklist

- [ ] MongoDB Atlas cluster is running
- [ ] Backend is deployed on Render and accessible
- [ ] Frontend is deployed on Vercel
- [ ] Environment variables are set correctly
- [ ] Frontend can fetch data from backend
- [ ] Database is seeded with sample data (optional)

---

## 🎉 Your Website is Live!

**Frontend URL**: `https://your-project.vercel.app`  
**Backend API**: `https://stogrow-backend.onrender.com`

Share your frontend URL with anyone to showcase your project!

---

## 🔄 Updating Your Deployment

### For Code Changes:
Simply push to GitHub:
```bash
git add .
git commit -m "Your update message"
git push
```

Both Vercel and Render will automatically redeploy!

### For Environment Variable Changes:
- **Vercel**: Go to Project Settings → Environment Variables
- **Render**: Go to your service → Environment tab

---

## 🐛 Troubleshooting

### Frontend shows "Network Error"
- Check that `VITE_API_URL` in Vercel matches your Render backend URL
- Ensure there's no trailing slash in the URL

### Backend shows "MongoNetworkError"
- Verify your MongoDB connection string is correct
- Check that Network Access allows all IPs (0.0.0.0/0)

### Backend is slow on first request
- Render's free tier spins down after inactivity
- First request may take 30-60 seconds to wake up

### Need to check backend logs
- Go to Render dashboard → Your service → Logs tab

---

## 💰 Cost

All services used in this guide have **FREE tiers**:
- **MongoDB Atlas**: 512 MB storage (Free forever)
- **Render**: 750 hours/month (Free tier)
- **Vercel**: Unlimited deployments (Free for personal projects)

---

## 🔒 Security Notes

1. **Never commit `.env` files** - They're already in `.gitignore`
2. **Use strong passwords** for MongoDB
3. **Rotate credentials** if they're ever exposed
4. **Enable 2FA** on all accounts (GitHub, Vercel, Render, MongoDB)

---

## 📚 Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Render Documentation](https://render.com/docs)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)

---

**Need help?** Check the logs in Render and Vercel dashboards for detailed error messages.

Good luck with your deployment! 🚀
