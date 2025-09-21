# Deployment Guide - GreenCart Logistics

This guide covers deploying the GreenCart Logistics application to production environments.

## Prerequisites

- GitHub repository with the complete codebase
- MongoDB Atlas account (for database)
- Render account (for backend)
- Vercel account (for frontend)

## Database Setup (MongoDB Atlas)

1. **Create MongoDB Atlas Cluster**
   - Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Create a new cluster
   - Choose the free tier (M0) for development
   - Configure network access (allow all IPs for development)

2. **Get Connection String**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password

## Backend Deployment (Render)

1. **Connect Repository**
   - Go to [Render](https://render.com)
   - Sign up/Login with GitHub
   - Click "New" → "Web Service"
   - Connect your GitHub repository

2. **Configure Service**
   - **Name**: `greencart-backend`
   - **Environment**: `Node`
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Root Directory**: Leave empty (will use root)

3. **Environment Variables**
   Add the following environment variables in Render dashboard:
   ```
   PORT=10000
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_super_secret_jwt_key_here
   NODE_ENV=production
   ```

4. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Note the service URL (e.g., `https://greencart-backend.onrender.com`)

## Frontend Deployment (Vercel)

1. **Connect Repository**
   - Go to [Vercel](https://vercel.com)
   - Sign up/Login with GitHub
   - Click "New Project"
   - Import your GitHub repository

2. **Configure Project**
   - **Framework Preset**: `Create React App`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`

3. **Environment Variables**
   Add the following environment variable:
   ```
   REACT_APP_API_URL=https://your-backend-url.onrender.com
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete
   - Note the frontend URL (e.g., `https://greencart-frontend.vercel.app`)

## Database Seeding

After deployment, seed the database with initial data:

1. **Option 1: Using Render Console**
   - Go to your Render service dashboard
   - Click "Shell"
   - Run: `node scripts/seedData.js`

2. **Option 2: Using MongoDB Atlas**
   - Connect to your cluster
   - Use MongoDB Compass or mongo shell
   - Run the seeding script locally with production connection string

## Environment Variables Summary

### Backend (Render)
```
PORT=10000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/greencart?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=production
```

### Frontend (Vercel)
```
REACT_APP_API_URL=https://your-backend-url.onrender.com
```

## Post-Deployment Checklist

- [ ] Backend is accessible at the Render URL
- [ ] Frontend is accessible at the Vercel URL
- [ ] Database connection is working
- [ ] Authentication is working
- [ ] API endpoints are responding
- [ ] Database is seeded with initial data
- [ ] CORS is configured correctly
- [ ] Environment variables are set

## Custom Domain (Optional)

### Backend Custom Domain
1. In Render dashboard, go to "Settings" → "Custom Domains"
2. Add your domain
3. Configure DNS records as instructed

### Frontend Custom Domain
1. In Vercel dashboard, go to "Settings" → "Domains"
2. Add your domain
3. Configure DNS records as instructed

## Monitoring and Maintenance

### Backend Monitoring
- Monitor logs in Render dashboard
- Set up uptime monitoring
- Monitor database performance in MongoDB Atlas

### Frontend Monitoring
- Monitor build status in Vercel
- Set up error tracking (Sentry, LogRocket)
- Monitor Core Web Vitals

### Database Maintenance
- Regular backups (MongoDB Atlas handles this automatically)
- Monitor connection limits
- Optimize queries based on usage patterns

## Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure frontend URL is added to CORS configuration in backend
   - Check environment variables are set correctly

2. **Database Connection Issues**
   - Verify MongoDB Atlas connection string
   - Check network access settings
   - Ensure database user has proper permissions

3. **Build Failures**
   - Check build logs in deployment platform
   - Verify all dependencies are in package.json
   - Ensure environment variables are set

4. **Authentication Issues**
   - Verify JWT_SECRET is set
   - Check token expiration settings
   - Ensure frontend is sending tokens correctly

## Security Considerations

1. **Environment Variables**
   - Never commit .env files
   - Use strong, unique secrets
   - Rotate secrets regularly

2. **Database Security**
   - Use strong passwords
   - Limit network access
   - Enable MongoDB Atlas security features

3. **API Security**
   - Implement rate limiting
   - Use HTTPS in production
   - Validate all inputs
   - Implement proper error handling

## Scaling Considerations

### Backend Scaling
- Upgrade Render plan for more resources
- Implement caching (Redis)
- Use CDN for static assets
- Implement database indexing

### Frontend Scaling
- Use Vercel's automatic scaling
- Implement code splitting
- Optimize bundle size
- Use CDN for assets

### Database Scaling
- Upgrade MongoDB Atlas cluster
- Implement read replicas
- Optimize queries
- Use connection pooling
