# Red Carpet Event Registration Form

This project handles form submissions for the Red Carpet Event registration and sends emails using SMTP configuration.

## Setup Instructions

### 1. Install PHPMailer via Composer

To send emails using the SMTP configuration, you need to install PHPMailer. Run the following command in your project directory:

```bash
composer install
```

If you don't have Composer installed, download it from [https://getcomposer.org/](https://getcomposer.org/)

### 2. SMTP Configuration

The SMTP configuration is already set in `submit.php`:

- **SMTP Host**: smtp.hostinger.com
- **SMTP Port**: 465
- **SMTP Username**: info@tapasyareizen.nl
- **SMTP Encryption**: SSL
- **From Email**: info@tapasyareizen.nl
- **From Name**: Tapasya Reizen

### 3. File Structure

- `index-event.html` - The main registration form
- `submit.php` - Backend handler for form submissions
- `composer.json` - PHP dependencies configuration

### 4. Testing

After installing Composer dependencies, test the form by:

1. Opening `index-event.html` in a web browser
2. Filling out the registration form
3. Submitting the form
4. The form data will be sent via email using the configured SMTP settings

## Notes

- The form validates all required fields (Full Name, Email, Phone, Number of Guests)
- Optional fields include: Event Date, Dietary Requirements, Special Requests, and Source
- Email notifications are sent to `info@tapasyareizen.nl` when a new registration is submitted
- The system includes both HTML and plain text email formats

