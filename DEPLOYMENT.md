# Deployment Guide

## Railway Backend Deployment

Railway's free tier includes:
- 500 hours of usage per month
- Automatic cold starts (sleeps after inactivity)
- $5 free credit

### Steps:

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy on Railway**
   - Go to [railway.app](https://railway.app)
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Railway will auto-detect Python and use the configuration in `railway.json`

3. **Configure Settings**
   - Root directory: `backend`
   - Start command is already configured in `railway.json`
   - Health check endpoint: `/health`

4. **Get Your URL**
   - Railway will generate a URL like: `https://your-app.up.railway.app`
   - Note this URL for frontend configuration

### Cold Start Optimization

The backend is optimized for cold starts:
- FastAPI for fast startup
- Minimal dependencies
- Health check endpoint at `/health`
- In-memory storage (resets on cold start, but users can save/load projects)

## Vercel Frontend Deployment

Vercel's free tier includes:
- Unlimited websites
- Automatic HTTPS
- Global CDN

### Steps:

1. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Configure project:
     - Framework Preset: Vite
     - Root Directory: `frontend`
     - Build Command: `npm run build`
     - Output Directory: `dist`

2. **Environment Variables**
   Add in Vercel dashboard:
   - `VITE_API_URL` = Your Railway backend URL (e.g., `https://your-app.up.railway.app`)

3. **Deploy**
   - Vercel will build and deploy automatically
   - You'll get a URL like: `https://your-app.vercel.app`

## Alternative: Netlify Frontend

Netlify is another great free option:

1. Go to [netlify.com](https://netlify.com)
2. Import from GitHub
3. Configure:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/dist`
4. Add environment variable: `VITE_API_URL`

## Cost-Free Hosting Summary

- **Backend**: Railway free tier (500 hours/month with cold starts)
- **Frontend**: Vercel or Netlify free tier (unlimited)
- **Total Cost**: $0/month for low-traffic usage

## Important Notes

### Cold Starts
- Railway free tier sleeps after 15 minutes of inactivity
- First request after sleep takes 5-10 seconds
- Subsequent requests are fast
- This is perfect for demos and low-traffic apps

### Data Persistence
- Current implementation uses in-memory storage
- Data is lost on cold starts/restarts
- Users can save projects as:
  1. Passcode (stored temporarily while app is running)
  2. Downloadable JSON file (permanent local backup)

### Future Database Integration
To add persistence:
1. Add PostgreSQL from Railway (free tier available)
2. Update backend to use database instead of in-memory dict
3. Projects will persist across cold starts

## Monitoring

- **Railway**: Dashboard shows usage, logs, and metrics
- **Vercel**: Analytics available in dashboard
- Both provide real-time logs for debugging

## Custom Domain (Optional)

Both Railway and Vercel support custom domains:
1. Purchase domain from any registrar
2. Add domain in Railway/Vercel dashboard
3. Update DNS records as instructed
4. SSL certificates are automatic

## Support

For issues:
- Railway: [docs.railway.app](https://docs.railway.app)
- Vercel: [vercel.com/docs](https://vercel.com/docs)
