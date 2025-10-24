# Authentication & Deployment Guide for TextHaven

## 🔒 STEP 1: Add Authentication (Restrict Post Creation)

### Option A: Simple Password Protection (Recommended for personal blog)

Add this to your App.tsx:

```typescript
// Add at the top of App.tsx
const [isAuthenticated, setIsAuthenticated] = useState(false)
const [password, setPassword] = useState('')

// Add this password check function
const checkPassword = () => {
  // Change 'your-secret-password' to your actual password
  if (password === 'your-secret-password') {
    setIsAuthenticated(true)
    localStorage.setItem('texthaven-auth', 'true')
    toast.success('Authenticated!')
  } else {
    toast.error('Wrong password!')
  }
}

// Check if already authenticated on load
useEffect(() => {
  const isAuth = localStorage.getItem('texthaven-auth') === 'true'
  setIsAuthenticated(isAuth)
}, [])
```

Then wrap your editor section:
```typescript
{!isAuthenticated ? (
  <div className="min-h-screen flex items-center justify-center">
    <div className="max-w-md w-full p-8 bg-card border rounded-2xl">
      <h2 className="text-2xl font-bold mb-4">Admin Login</h2>
      <Input
        type="password"
        placeholder="Enter password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && checkPassword()}
      />
      <Button onClick={checkPassword} className="w-full mt-4">
        Login
      </Button>
    </div>
  </div>
) : (
  // Your existing editor code
)}
```

### Option B: GitHub OAuth (More Secure)

For production, use GitHub authentication:
1. Install: `npm install @octokit/auth-oauth-app`
2. Create GitHub OAuth App: https://github.com/settings/developers
3. Add OAuth flow with Octokit

### Option C: Firebase Auth / Auth0 / Clerk

Most robust option for serious applications.

---

## 🚀 STEP 2: Deploy Your App

### Option 1: Deploy to Vercel (Easiest - FREE)

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Build your app:**
   ```bash
   npm run build
   ```

3. **Deploy:**
   ```bash
   vercel
   ```

4. **Follow prompts:**
   - Link to your GitHub repo
   - Set project settings
   - Deploy!

**Your site will be live at:** `https://your-project-name.vercel.app`

### Option 2: Deploy to Netlify (FREE)

1. **Install Netlify CLI:**
   ```bash
   npm install -g netlify-cli
   ```

2. **Build:**
   ```bash
   npm run build
   ```

3. **Deploy:**
   ```bash
   netlify deploy --prod
   ```

### Option 3: Deploy to GitHub Pages (FREE)

1. **Install gh-pages:**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Add to package.json:**
   ```json
   {
     "homepage": "https://yourusername.github.io/texthaven",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d dist"
     }
   }
   ```

3. **Deploy:**
   ```bash
   npm run deploy
   ```

### Option 4: Deploy to Your Own Server (VPS)

1. Build: `npm run build`
2. Copy `dist/` folder to your server
3. Serve with nginx/apache

---

## 📋 Pre-Deployment Checklist

- [ ] Set a strong password in your auth code
- [ ] Test authentication flow
- [ ] Build the app: `npm run build`
- [ ] Test the production build locally: `npm run preview`
- [ ] Remove any console.logs
- [ ] Add your domain name (if custom)
- [ ] Set up environment variables for secrets

---

## 🔧 Environment Variables (for production)

Create `.env.production`:
```
VITE_PASSWORD_HASH=your-hashed-password
VITE_API_URL=your-api-url
```

---

## 📦 What You Need

**Already Installed:**
- ✅ Vite (build tool)
- ✅ React
- ✅ All dependencies

**To Deploy:**
- GitHub account (for Vercel/Netlify)
- OR Server with Node.js

**Recommended:**
1. Buy a custom domain ($10-15/year)
2. Point it to your deployment
3. Enable HTTPS (automatic on Vercel/Netlify)

---

## 🎯 Quick Start (Recommended)

**For a personal blog, I recommend:**
1. Add simple password protection (Option A above)
2. Deploy to Vercel (Option 1)
3. Total time: ~15 minutes

Let me know which option you'd like me to implement!
