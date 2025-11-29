// Load shared footer into all pages
(function() {
  function loadFooter() {
    const footerContainer = document.getElementById('footer-container');
    if (!footerContainer) {
      console.warn('Footer container not found');
      return;
    }

    // Check if we're using file:// protocol (local file)
    const isLocalFile = window.location.protocol === 'file:';
    
    if (isLocalFile) {
      // For local file access, show helpful message
      const currentFile = window.location.pathname.split('/').pop() || 'index.html';
      const helpfulMessage = `
        <footer class="bg-gray-900 text-white pt-16 pb-8">
          <div class="container mx-auto px-6 text-center">
            <p class="text-gray-400 mb-4">© 2025 Tapasya Reizen. All rights reserved.</p>
            <div class="bg-amber-900/30 border border-amber-700 rounded-lg p-4 max-w-2xl mx-auto">
              <p class="text-amber-200 font-semibold mb-2">⚠️ Footer Not Loading</p>
              <p class="text-gray-300 text-sm mb-3">You're opening files directly. Please use a local web server:</p>
              <div class="text-left bg-gray-800 p-3 rounded text-xs font-mono text-gray-300 mb-3">
                <div>1. Open terminal in this folder</div>
                <div>2. Run: <span class="text-amber-400">python -m http.server 8000</span></div>
                <div>3. Open: <span class="text-amber-400">http://localhost:8000/${currentFile}</span></div>
              </div>
              <p class="text-gray-400 text-xs">Or double-click <span class="text-amber-400">start-local-server.bat</span> (Windows)</p>
            </div>
          </div>
        </footer>
      `;
      footerContainer.innerHTML = helpfulMessage;
      return;
    }

    // For web server (http/https), use fetch
    fetch('footer.html')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to load footer: ' + response.status);
        }
        return response.text();
      })
      .then(html => {
        footerContainer.innerHTML = html;
        // Replace feather icons after footer is loaded
        if (typeof feather !== 'undefined') {
          feather.replace();
        }
        // Initialize newsletter form if it exists
        initNewsletterForm();
      })
      .catch(error => {
        console.error('Error loading footer:', error);
        showFallbackFooter(footerContainer);
      });
  }

  function showFallbackFooter(container) {
    // Show a simple footer message if loading fails
    container.innerHTML = '<footer class="bg-gray-900 text-white p-8 text-center"><p class="text-gray-400">© 2025 Tapasya Reizen. All rights reserved.</p><p class="text-xs text-gray-500 mt-2">⚠️ Footer loading error. Please check that footer.html exists and refresh the page.</p></footer>';
  }

  function initNewsletterForm() {
    const form = document.getElementById('newsletterForm');
    if (!form) return;

    // Remove existing event listeners by cloning the form
    const newForm = form.cloneNode(true);
    form.parentNode.replaceChild(newForm, form);

    newForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const email = document.getElementById('newsletterEmail').value;
      const messageDiv = document.getElementById('newsletterMessage');
      
      if (messageDiv) {
        messageDiv.textContent = 'Thank you for subscribing!';
        messageDiv.classList.remove('hidden');
        messageDiv.classList.add('text-green-400');
        newForm.reset();
        
        setTimeout(() => {
          messageDiv.classList.add('hidden');
        }, 3000);
      }
    });
  }

  // Load footer when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadFooter);
  } else {
    loadFooter();
  }
})();
