// Unified Form Handlers
// Handles all three unified forms: Contact, Booking, and Plan My Journey

// Immediate execution marker - if you see this in console, the script loaded
console.log('unified-form-handlers.js: Script file loaded and executing...');

// Helper utilities
function getSubmitButton(form) {
    return form.querySelector('button[type="submit"], input[type="submit"]');
}

function setSubmitButtonState(form, isSubmitting, submittingLabel = 'Please wait...') {
    const submitButton = getSubmitButton(form);
    if (!submitButton) {
        return;
    }

    const isButtonElement = submitButton.tagName.toLowerCase() === 'button';

    if (isSubmitting) {
        if (!submitButton.dataset.originalText) {
            submitButton.dataset.originalText = isButtonElement ? submitButton.innerHTML : submitButton.value;
        }
        if (!submitButton.dataset.locked) {
            if (isButtonElement) {
                submitButton.innerHTML = submittingLabel;
            } else {
                submitButton.value = submittingLabel;
            }
        }
        submitButton.disabled = true;
        submitButton.classList.add('form-submit-disabled');
    } else {
        if (submitButton.dataset.locked) {
            return;
        }
        if (submitButton.dataset.originalText) {
            if (isButtonElement) {
                submitButton.innerHTML = submitButton.dataset.originalText;
            } else {
                submitButton.value = submitButton.dataset.originalText;
            }
            delete submitButton.dataset.originalText;
        }
        submitButton.disabled = false;
        submitButton.classList.remove('form-submit-disabled');
    }
}

function markSubmitButtonCompleted(form, label = 'Submitted &#10003;') {
    const submitButton = getSubmitButton(form);
    if (!submitButton) {
        return;
    }
    const isButtonElement = submitButton.tagName.toLowerCase() === 'button';
    if (isButtonElement) {
        submitButton.innerHTML = label;
    } else {
        submitButton.value = label;
    }
    submitButton.disabled = true;
    submitButton.dataset.locked = 'true';
    submitButton.classList.add('form-submit-disabled');
    delete submitButton.dataset.originalText;
}

function showFormNotice(message) {
    document.querySelectorAll('[data-notification-type="progress"]').forEach(node => node.remove());

    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-amber-500 text-white px-6 py-4 rounded-lg shadow-lg max-w-md';
    notification.style.zIndex = '9999';
    notification.style.animation = 'slideInRight 0.3s ease-out';
    notification.dataset.notificationType = 'progress';

    const notificationContent = document.createElement('div');
    notificationContent.className = 'flex items-center justify-between';

    const messageContainer = document.createElement('div');
    messageContainer.className = 'flex items-center flex-1';
    messageContainer.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" style="margin-right: 12px;">
            <circle cx="12" cy="12" r="10" opacity="0.3"></circle>
            <path d="M12 6v6l4 2" stroke-linecap="round" stroke-linejoin="round"></path>
        </svg>
        <div>
            <p class="font-semibold">Please wait</p>
            <p class="text-sm">${message}</p>
        </div>
    `;

    const closeButton = document.createElement('button');
    closeButton.className = 'ml-4 hover:bg-amber-600 rounded p-1 flex-shrink-0';
    closeButton.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
    `;

    const dismiss = () => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => notification.remove(), 300);
    };

    closeButton.addEventListener('click', dismiss);

    notificationContent.appendChild(messageContainer);
    notificationContent.appendChild(closeButton);
    notification.appendChild(notificationContent);

    document.body.appendChild(notification);

    return dismiss;
}

// Cookie consent banner
const COOKIE_CONSENT_STORAGE_KEY = 'tapasyareizen_cookie_consent';

function initCookieConsent() {
    let consentGiven = false;
    try {
        consentGiven = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY) === 'accepted';
    } catch (error) {
        console.warn('Cookie consent storage unavailable:', error);
        consentGiven = true;
    }

    if (consentGiven || document.getElementById('cookie-consent-banner')) {
        return;
    }

    if (!document.getElementById('cookie-consent-styles')) {
        const style = document.createElement('style');
        style.id = 'cookie-consent-styles';
        style.textContent = `
            .cookie-consent-banner {
                position: fixed;
                bottom: 1rem;
                left: 1rem;
                transform: translateY(0);
                width: min(420px, calc(100% - 2rem));
                background: rgba(17, 24, 39, 0.96);
                color: #f9fafb;
                border-radius: 1rem;
                box-shadow: 0 20px 45px rgba(0, 0, 0, 0.25);
                padding: 1.5rem;
                z-index: 99999;
                backdrop-filter: blur(12px);
                display: flex;
                flex-direction: column;
                gap: 1rem;
            }
            .cookie-consent-banner strong {
                font-size: 1rem;
                font-weight: 600;
                color: #fcd34d;
            }
            .cookie-consent-text {
                font-size: 0.9rem;
                line-height: 1.5;
                color: #e5e7eb;
            }
            .cookie-consent-text a {
                color: #fbbf24;
                text-decoration: underline;
            }
            .cookie-consent-actions {
                display: flex;
                flex-wrap: wrap;
                gap: 0.75rem;
                justify-content: flex-end;
            }
            .cookie-consent-actions button {
                border: none;
                border-radius: 9999px;
                padding: 0.65rem 1.5rem;
                font-weight: 600;
                cursor: pointer;
                font-size: 0.9rem;
            }
            .cookie-consent-accept {
                background: linear-gradient(135deg, #f59e0b, #d97706);
                color: #0f172a;
            }
            .cookie-consent-accept:hover {
                background: linear-gradient(135deg, #fbbf24, #f59e0b);
            }
            .cookie-consent-decline {
                background: transparent;
                color: #f9fafb;
                border: 1px solid rgba(249, 250, 251, 0.3);
            }
            .cookie-consent-decline:hover {
                background: rgba(249, 250, 251, 0.1);
            }
            .cookie-consent-banner,
            .cookie-consent-hide {
                transition: opacity 0.2s ease, transform 0.2s ease;
            }
            .cookie-consent-hide {
                opacity: 0;
                transform: translateY(20px);
            }
            @media (max-width: 500px) {
                .cookie-consent-banner {
                    width: calc(100% - 1.5rem);
                    left: 0.75rem;
                    padding: 1.25rem;
                    gap: 0.85rem;
                }
                .cookie-consent-actions {
                    flex-direction: column;
                    align-items: stretch;
                }
            }
        `;
        document.head.appendChild(style);
    }

    const banner = document.createElement('div');
    banner.id = 'cookie-consent-banner';
    banner.className = 'cookie-consent-banner';
    banner.innerHTML = `
        <strong>We value your privacy</strong>
        <p class="cookie-consent-text">
            We use cookies to enhance your browsing experience, serve personalized content, and analyze our traffic. By clicking <em>Accept</em>, you consent to our use of cookies. Read more in our <a href="cookie-policy.html" target="_blank" rel="noopener">Cookie Policy</a>.
        </p>
        <div class="cookie-consent-actions">
            <button type="button" class="cookie-consent-decline">Decline</button>
            <button type="button" class="cookie-consent-accept">Accept</button>
        </div>
    `;

    const acceptButton = banner.querySelector('.cookie-consent-accept');
    const declineButton = banner.querySelector('.cookie-consent-decline');

    const dismissBanner = (accepted) => {
        try {
            if (accepted) {
                localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, 'accepted');
            } else {
                localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, 'declined');
            }
        } catch (error) {
            console.warn('Cookie consent storage unavailable:', error);
        }
        banner.classList.add('cookie-consent-hide');
        setTimeout(() => banner.remove(), 200);
    };

    acceptButton.addEventListener('click', () => dismissBanner(true));
    declineButton.addEventListener('click', () => dismissBanner(false));

    document.body.appendChild(banner);
}

// Booking context helpers
function slugifyValue(value) {
    if (!value) {
        return '';
    }
    return value
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function prettifySlug(slug) {
    if (!slug) {
        return '';
    }
    return slug
        .replace(/[-_]+/g, ' ')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
        .replace(/\bOf\b/g, 'of')
        .replace(/\bAnd\b/g, 'and')
        .replace(/\bThe\b/g, 'the');
}

function detectTourContext(form) {
    const dataset = form?.dataset || {};
    let slug =
        dataset.tourSlug ||
        dataset.tourId ||
        dataset.tour ||
        dataset.defaultTour ||
        '';
    let label =
        dataset.tourLabel ||
        dataset.tourName ||
        dataset.tourTitle ||
        '';

    if (!slug && dataset.slug) {
        slug = dataset.slug;
    }

    if (!slug) {
        const pathSegment = (window.location.pathname || '')
            .split('/')
            .filter(Boolean)
            .pop() || '';
        slug = slugifyValue(pathSegment.replace(/\.(html?)$/i, ''));
    } else {
        slug = slugifyValue(slug);
    }

    if (!label) {
        const metaTitle = document.querySelector('meta[name="title"]');
        if (metaTitle && metaTitle.getAttribute('content')) {
            label = metaTitle.getAttribute('content').split('|')[0].trim();
        }
    }

    if (!label && document.title) {
        label = document.title.split('|')[0].trim();
    }

    if (!label) {
        label = prettifySlug(slug || 'Custom Tour');
    }

    if (!slug) {
        slug = slugifyValue(label);
    }

    return { slug, label };
}

function applyTourContextToForm(form) {
    const context = detectTourContext(form);
    form.dataset.detectedTourSlug = context.slug;
    form.dataset.detectedTourLabel = context.label;

    const tourField = form.querySelector('[name="tour"]');
    if (tourField && !tourField.value) {
        tourField.value = context.slug;
    }

    const tourLabelField = form.querySelector('[name="tour_label"]');
    if (tourLabelField && !tourLabelField.value) {
        tourLabelField.value = context.label;
    }

    return context;
}

// Form submission handlers
function handleUnifiedContact(form) {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Add form type
    data.form_type = 'contact';
    data.timestamp = new Date().toISOString();
    
    console.log('Contact Form Data:', data);
    
    const dismissNotice = showFormNotice('We are sending your message to Tapasya Reizen.');
    setSubmitButtonState(form, true);
    
    // Send to backend
    sendFormData(data, 'contact')
        .then(response => {
            showFormSuccess('Thank you! Your message has been sent. We\'ll get back to you within 24 hours.');
            markSubmitButtonCompleted(form, 'Message sent &#10003;');
            form.reset();
        })
        .catch(error => {
            showFormError('Sorry, there was an error sending your message. Please try again or call us directly.');
            console.error('Contact form error:', error);
            setSubmitButtonState(form, false);
        })
        .finally(() => {
            if (typeof dismissNotice === 'function') {
                dismissNotice();
            }
        });
}

function handleUnifiedBooking(form) {
    console.log('handleUnifiedBooking called with form:', form);
    
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    console.log('Form data extracted:', data);

    const tourContext = applyTourContextToForm(form);
    console.log('Tour context:', tourContext);
    
    if (!data.tour || data.tour.trim() === '') {
        data.tour = tourContext.slug;
    }
    const derivedLabel =
        data.tour && data.tour.trim() !== ''
            ? prettifySlug(data.tour.trim())
            : tourContext.label;
    if (!data.tour_label || data.tour_label.trim() === '') {
        data.tour_label = derivedLabel;
    }
    
    if (!data.tour || data.tour.trim() === '') {
        console.error('No tour detected');
        showFormError('We couldn\'t determine the tour for this page. Please try again or contact us directly.');
        return;
    }

    if (!data.name || data.name.trim() === '') {
        console.error('Name is required');
        showFormError('Please enter your name.');
        return;
    }
    
    if (!data.email || data.email.trim() === '') {
        console.error('Email is required');
        showFormError('Please enter your email address.');
        return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        console.error('Invalid email format:', data.email);
        showFormError('Please enter a valid email address.');
        return;
    }
    
    // Add form type
    data.form_type = 'booking';
    data.timestamp = new Date().toISOString();
    
    console.log('Booking Form Data (final):', data);
    
    const dismissNotice = showFormNotice('We are submitting your booking enquiry. This may take a few seconds.');
    setSubmitButtonState(form, true);
    
    // Send to backend
    sendFormData(data, 'booking')
        .then(response => {
            console.log('Booking form submission successful:', response);
            const tourName = data.tour_label || prettifySlug(data.tour) || 'your selected tour';
            showFormSuccess(`Thank you! Your booking request for ${tourName} has been submitted. We'll confirm availability and send you details within 24 hours.`);
            markSubmitButtonCompleted(form, 'Request sent &#10003;');
            form.reset();
            applyTourContextToForm(form);
        })
        .catch(error => {
            console.error('Booking form submission error:', error);
            const errorMessage = error.message || 'Sorry, there was an error submitting your booking request. Please try again or call us directly.';
            showFormError(errorMessage);
            setSubmitButtonState(form, false);
        })
        .finally(() => {
            if (typeof dismissNotice === 'function') {
                dismissNotice();
            }
        });
}

function handleUnifiedPlan(form) {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Add form type
    data.form_type = 'plan_journey';
    data.timestamp = new Date().toISOString();
    
    // Get selected tours
    const selectedTours = [];
    form.querySelectorAll('input[name="interested_tours[]"]:checked').forEach(checkbox => {
        selectedTours.push(checkbox.value);
    });
    data.interested_tours = selectedTours;
    
    console.log('Plan My Journey Form Data:', data);
    
    const dismissNotice = showFormNotice('We are sending your journey planner details. Please wait.');
    setSubmitButtonState(form, true);
    
    // Send to backend
    sendFormData(data, 'plan_journey')
        .then(response => {
            showFormSuccess('Thank you! Your consultation request has been submitted. Our travel experts will contact you within 24 hours to discuss your personalized journey.');
            form.reset();
            closePlanModal();
        })
        .catch(error => {
            showFormError('Sorry, there was an error submitting your consultation request. Please try again or call us directly.');
            console.error('Plan journey form error:', error);
        })
        .finally(() => {
            setSubmitButtonState(form, false);
            if (typeof dismissNotice === 'function') {
                dismissNotice();
            }
        });
}

// Send form data to backend
async function sendFormData(data, formType) {
    try {
        // Determine the correct path to the handler based on current location
        let handlerPath = 'unified-form-handler.php';
        const currentPath = window.location.pathname;
        if (currentPath.includes('/nl/')) {
            handlerPath = '../unified-form-handler.php';
        }
        
        const response = await fetch(handlerPath, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                form_type: formType,
                data: data
            })
        });
        
        if (!response.ok) {
            // Try to get error message from response
            let errorMessage = `HTTP error! status: ${response.status}`;
            try {
                const errorData = await response.json();
                if (errorData.message || errorData.error) {
                    errorMessage = errorData.message || errorData.error;
                }
            } catch (e) {
                // If response is not JSON, use status text
                errorMessage = response.statusText || errorMessage;
            }
            throw new Error(errorMessage);
        }
        
        const result = await response.json();
        
        // Check if the response indicates failure
        if (result.success === false) {
            throw new Error(result.message || 'Form submission failed');
        }
        
        return result;
    } catch (error) {
        // Log detailed error for debugging
        console.error('Form submission error:', {
            error: error.message,
            formType: formType,
            data: data
        });
        throw error;
    }
}

// Show success message
function showFormSuccess(message) {
    // Create success notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg max-w-md';
    notification.style.zIndex = '9999';
    notification.style.animation = 'slideInRight 0.3s ease-out';
    notification.innerHTML = `
        <div class="flex items-center justify-between">
            <div class="flex items-center flex-1">
                <svg class="w-6 h-6 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                <div>
                    <p class="font-semibold">Success!</p>
                    <p class="text-sm">${message}</p>
                </div>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 hover:bg-green-600 rounded p-1 flex-shrink-0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds with animation
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Show error message
function showFormError(message) {
    // Create error notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-4 rounded-lg shadow-lg max-w-md';
    notification.style.zIndex = '9999';
    notification.style.animation = 'slideInRight 0.3s ease-out';
    notification.innerHTML = `
        <div class="flex items-center justify-between">
            <div class="flex items-center flex-1">
                <svg class="w-6 h-6 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
                <div>
                    <p class="font-semibold">Error!</p>
                    <p class="text-sm">${message}</p>
                </div>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 hover:bg-red-600 rounded p-1 flex-shrink-0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds with animation
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Plan My Journey Modal Functions
function openPlanModal() {
    const modal = document.getElementById('planModal');
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        feather.replace();
    }
}

function closePlanModal() {
    const modal = document.getElementById('planModal');
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
        
        // Reset form
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
        }
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    const modal = document.getElementById('planModal');
    if (modal && !modal.classList.contains('hidden')) {
        if (e.target === modal) {
            closePlanModal();
        }
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closePlanModal();
    }
});

// Initialize form handlers when DOM is loaded
function initializeFormHandlers() {
    try {
        // Add event listeners to all forms
        // Find contact forms by onsubmit attribute or form id
        const contactForms = document.querySelectorAll('form[onsubmit*="handleUnifiedContact"], form#contact-form');
        contactForms.forEach(form => {
            // Remove inline handler and use event listener instead
            form.removeAttribute('onsubmit');
            // Check if handler already attached
            if (form.dataset.handlerAttached === 'true') return;
            form.dataset.handlerAttached = 'true';
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                e.stopPropagation();
                handleUnifiedContact(this);
            });
        });
        
        // Find booking forms by onsubmit attribute OR data-tour-slug/data-tour-name attributes
        const bookingFormsByOnsubmit = document.querySelectorAll('form[onsubmit*="handleUnifiedBooking"]');
        const bookingFormsByData = document.querySelectorAll('form[data-tour-slug], form[data-tour-name]');
        
        // Combine both NodeLists into a single array, avoiding duplicates
        const allBookingForms = [];
        const seenForms = new Set();
        
        bookingFormsByOnsubmit.forEach(form => {
            if (!seenForms.has(form)) {
                seenForms.add(form);
                allBookingForms.push(form);
            }
        });
        
        bookingFormsByData.forEach(form => {
            if (!seenForms.has(form)) {
                seenForms.add(form);
                allBookingForms.push(form);
            }
        });
        
        console.log('Found booking forms:', allBookingForms.length);
        
        allBookingForms.forEach(form => {
            // Remove inline handler and use event listener instead
            form.removeAttribute('onsubmit');
            // Check if handler already attached
            if (form.dataset.handlerAttached === 'true') {
                console.log('Handler already attached to form:', form);
                return;
            }
            form.dataset.handlerAttached = 'true';
            
            console.log('Attaching handler to form:', form, 'Tour:', form.dataset.tourSlug || form.dataset.tourName);
            
            // Submit event handler
            const submitHandler = function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('Booking form submitted via submit event:', form);
                
                // Get form data for logging
                const formData = new FormData(form);
                const data = Object.fromEntries(formData.entries());
                console.log('Form data:', data);
                
                if (typeof handleUnifiedBookingWrapper === 'function') {
                    handleUnifiedBookingWrapper(form);
                } else {
                    console.error('handleUnifiedBookingWrapper is not defined!');
                    alert('Form handler error. Please refresh the page and try again.');
                }
            };
            
            form.addEventListener('submit', submitHandler);
            
            // Also attach click handler to submit button as fallback
            const submitButton = form.querySelector('button[type="submit"], input[type="submit"]');
            if (submitButton) {
                // Remove any existing click handlers to avoid duplicates
                const newButton = submitButton.cloneNode(true);
                submitButton.parentNode.replaceChild(newButton, submitButton);
                
                newButton.addEventListener('click', function(e) {
                    console.log('Submit button clicked directly');
                    e.preventDefault();
                    e.stopPropagation();
                    
                    // Manually validate form
                    if (!form.checkValidity()) {
                        console.log('Form validation failed');
                        form.reportValidity();
                        return false;
                    }
                    
                    console.log('Form validation passed, submitting...');
                    // Trigger submit event which will be caught by submitHandler
                    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
                    form.dispatchEvent(submitEvent);
                });
            }

            applyTourContextToForm(form);

            const tourSelect = form.querySelector('[name="tour"]');
            if (tourSelect && form.dataset.keepTourSelector !== 'true') {
                tourSelect.removeAttribute('required');
            }
        });
        
        const planForms = document.querySelectorAll('form[onsubmit*="handleUnifiedPlan"]');
        planForms.forEach(form => {
            // Remove inline handler and use event listener instead
            form.removeAttribute('onsubmit');
            // Check if handler already attached
            if (form.dataset.handlerAttached === 'true') return;
            form.dataset.handlerAttached = 'true';
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                e.stopPropagation();
                handleUnifiedPlan(this);
            });
        });
        
        console.log('Form handlers initialized. Found booking forms:', allBookingForms.length);
        
        // Initialize Feather icons
        if (typeof feather !== 'undefined') {
            feather.replace();
        }

        initCookieConsent();
    } catch (error) {
        console.error('Error initializing form handlers:', error);
    }
}

// Export initializeFormHandlers for manual calling
window.initializeFormHandlers = initializeFormHandlers;

// Run immediately if DOM is ready, otherwise wait
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeFormHandlers);
} else {
    // DOM is already ready
    initializeFormHandlers();
}

// Add notification animations to page
if (!document.getElementById('notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }

        .form-submit-disabled {
            opacity: 0.6;
            cursor: not-allowed !important;
            pointer-events: none;
        }
    `;
    document.head.appendChild(style);
}

// Wrapper function with error handling for inline handlers
function handleUnifiedBookingWrapper(form) {
    try {
        if (!form || !form.nodeName || form.nodeName.toLowerCase() !== 'form') {
            console.error('handleUnifiedBooking: Invalid form element provided');
            if (typeof showFormError === 'function') {
                showFormError('Form error: Invalid form element. Please refresh the page and try again.');
            } else {
                alert('Form error: Invalid form element. Please refresh the page and try again.');
            }
            return false;
        }
        return handleUnifiedBooking(form);
    } catch (error) {
        console.error('handleUnifiedBooking error:', error);
        if (typeof showFormError === 'function') {
            showFormError('An error occurred while submitting your booking. Please try again or contact us directly.');
        } else {
            alert('An error occurred while submitting your booking. Please try again or contact us directly.');
        }
        return false;
    }
}

// Export functions for global use - make them available immediately
// These must be exported BEFORE DOMContentLoaded to be available for inline handlers
// Export the wrapper for inline handlers, but also export the direct function
window.handleUnifiedContact = handleUnifiedContact;
window.handleUnifiedBooking = handleUnifiedBookingWrapper; // Use wrapper for inline handlers
window.handleUnifiedBookingDirect = handleUnifiedBooking; // Direct function for programmatic calls
window.handleUnifiedPlan = handleUnifiedPlan;
window.openPlanModal = openPlanModal;
window.closePlanModal = closePlanModal;
window.showFormSuccess = showFormSuccess;
window.showFormError = showFormError;

// Log that functions are exported
console.log('unified-form-handlers.js: Functions exported to window object');
console.log('handleUnifiedBooking available:', typeof window.handleUnifiedBooking);

