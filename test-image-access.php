<?php
/**
 * Image Access Test Script
 * Upload this to your server root and access via browser to test image paths
 */

header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html>
<head>
    <title>Image Access Test - Tapasya Reizen</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5; }
        .test-item { background: white; padding: 15px; margin: 10px 0; border-radius: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .success { color: green; }
        .error { color: red; }
        img { max-width: 200px; max-height: 200px; margin: 10px 0; border: 2px solid #ddd; }
        .path { font-family: monospace; background: #f0f0f0; padding: 5px; border-radius: 3px; }
    </style>
</head>
<body>
    <h1>Image Access Test</h1>
    <p>This script tests if images are accessible on your server.</p>
    
    <?php
    $baseDir = __DIR__;
    $imagesDir = $baseDir . '/images';
    
    echo "<div class='test-item'>";
    echo "<h3>Server Information</h3>";
    echo "<p><strong>Base Directory:</strong> <span class='path'>$baseDir</span></p>";
    echo "<p><strong>Images Directory:</strong> <span class='path'>$imagesDir</span></p>";
    echo "<p><strong>Images Directory Exists:</strong> " . (is_dir($imagesDir) ? "<span class='success'>YES</span>" : "<span class='error'>NO</span>") . "</p>";
    echo "<p><strong>Images Directory Readable:</strong> " . (is_readable($imagesDir) ? "<span class='success'>YES</span>" : "<span class='error'>NO</span>") . "</p>";
    echo "</div>";
    
    // Test logo
    $logoPath = $imagesDir . '/image00001-removebg-preview (1).png';
    $logoUrl = '/images/image00001-removebg-preview%20(1).png';
    echo "<div class='test-item'>";
    echo "<h3>Logo Test</h3>";
    echo "<p><strong>File Path:</strong> <span class='path'>$logoPath</span></p>";
    echo "<p><strong>File Exists:</strong> " . (file_exists($logoPath) ? "<span class='success'>YES</span>" : "<span class='error'>NO</span>") . "</p>";
    echo "<p><strong>File Readable:</strong> " . (is_readable($logoPath) ? "<span class='success'>YES</span>" : "<span class='error'>NO</span>") . "</p>";
    echo "<p><strong>File Permissions:</strong> <span class='path'>" . substr(sprintf('%o', fileperms($logoPath)), -4) . "</span></p>";
    if (file_exists($logoPath)) {
        echo "<p><strong>Image Preview:</strong></p>";
        echo "<img src='$logoUrl' alt='Logo' onerror=\"this.style.border='3px solid red'; this.alt='FAILED TO LOAD'\">";
    }
    echo "</div>";
    
    // Test tour images
    $tourDirs = [
        'Egypt' => 'Egypt/Egypt%201.jpg',
        'Spiritual India Tour' => 'Spiritual%20India%20Tour/Crowded%20indian%20city.jpg',
        'chardham' => 'chardham/1.jpg',
        'kailash' => 'kailash/1.jpg'
    ];
    
    echo "<div class='test-item'>";
    echo "<h3>Tour Images Test</h3>";
    foreach ($tourDirs as $dir => $file) {
        $fullPath = $imagesDir . '/tours/' . str_replace(['%20', '%'], [' ', ''], $file);
        $urlPath = '/images/tours/' . $file;
        $dirPath = dirname($fullPath);
        
        echo "<h4>$dir</h4>";
        echo "<p><strong>Directory:</strong> <span class='path'>$dirPath</span> - " . (is_dir($dirPath) ? "<span class='success'>EXISTS</span>" : "<span class='error'>MISSING</span>") . "</p>";
        echo "<p><strong>File:</strong> <span class='path'>$fullPath</span> - " . (file_exists($fullPath) ? "<span class='success'>EXISTS</span>" : "<span class='error'>MISSING</span>") . "</p>";
        if (file_exists($fullPath)) {
            echo "<p><strong>URL:</strong> <a href='$urlPath' target='_blank'>$urlPath</a></p>";
            echo "<img src='$urlPath' alt='$dir' onerror=\"this.style.border='3px solid red'; this.alt='FAILED TO LOAD'\">";
        }
        echo "<hr>";
    }
    echo "</div>";
    
    // Check folder structure
    echo "<div class='test-item'>";
    echo "<h3>Folder Structure Check</h3>";
    if (is_dir($imagesDir)) {
        echo "<ul>";
        $iterator = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($imagesDir, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::SELF_FIRST
        );
        $count = 0;
        foreach ($iterator as $file) {
            if ($count++ > 50) {
                echo "<li>... (showing first 50 items)</li>";
                break;
            }
            $relativePath = str_replace($baseDir, '', $file->getPathname());
            $type = $file->isDir() ? '📁' : '📄';
            $perms = substr(sprintf('%o', $file->getPerms()), -4);
            echo "<li>$type <span class='path'>$relativePath</span> (perms: $perms)</li>";
        }
        echo "</ul>";
    } else {
        echo "<p class='error'>Images directory not found!</p>";
    }
    echo "</div>";
    ?>
    
    <div class="test-item">
        <h3>Manual Tests</h3>
        <p>Try accessing these URLs directly in your browser:</p>
        <ul>
            <li><a href="/images/image00001-removebg-preview%20(1).png" target="_blank">/images/image00001-removebg-preview%20(1).png</a></li>
            <li><a href="/images/chardham.jpg" target="_blank">/images/chardham.jpg</a></li>
            <li><a href="/images/tours/Egypt/Egypt%201.jpg" target="_blank">/images/tours/Egypt/Egypt%201.jpg</a></li>
            <li><a href="/images/tours/Spiritual%20India%20Tour/Crowded%20indian%20city.jpg" target="_blank">/images/tours/Spiritual%20India%20Tour/Crowded%20indian%20city.jpg</a></li>
        </ul>
    </div>
</body>
</html>

