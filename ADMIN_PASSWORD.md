# 🔐 Set Your Admin Password

## IMPORTANT: Change Your Password Before Deploying!

### Step 1: Open App.tsx

Open `src/App.tsx` and find line ~62 (around the `handleAuth` function):

```typescript
const handleAuth = useCallback(() => {
  // Change this password to your own secret password!
  const ADMIN_PASSWORD = '123'
  
  if (password === ADMIN_PASSWORD) {
    // ... rest of code
```

### Step 2: Change the Password

Replace `'your-secret-password-123'` with your own strong password:

```typescript
const ADMIN_PASSWORD = '123'
```

**Tips for a strong password:**
- At least 12 characters
- Mix of uppercase, lowercase, numbers, symbols
- No dictionary words
- Not used anywhere else

### Step 3: Test It

1. Run the app: `npm run dev`
2. Click "Admin Login" button
3. Enter your new password
4. You should see "Authentication successful!"

### Step 4: How It Works

- **Public visitors** can only READ articles
- **You (admin)** can:
  - Click "Admin Login" 
  - Enter password
  - Create, edit, and delete articles
  - Click logout icon to sign out

### Step 5: Before Deployment

⚠️ **IMPORTANT**: For production, consider using environment variables:

1. Create `.env` file:
```
VITE_ADMIN_PASSWORD=your-secret-password
```

2. Update App.tsx:
```typescript
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'fallback-password'
```

3. Set the environment variable on Vercel/Netlify in their dashboard

---

## Current Status

✅ Authentication is now active
✅ Only authenticated users can create/edit/delete posts
✅ Public visitors can read all articles
✅ Login persists in browser (stays logged in)
✅ Logout button available when authenticated

## Default Password (CHANGE THIS!)

Current password: `your-secret-password-123`

**⚠️ CHANGE THIS IMMEDIATELY in App.tsx line ~62**

---

## Need Help?

If you forget your password:
1. Clear browser localStorage
2. Change password in App.tsx
3. Refresh and login with new password
