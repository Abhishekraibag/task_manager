# Deployment Guide

Complete step-by-step instructions for deploying the Task Manager app to production using MongoDB Atlas, Cloudinary, Render, and Vercel.

## 1. MongoDB Atlas

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a free account.
2. **Create a Cluster** — choose the free M0 tier, pick a cloud provider/region close to your users.
3. **Create a Database User** — Database Access → Add New Database User → set a username and a strong password (save these).
4. **Whitelist an IP Address** — Network Access → Add IP Address:
   - For development, you can allow your current IP.
   - For Render deployment, add `0.0.0.0/0` (allow access from anywhere), since Render's outbound IPs vary. Restrict further with a VPC peering setup if needed for production hardening.
5. **Create a Database** — once the cluster is ready, click "Browse Collections" → "Add My Own Data" → database name `taskmanager`, collection name `users`.
6. **Copy the Connection String** — Database → Connect → "Connect your application" → copy the `mongodb+srv://...` string, replace `<username>` and `<password>` with your credentials, and set the database name to `taskmanager`. This becomes your `MONGO_URI`.

## 2. Cloudinary

1. Sign up at [cloudinary.com](https://cloudinary.com).
2. From the Dashboard, copy your **Cloud Name**, **API Key**, and **API Secret**.
3. These map to `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_SECRET` in your backend `.env`.
4. No manual bucket/folder setup is required — the app automatically creates `task-manager/avatars` and `task-manager/attachments` folders on first upload.

## 3. Backend Deployment — Render

1. Push your code to a GitHub repository.
2. Go to [render.com](https://render.com) → New → Web Service.
3. Connect your GitHub repo and select it.
4. Configure the service:
   - **Name:** `task-manager-api`
   - **Root Directory:** `server`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free (or paid for production)
5. Add environment variables under "Environment":
   ```
   PORT=5000
   NODE_ENV=production
   MONGO_URI=<your Atlas connection string>
   JWT_SECRET=<a long random string>
   JWT_EXPIRES=7d
   JWT_COOKIE_EXPIRES=7
   CLIENT_URL=<your Vercel frontend URL, set after step 4>
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=<your email>
   EMAIL_PASS=<your app password>
   EMAIL_FROM=Task Manager <no-reply@taskmanager.com>
   CLOUDINARY_NAME=<your cloud name>
   CLOUDINARY_API_KEY=<your api key>
   CLOUDINARY_SECRET=<your api secret>
   ```
6. Click **Create Web Service**. Render will build and deploy; note the generated URL (e.g. `https://task-manager-api.onrender.com`).

## 4. Frontend Deployment — Vercel

1. Go to [vercel.com](https://vercel.com) → Add New → Project.
2. **Import** your GitHub repository.
3. Configure the project:
   - **Root Directory:** `client`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add environment variables:
   ```
   VITE_API_URL=https://task-manager-api.onrender.com/api
   VITE_SOCKET_URL=https://task-manager-api.onrender.com
   ```
5. Click **Deploy**. Once deployed, copy the generated URL (e.g. `https://task-manager.vercel.app`).
6. **Go back to Render** and update the backend's `CLIENT_URL` environment variable to this Vercel URL, then redeploy the backend so CORS and cookies work correctly.

## 5. GitHub Setup (if not already done)

```bash
git init
git add .
git commit -m "Initial Commit"
git branch -M main
git remote add origin <your-repository-url>
git push -u origin main
```

## 6. Post-Deployment Checklist

- [ ] Visit the Vercel URL and confirm the login page loads
- [ ] Register a test account and confirm the verification email arrives
- [ ] Log in and confirm the dashboard loads with live data
- [ ] Create a task with an attachment and confirm it uploads to Cloudinary
- [ ] Open the app in two tabs and confirm real-time updates work (Socket.io connects over the deployed backend)
- [ ] Run `npm run seed` locally against the production `MONGO_URI` (or via a one-off Render shell) to create an admin account, then log in and check the Admin Panel

## Notes on Free-Tier Limitations

- Render's free tier spins down after inactivity, causing a ~30–60s cold start on the first request. Upgrade to a paid instance for always-on hosting in production.
- MongoDB Atlas free tier (M0) has a 512MB storage cap — sufficient for development and small deployments.
- Cloudinary's free tier includes 25 GB storage/bandwidth per month, which is generous for a small-to-medium app.
