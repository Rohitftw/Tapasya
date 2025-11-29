#!/bin/bash
# Fix Image Permissions Script
# Run this on your server via SSH or cPanel Terminal

echo "Fixing image permissions..."

# Navigate to website root (adjust path if needed)
cd /path/to/your/website  # CHANGE THIS TO YOUR ACTUAL PATH

# Set directory permissions
find images -type d -exec chmod 755 {} \;

# Set file permissions
find images -type f -exec chmod 644 {} \;

# Specific fixes for common issues
chmod 755 images/
chmod 755 images/tours/
chmod 644 images/*.jpg 2>/dev/null
chmod 644 images/*.png 2>/dev/null

echo "Permissions fixed!"
echo ""
echo "Verifying..."
ls -la images/ | head -10
ls -la images/tours/ | head -10

