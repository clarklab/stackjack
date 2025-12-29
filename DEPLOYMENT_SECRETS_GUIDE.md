# Production Deployment Secrets Guide

This guide explains how to properly configure environment variables and secrets for production deployment to ensure your application starts successfully and all features work correctly.

## 🚨 Critical Environment Variables

### Required Variables (Application will fail without these)

#### `DATABASE_URL`
- **Description**: PostgreSQL database connection string for primary data storage
- **Format**: `postgresql://username:password@hostname:port/database`
- **Example**: `postgresql://user:pass@localhost:5432/myapp`
- **How to set**: 
  - Development: Add to `.env` file
  - Production: Set in deployment secrets/environment variables
  - Replit: Add in the Secrets tab

---

## ⚠️ Optional Variables (Features may be limited without these)

### `SUPABASE_URL`
- **Description**: Supabase project URL for authentication and additional features
- **Format**: `https://your-project-id.supabase.co`
- **Example**: `https://wgfkifdefbcpgyiexzbg.supabase.co`
- **Validation**: Must be a valid HTTPS URL ending with `.supabase.co`
- **Impact if missing**: Authentication features will be disabled

### `SUPABASE_ANON_KEY`
- **Description**: Supabase anonymous key for client authentication
- **Format**: JWT token (long string with dots)
- **Example**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- **Validation**: Must be a valid JWT-like token (contains dots, length > 100 characters)
- **Impact if missing**: Authentication features will be disabled

### `NODE_ENV`
- **Description**: Application environment mode
- **Values**: `development` | `production` | `test`
- **Default**: `development`
- **Impact**: Controls logging, error handling, and build optimizations

---

## 🔧 How to Configure Secrets

### For Replit Deployments

1. **Open your Replit workspace**
2. **Navigate to the Secrets tab** (lock icon in the sidebar)
3. **Add each required variable**:
   - Key: Variable name (e.g., `SUPABASE_URL`)
   - Value: Your actual secret value
4. **Click "Add Secret"** for each variable
5. **Deploy or restart** your application

### For Other Platforms

#### Vercel
```bash
vercel env add SUPABASE_URL
vercel env add SUPABASE_ANON_KEY
```

#### Heroku
```bash
heroku config:set SUPABASE_URL=https://your-project.supabase.co
heroku config:set SUPABASE_ANON_KEY=your-anon-key
```

#### Railway
1. Go to your project dashboard
2. Navigate to "Variables" tab
3. Add each environment variable

#### Docker
```dockerfile
ENV SUPABASE_URL=https://your-project.supabase.co
ENV SUPABASE_ANON_KEY=your-anon-key
```

---

## 🛠️ Getting Supabase Credentials

If you need Supabase credentials:

1. **Go to [supabase.com](https://supabase.com)**
2. **Create a new project** or select existing one
3. **Navigate to Settings → API**
4. **Copy the following**:
   - Project URL (for `SUPABASE_URL`)
   - Anon public key (for `SUPABASE_ANON_KEY`)

---

## ✅ Validation and Testing

### Startup Validation
The application now includes automatic environment validation that will:
- ✅ Check all required variables are present
- ✅ Validate URL and key formats
- ⚠️ Show warnings for missing optional variables
- 🚫 Prevent startup if critical variables are missing

### Log Messages to Look For

#### ✅ Success Messages
```
✅ [Startup] DATABASE_URL: Valid
✅ [Startup] SUPABASE_URL: Valid
🎉 [Startup] All environment variables are properly configured!
```

#### ⚠️ Warning Messages
```
⚠️ [Startup] SUPABASE_URL: Invalid format (non-critical)
⚠️ [Startup] 1 non-critical configuration warnings found
📋 [Startup] Environment validation passed with warnings
```

#### ❌ Error Messages
```
❌ Required environment variable missing: DATABASE_URL
❌ [Startup] Critical environment configuration errors found
```

### Manual Testing
After deployment, test the following endpoints:
- `GET /api/health` - Should return `{"status": "ok"}`
- `GET /api/scores/leaderboard` - Should not return 503 errors

---

## 🚨 Troubleshooting Common Issues

### Application Crashes on Startup
**Symptoms**: App exits immediately, no server logs
**Cause**: Missing required environment variables
**Solution**: 
1. Check startup logs for specific missing variables
2. Add all required variables to your deployment secrets
3. Redeploy the application

### "Service Temporarily Unavailable" Errors
**Symptoms**: API endpoints return 503 status codes
**Cause**: Optional environment variables are missing or invalid
**Solution**:
1. Check which features are failing
2. Add the corresponding environment variables
3. Restart the application

### Invalid URL Format Errors
**Symptoms**: Logs show "Invalid format for SUPABASE_URL"
**Cause**: URL doesn't match expected format
**Solution**:
1. Ensure URL starts with `https://`
2. Ensure URL ends with `.supabase.co`
3. Copy URL directly from Supabase dashboard

### Authentication Not Working
**Symptoms**: Users can't log in or claim scores
**Cause**: Supabase credentials missing or invalid
**Solution**:
1. Verify both `SUPABASE_URL` and `SUPABASE_ANON_KEY` are set
2. Check credentials in Supabase dashboard
3. Ensure keys haven't expired or been rotated

---

## 📋 Production Deployment Checklist

Before deploying to production:

- [ ] `DATABASE_URL` is set and valid
- [ ] `SUPABASE_URL` is set and follows correct format
- [ ] `SUPABASE_ANON_KEY` is set and valid
- [ ] `NODE_ENV` is set to `production`
- [ ] Test deployment with health check endpoint
- [ ] Verify startup logs show all green checkmarks
- [ ] Test key application features (authentication, data submission)
- [ ] Monitor application logs for any errors

---

## 🔐 Security Notes

- **Never commit secrets to version control**
- **Use environment variables for all sensitive data**
- **Rotate keys periodically**
- **Use different credentials for development and production**
- **Monitor access logs for unusual activity**

---

## 📞 Support

If you continue to have issues:

1. **Check the startup validation logs** for specific error messages
2. **Verify your credentials** in the source dashboard (Supabase, etc.)
3. **Test with a minimal configuration** first
4. **Review the troubleshooting section** above

The application is designed to be resilient and provide clear error messages to help you identify and fix configuration issues quickly.