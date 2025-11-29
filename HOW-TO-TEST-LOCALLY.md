# How to Test Your Website Locally

## ⚠️ Important: You MUST use a web server to test the footer!

The footer will NOT work if you open HTML files directly (double-clicking them).

## ✅ Solution: Use Local Server

### Step 1: Start the Local Server

**Option A - Use the batch file (Windows):**
1. Double-click `start-local-server.bat`
2. A terminal window will open - keep it open

**Option B - Use command line:**
1. Open terminal/command prompt in this folder
2. Run: `python -m http.server 8000`
3. Keep the terminal open

### Step 2: Open in Browser

Instead of opening files directly, use these URLs:

- **Homepage:** http://localhost:8000/index.html
- **15-Day Spiritual Tour:** http://localhost:8000/15-day-spiritual-group-tour-india.html
- **Char Dham Yatra:** http://localhost:8000/char-dham-yatra.html
- **Blog:** http://localhost:8000/blog.html
- **Contact:** http://localhost:8000/contact.html
- **Any other page:** http://localhost:8000/[filename].html

### Step 3: Test on Your Web Server

Once you upload to your web server, the footer will work automatically because web servers use `http://` or `https://` protocol.

## 🛑 To Stop the Server

Press `Ctrl+C` in the terminal window, or close the terminal.

