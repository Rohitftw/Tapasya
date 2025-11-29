# URGENT: Fix 403 Forbidden Error for Images

## Problem
All images are returning **403 Forbidden** errors. This means the server is blocking access to your images.

## Immediate Fix Steps

### Step 1: Upload Updated .htaccess (DONE)
The `.htaccess` file has been updated to temporarily disable hotlinking protection. **Upload it now!**

### Step 2: Fix File Permissions (CRITICAL)

**Option A: Via cPanel File Manager (Easiest)**
1. Log into cPanel
2. Go to **File Manager**
3. Navigate to your website root (usually `public_html` or `www`)
4. Find the `images` folder
5. **Right-click on `images` folder** → **Change Permissions**
6. Set to: **755** (check: Owner: Read+Write+Execute, Group: Read+Execute, World: Read+Execute)
7. Click **Change Permissions**
8. Now go INSIDE the `images` folder
9. Select ALL files (Ctrl+A or Cmd+A)
10. Right-click → **Change Permissions**
11. Set to: **644** (check: Owner: Read+Write, Group: Read, World: Read)
12. Click **Change Permissions**
13. Repeat for `images/tours` folder and all subfolders:
    - Set folders to **755**
    - Set files to **644**

**Option B: Via FTP Client (FileZilla, etc.)**
1. Connect to your server via FTP
2. Navigate to `images` folder
3. Right-click folder → **File Attributes** / **Change Permissions**
4. Set folders to: **755**
5. Set files to: **644**
6. Apply recursively to all subfolders

**Option C: Via SSH (If you have access)**
```bash
# Navigate to your website root
cd /path/to/your/website  # Replace with actual path

# Fix all folder permissions to 755
find images -type d -exec chmod 755 {} \;

# Fix all file permissions to 644
find images -type f -exec chmod 644 {} \;

# Verify
ls -la images/
ls -la images/tours/
```

### Step 3: Verify Permissions Are Correct

After setting permissions, check:
- **Folders** (images/, images/tours/, etc.): Should be **755**
- **Files** (.jpg, .png, etc.): Should be **644**

### Step 4: Test Again

1. Clear your browser cache (Ctrl+Shift+Delete)
2. Hard refresh the page (Ctrl+F5 or Cmd+Shift+R)
3. Check browser console (F12) - errors should be gone
4. Images should now load!

## Why 403 Errors Happen

403 Forbidden means:
- ✅ Server found the file
- ❌ Server refused to serve it

Common causes:
1. **Wrong permissions** (most common) - Files not readable by web server
2. **.htaccess blocking** - Fixed by updating .htaccess
3. **Directory permissions** - Parent folders need 755
4. **File ownership** - Files owned by wrong user

## Quick Permission Checklist

- [ ] `images/` folder = **755**
- [ ] `images/tours/` folder = **755**
- [ ] All image files (.jpg, .png) = **644**
- [ ] Updated `.htaccess` uploaded
- [ ] Browser cache cleared
- [ ] Tested in browser

## If Still Getting 403 After Fixing Permissions

1. **Check file ownership:**
   ```bash
   ls -la images/
   ```
   Files should be owned by your web server user (usually `www-data`, `apache`, or your cPanel username)

2. **Contact hosting support** with:
   - Screenshot of 403 errors
   - Confirmation that permissions are 755/644
   - Request to check file ownership

3. **Temporary workaround:** Try setting permissions to **777** (not recommended for production, but helps diagnose):
   ```bash
   chmod -R 777 images/
   ```
   If this works, the issue is permissions. Then set back to 755/644 and check ownership.

## Expected Result

After fixing permissions:
- ✅ No more 403 errors in console
- ✅ Images visible on website
- ✅ Direct image URLs work (e.g., `https://www.tapasyareizen.nl/images/chardham.jpg`)

