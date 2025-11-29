# Server Image Fix Guide

## Quick Fix Steps

### Step 1: Upload Test Script
1. Upload `test-image-access.php` to your server root (same folder as index.html)
2. Access it via browser: `https://www.tapasyareizen.nl/test-image-access.php`
3. This will show you exactly what's wrong

### Step 2: Fix .htaccess (Already Done)
The `.htaccess` file has been updated to allow images from your domain. Make sure it's uploaded.

### Step 3: Check File Permissions

**Via cPanel File Manager:**
1. Go to File Manager
2. Navigate to `images` folder
3. Right-click → Change Permissions
4. Set folders to `755`
5. Set files to `644`

**Via SSH (if you have access):**
```bash
cd /path/to/your/website
chmod -R 755 images
find images -type f -exec chmod 644 {} \;
```

### Step 4: Verify Folder Structure

Ensure your server has this exact structure:
```
/
├── index.html
├── .htaccess
├── images/
│   ├── image00001-removebg-preview (1).png
│   ├── chardham.jpg
│   ├── kailash.jpg
│   ├── india-thailand-bali.jpg
│   ├── igt.jpg
│   └── tours/
│       ├── Egypt/
│       │   ├── Egypt 1.jpg
│       │   ├── Egypt 2.jpg
│       │   ├── Egypt 3.jpg
│       │   ├── Egypt 4.jpg
│       │   └── Egypt 5.jpg
│       ├── Spiritual India Tour/
│       │   ├── Crowded indian city.jpg
│       │   ├── Crowded scene indian city.jpg
│       │   ├── Indian city buildings scene.jpg
│       │   └── Spiritual place in India.jpg
│       ├── chardham/
│       ├── kailash/
│       ├── itb/
│       ├── southindia/
│       └── Umrah/
```

### Step 5: Case Sensitivity Check

**CRITICAL:** Linux servers are case-sensitive!

Check these folder names match EXACTLY:
- ✅ `Egypt` (capital E) - NOT `egypt`
- ✅ `Spiritual India Tour` (exact spacing)
- ✅ `Umrah` (capital U) - NOT `umrah`

### Step 6: Test Direct Image Access

Try these URLs directly in your browser:
1. `https://www.tapasyareizen.nl/images/image00001-removebg-preview%20(1).png`
2. `https://www.tapasyareizen.nl/images/chardham.jpg`
3. `https://www.tapasyareizen.nl/images/tours/Egypt/Egypt%201.jpg`

**If these fail:**
- File doesn't exist on server
- Wrong file name (case sensitivity)
- Wrong permissions
- .htaccess blocking access

### Step 7: Check Browser Console

1. Open your website
2. Press F12 (Developer Tools)
3. Go to Console tab
4. Look for 404 errors
5. Check Network tab → Images filter
6. See which images are failing

### Common Issues & Solutions

#### Issue 1: "403 Forbidden" Error
**Solution:** Fix file permissions (Step 3)

#### Issue 2: "404 Not Found" Error
**Causes:**
- File not uploaded
- Wrong folder name (case sensitivity)
- Wrong file path

**Solution:**
- Verify file exists on server
- Check folder names match exactly
- Use test-image-access.php to verify

#### Issue 3: Images load in direct URL but not on page
**Causes:**
- .htaccess hotlinking protection
- CORS issues
- Referrer policy

**Solution:** Already fixed in .htaccess update

#### Issue 4: Some images work, others don't
**Causes:**
- Case sensitivity (Egypt vs egypt)
- Spaces in filenames not URL-encoded
- Specific files not uploaded

**Solution:**
- Check exact folder/file names
- Ensure all files are uploaded
- Verify URL encoding (%20 for spaces)

### Still Not Working?

1. **Run the test script:** `test-image-access.php`
2. **Check server error logs** (usually in cPanel → Errors)
3. **Contact hosting support** with:
   - Screenshot of test-image-access.php results
   - Browser console errors
   - Server error log entries

### Verification Checklist

- [ ] test-image-access.php uploaded and accessible
- [ ] All images folder uploaded to server
- [ ] Folder permissions: 755
- [ ] File permissions: 644
- [ ] Folder names match exactly (case-sensitive)
- [ ] .htaccess file uploaded
- [ ] Direct image URLs work in browser
- [ ] No 404 errors in browser console
- [ ] Images visible on website

