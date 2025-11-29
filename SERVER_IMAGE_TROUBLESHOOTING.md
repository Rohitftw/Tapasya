# Server Image Troubleshooting Guide

## Issue: Images not showing on server but work locally

### Solutions Applied:
1. ✅ All image paths converted to absolute paths (starting with `/`)
2. ✅ URL encoding for spaces in filenames (`%20`)
3. ✅ Base tag added to HTML files

### Common Server Issues & Fixes:

#### 1. **Case Sensitivity (Most Common)**
Linux servers are case-sensitive. Check:
- Folder name: `Egypt` vs `egypt` 
- File names must match exactly

**Fix:** Ensure folder names on server match exactly:
- `images/tours/Egypt/` (capital E)
- `images/tours/Spiritual India Tour/` (exact spacing)

#### 2. **File Permissions**
Images must be readable by the web server.

**Fix:** Set correct permissions via FTP/cPanel:
```bash
chmod 644 images/*.jpg
chmod 644 images/*.png
chmod 755 images/
chmod 755 images/tours/
```

#### 3. **Images Folder Not Uploaded**
Ensure the entire `images` folder structure is uploaded.

**Required Structure:**
```
/
├── index.html
├── images/
│   ├── image00001-removebg-preview (1).png
│   ├── chardham.jpg
│   ├── kailash.jpg
│   └── tours/
│       ├── Egypt/
│       │   ├── Egypt 1.jpg
│       │   ├── Egypt 2.jpg
│       │   └── ...
│       ├── Spiritual India Tour/
│       │   ├── Crowded indian city.jpg
│       │   └── ...
│       └── ...
```

#### 4. **Test Direct Image Access**
Try accessing an image directly in browser:
```
https://www.tapasyareizen.nl/images/image00001-removebg-preview%20(1).png
```

If this fails, the file doesn't exist or has wrong permissions.

#### 5. **Check Browser Console**
Open browser DevTools (F12) → Console tab
Look for 404 errors showing which images are failing.

#### 6. **Verify .htaccess**
The `.htaccess` file has hotlinking protection. Ensure it allows your domain:
```apache
RewriteCond %{HTTP_REFERER} !^https?://(www\.)?tapasyareizen\.nl [NC]
```

### Quick Checklist:
- [ ] All images folder uploaded to server root
- [ ] Folder names match exactly (case-sensitive)
- [ ] File permissions set correctly (644 for files, 755 for folders)
- [ ] Test direct image URL in browser
- [ ] Check browser console for 404 errors
- [ ] Verify .htaccess allows your domain

### If Still Not Working:
1. Check server error logs
2. Verify images folder is in the same directory as index.html
3. Try renaming folders to lowercase (Egypt → egypt) and update code
4. Contact hosting support to check server configuration

