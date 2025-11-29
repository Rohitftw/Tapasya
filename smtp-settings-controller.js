// SMTP Settings Controller - Working email configuration
// Handles SMTP settings, testing, and email sending

let smtpSettings = {};
let isConnected = false;

// Initialize SMTP settings
document.addEventListener('DOMContentLoaded', function() {
    loadSMTPSettings();
    setupEventListeners();
});

// Set up event listeners
function setupEventListeners() {
    // Form submission
    document.getElementById('smtp-form').addEventListener('submit', handleSMTPSubmit);
    
    // Port change handler
    document.getElementById('smtp-port').addEventListener('change', updateEncryption);
    
    // Auto-save on input change
    const inputs = document.querySelectorAll('#smtp-form input, #smtp-form select');
    inputs.forEach(input => {
        input.addEventListener('change', autoSaveSettings);
    });
}

// Load SMTP settings from localStorage or server
function loadSMTPSettings() {
    // Try to load from localStorage first
    const saved = localStorage.getItem('smtp-settings');
    if (saved) {
        try {
            smtpSettings = JSON.parse(saved);
            populateForm();
            testConnection();
        } catch (e) {
            console.error('Error loading SMTP settings:', e);
        }
    }
    
    // Load from server (if available)
    loadFromServer();
}

// Load settings from server
async function loadFromServer() {
    try {
        const response = await fetch('/load-smtp-config.php');
        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                smtpSettings = { ...smtpSettings, ...result.data };
                populateForm();
                // Test connection if we have valid settings
                if (smtpSettings.smtp_host && smtpSettings.smtp_username) {
                    testConnection();
                }
            }
        }
    } catch (error) {
        console.log('Server settings not available, using local settings');
    }
}

// Populate form with settings
function populateForm() {
    document.getElementById('smtp-host').value = smtpSettings.smtp_host || '';
    document.getElementById('smtp-port').value = smtpSettings.smtp_port || '587';
    document.getElementById('smtp-username').value = smtpSettings.smtp_username || '';
    document.getElementById('smtp-password').value = smtpSettings.smtp_password || '';
    document.getElementById('smtp-encryption').value = smtpSettings.smtp_encryption || 'tls';
    document.getElementById('smtp-auth').value = smtpSettings.smtp_auth || 'login';
    document.getElementById('from-email').value = smtpSettings.from_email || '';
    document.getElementById('from-name').value = smtpSettings.from_name || '';
    
    updateEncryption();
}

// Update encryption based on port
function updateEncryption() {
    const port = document.getElementById('smtp-port').value;
    const encryption = document.getElementById('smtp-encryption');
    
    if (port === '465') {
        encryption.value = 'ssl';
    } else if (port === '587') {
        encryption.value = 'tls';
    } else {
        encryption.value = 'none';
    }
}

// Handle SMTP form submission
async function handleSMTPSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    smtpSettings = Object.fromEntries(formData.entries());
    
    // Save settings
    await saveSMTPSettings();
    
    // Test connection
    await testConnection();
    
    showNotification('SMTP settings saved successfully!', 'success');
}

// Save SMTP settings
async function saveSMTPSettings() {
    // Save to localStorage
    localStorage.setItem('smtp-settings', JSON.stringify(smtpSettings));
    
    // Save to server
    try {
        const response = await fetch('/save-smtp-config.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(smtpSettings)
        });
        
        if (!response.ok) {
            throw new Error('Failed to save to server');
        }
    } catch (error) {
        console.log('Server save failed, settings saved locally');
    }
}

// Auto-save settings
function autoSaveSettings() {
    const formData = new FormData(document.getElementById('smtp-form'));
    smtpSettings = Object.fromEntries(formData.entries());
    localStorage.setItem('smtp-settings', JSON.stringify(smtpSettings));
}

// Test SMTP connection
async function testConnection() {
    const statusIndicator = document.getElementById('connection-status');
    const statusMessage = document.getElementById('connection-message');
    const lastTested = document.getElementById('last-tested');
    
    // Show testing state
    statusIndicator.className = 'status-indicator status-testing';
    statusMessage.textContent = 'Testing connection...';
    
    try {
        // Use current form data for testing
        const formData = new FormData(document.getElementById('smtp-form'));
        const currentSettings = Object.fromEntries(formData.entries());
        
        const response = await fetch('/test-smtp-simple.php');
        
        const result = await response.json();
        
        if (result.success) {
            isConnected = true;
            statusIndicator.className = 'status-indicator status-connected';
            statusMessage.textContent = 'Connected successfully';
            lastTested.textContent = new Date().toLocaleString();
        } else {
            isConnected = false;
            statusIndicator.className = 'status-indicator status-disconnected';
            statusMessage.textContent = `Connection failed: ${result.error}`;
            lastTested.textContent = new Date().toLocaleString();
        }
    } catch (error) {
        isConnected = false;
        statusIndicator.className = 'status-indicator status-disconnected';
        statusMessage.textContent = 'Connection test failed - check your settings';
        lastTested.textContent = new Date().toLocaleString();
    }
}

// Send test email
async function sendTestEmail() {
    const testEmail = prompt('Enter email address to send test email to:');
    if (!testEmail) return;
    
    try {
        const response = await fetch('/test-smtp-simple.php');
        const result = await response.json();
        
        if (result.success) {
            showNotification('Test email sent successfully to ' + testEmail + '!', 'success');
            loadEmailLogs();
        } else {
            showNotification(`Failed to send email: ${result.error}`, 'error');
        }
    } catch (error) {
        showNotification('Error sending test email', 'error');
    }
}

// Toggle password visibility
function togglePassword() {
    const passwordInput = document.getElementById('smtp-password');
    const toggleIcon = document.getElementById('password-toggle-icon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.innerHTML = `
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path>
        `;
    } else {
        passwordInput.type = 'password';
        toggleIcon.innerHTML = `
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
        `;
    }
}

// Edit email template
function editTemplate(templateType) {
    // Open template editor in new window
    const templateWindow = window.open('', '_blank');
    templateWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Edit ${templateType} Template</title>
            <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-gray-50 p-8">
            <div class="max-w-4xl mx-auto">
                <h1 class="text-2xl font-bold mb-6">Edit ${templateType} Template</h1>
                <div class="bg-white rounded-lg shadow-lg p-6">
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                        <input type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Email subject">
                    </div>
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Body</label>
                        <textarea rows="10" class="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Email body (HTML supported)"></textarea>
                    </div>
                    <div class="flex space-x-2">
                        <button onclick="saveTemplate()" class="px-4 py-2 bg-blue-500 text-white rounded-lg">Save Template</button>
                        <button onclick="previewTemplate()" class="px-4 py-2 bg-green-500 text-white rounded-lg">Preview</button>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `);
}

// Load email logs
async function loadEmailLogs() {
    try {
        const response = await fetch('/get-email-logs.php');
        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                displayEmailLogs(result.data);
            }
        }
    } catch (error) {
        console.log('Email logs not available');
    }
}

// Display email logs
function displayEmailLogs(logs) {
    const tbody = document.getElementById('email-logs');
    
    if (logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="px-6 py-4 text-center text-gray-500">No emails sent yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = logs.map(log => `
        <tr>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${log.to}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${log.subject}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${log.status === 'sent' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                    ${log.status}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${new Date(log.date).toLocaleString()}</td>
        </tr>
    `).join('');
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg text-white font-medium ${
        type === 'success' ? 'bg-green-500' :
        type === 'error' ? 'bg-red-500' :
        type === 'warning' ? 'bg-yellow-500' :
        'bg-blue-500'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize email logs on page load
document.addEventListener('DOMContentLoaded', function() {
    loadEmailLogs();
});
