// Tapasya Reizen Smart Chatbot
class TapasyaChatbot {
    constructor() {
        this.isOpen = false;
        this.conversationState = 'greeting';
        this.userInfo = {
            name: '',
            email: '',
            phone: '',
            tourInterest: '',
            message: ''
        };
        this.tourData = {
            'South India': {
                name: 'Sacred South India Temple Tour',
                duration: '18 days',
                dates: 'Nov 1-18, 2025',
                price: '€2,499',
                highlights: 'Ancient temples, Cultural immersion, Spiritual ceremonies',
                link: 'southindia.html'
            },
            'Brazil': {
                name: 'Brazil Salvador Spiritual Journey',
                duration: '10 days',
                dates: 'Custom dates',
                price: '€2,799',
                highlights: 'Bahian culture, African heritage, Spiritual traditions',
                link: 'brazil-salvador.html'
            },
            'India-Thailand-Bali': {
                name: 'India-Thailand-Bali Multi-Country Tour',
                duration: '15 days',
                dates: 'Multiple departures',
                price: '€3,299',
                highlights: 'Three countries, Diverse cultures, Temple visits',
                link: 'india-thailand-bali.html'
            },
            'Aryan Summit': {
                name: 'International Aryan Summit Tour',
                duration: '13 days',
                dates: 'Nov 23 - Dec 5, 2025',
                price: '€2,199',
                highlights: 'Cultural summit, Golden Triangle, Sacred sites',
                link: 'aryan-summit.html'
            },
            'Golden Triangle': {
                name: 'India Golden Triangle Tour',
                duration: '10 days',
                dates: 'Multiple departures',
                price: '€1,899',
                highlights: 'Delhi, Agra, Jaipur, Taj Mahal',
                link: 'india-golden-triangle.html'
            },
            'Char Dham': {
                name: 'Char Dham Yatra',
                duration: '12 days',
                dates: 'May-Oct 2025',
                price: '€2,599',
                highlights: 'Four sacred shrines, Himalayan journey, Spiritual awakening',
                link: 'char-dham-yatra.html'
            },
            'Kailash Mansarovar': {
                name: 'Kailash Mansarovar Yatra',
                duration: '14 days',
                dates: 'June-Sept 2025',
                price: '€3,999',
                highlights: 'Mount Kailash, Sacred lake, Parikrama pilgrimage',
                link: 'kailash-mansarovar.html'
            },
            'Umrah': {
                name: 'Umrah - Ziyarat Saudi Arabia',
                duration: '15 days',
                dates: 'Year-round',
                price: '$3,500',
                highlights: 'Mecca, Medina, Holy sites, Spiritual journey',
                link: 'umrah-ziyarat.html'
            }
        };
        this.init();
    }

    init() {
        this.createChatWidget();
        this.attachEventListeners();
    }

    createChatWidget() {
        const chatHTML = `
            <!-- Chat Widget Button -->
            <div id="chat-widget" class="fixed bottom-6 right-6 z-50">
                <button id="chat-toggle" class="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-full p-4 shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 flex items-center justify-center group">
                    <svg id="chat-icon-open" class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
                    </svg>
                    <svg id="chat-icon-close" class="w-7 h-7 hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                    <span class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">1</span>
                </button>

                <!-- Chat Window -->
                <div id="chat-window" class="hidden absolute bottom-20 right-0 w-96 bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300">
                    <!-- Chat Header -->
                    <div class="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center space-x-3">
                                <div class="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                                    <svg class="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                    </svg>
                                </div>
                                <div>
                                    <h3 class="font-bold text-lg">Tapasya Assistant</h3>
                                    <p class="text-xs text-amber-100">Online • Ready to help</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Chat Messages -->
                    <div id="chat-messages" class="h-96 overflow-y-auto p-4 bg-gray-50 space-y-3">
                        <!-- Messages will be added here -->
                    </div>

                    <!-- Chat Input -->
                    <div class="border-t bg-white p-4">
                        <div id="quick-replies" class="mb-3 flex flex-wrap gap-2">
                            <!-- Quick reply buttons will be added here -->
                        </div>
                        <div class="flex space-x-2">
                            <input type="text" id="chat-input" placeholder="Type your message..." 
                                class="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent">
                            <button id="chat-send" class="bg-amber-500 text-white rounded-full p-2 hover:bg-amber-600 transition-colors duration-200">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', chatHTML);
        
        // Start conversation after a delay
        setTimeout(() => this.startConversation(), 1000);
    }

    attachEventListeners() {
        const toggleBtn = document.getElementById('chat-toggle');
        const sendBtn = document.getElementById('chat-send');
        const input = document.getElementById('chat-input');

        toggleBtn.addEventListener('click', () => this.toggleChat());
        sendBtn.addEventListener('click', () => this.sendMessage());
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
    }

    toggleChat() {
        this.isOpen = !this.isOpen;
        const chatWindow = document.getElementById('chat-window');
        const openIcon = document.getElementById('chat-icon-open');
        const closeIcon = document.getElementById('chat-icon-close');

        if (this.isOpen) {
            chatWindow.classList.remove('hidden');
            openIcon.classList.add('hidden');
            closeIcon.classList.remove('hidden');
            setTimeout(() => this.scrollToBottom(), 100);
        } else {
            chatWindow.classList.add('hidden');
            openIcon.classList.remove('hidden');
            closeIcon.classList.add('hidden');
        }
    }

    startConversation() {
        this.addBotMessage("Namaste! 🙏 Welcome to Tapasya Reizen. I'm here to help you discover transformative spiritual journeys.");
        setTimeout(() => {
            this.addBotMessage("How can I assist you today?");
            this.showQuickReplies([
                'View all tours',
                'I have a question',
                'Book a consultation'
            ]);
        }, 1000);
    }

    addBotMessage(message) {
        const messagesDiv = document.getElementById('chat-messages');
        const messageHTML = `
            <div class="flex items-start space-x-2 animate-fade-in">
                <div class="w-8 h-8 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                </div>
                <div class="bg-white rounded-2xl rounded-tl-none px-4 py-2 shadow-sm max-w-xs">
                    <p class="text-sm text-gray-800">${message}</p>
                </div>
            </div>
        `;
        messagesDiv.insertAdjacentHTML('beforeend', messageHTML);
        this.scrollToBottom();
    }

    addUserMessage(message) {
        const messagesDiv = document.getElementById('chat-messages');
        const messageHTML = `
            <div class="flex items-start space-x-2 justify-end animate-fade-in">
                <div class="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl rounded-tr-none px-4 py-2 shadow-sm max-w-xs">
                    <p class="text-sm">${message}</p>
                </div>
            </div>
        `;
        messagesDiv.insertAdjacentHTML('beforeend', messageHTML);
        this.scrollToBottom();
    }

    showQuickReplies(replies) {
        const quickRepliesDiv = document.getElementById('quick-replies');
        quickRepliesDiv.innerHTML = '';
        
        replies.forEach(reply => {
            const button = document.createElement('button');
            button.className = 'px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium hover:bg-amber-200 transition-colors duration-200';
            button.textContent = reply;
            button.addEventListener('click', () => this.handleQuickReply(reply));
            quickRepliesDiv.appendChild(button);
        });
    }

    clearQuickReplies() {
        document.getElementById('quick-replies').innerHTML = '';
    }

    handleQuickReply(reply) {
        this.addUserMessage(reply);
        this.clearQuickReplies();
        this.processMessage(reply);
    }

    sendMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (message) {
            this.addUserMessage(message);
            input.value = '';
            this.clearQuickReplies();
            this.processMessage(message);
        }
    }

    processMessage(message) {
        const lowerMsg = message.toLowerCase();

        // Tour inquiry
        if (lowerMsg.includes('tour') || lowerMsg.includes('view all') || lowerMsg.includes('package')) {
            setTimeout(() => this.showAllTours(), 500);
        }
        // Specific tour questions
        else if (lowerMsg.includes('south india') || lowerMsg.includes('temple')) {
            setTimeout(() => this.showTourDetails('South India'), 500);
        }
        else if (lowerMsg.includes('brazil') || lowerMsg.includes('salvador')) {
            setTimeout(() => this.showTourDetails('Brazil'), 500);
        }
        else if (lowerMsg.includes('thailand') || lowerMsg.includes('bali')) {
            setTimeout(() => this.showTourDetails('India-Thailand-Bali'), 500);
        }
        else if (lowerMsg.includes('aryan') || lowerMsg.includes('summit')) {
            setTimeout(() => this.showTourDetails('Aryan Summit'), 500);
        }
        else if (lowerMsg.includes('golden triangle') || lowerMsg.includes('taj mahal')) {
            setTimeout(() => this.showTourDetails('Golden Triangle'), 500);
        }
        else if (lowerMsg.includes('char dham') || lowerMsg.includes('chardham')) {
            setTimeout(() => this.showTourDetails('Char Dham'), 500);
        }
        else if (lowerMsg.includes('kailash') || lowerMsg.includes('mansarovar')) {
            setTimeout(() => this.showTourDetails('Kailash Mansarovar'), 500);
        }
        else if (lowerMsg.includes('umrah') || lowerMsg.includes('mecca') || lowerMsg.includes('saudi')) {
            setTimeout(() => this.showTourDetails('Umrah'), 500);
        }
        // Contact/booking
        else if (lowerMsg.includes('book') || lowerMsg.includes('consultation') || lowerMsg.includes('contact')) {
            setTimeout(() => this.startBookingProcess(), 500);
        }
        // Price inquiry
        else if (lowerMsg.includes('price') || lowerMsg.includes('cost') || lowerMsg.includes('much')) {
            setTimeout(() => this.showPriceInfo(), 500);
        }
        // General question
        else {
            setTimeout(() => this.handleGeneralQuestion(lowerMsg), 500);
        }
    }

    showAllTours() {
        this.addBotMessage("Here are our transformative spiritual journeys:");
        
        setTimeout(() => {
            const toursList = Object.keys(this.tourData).map(key => {
                const tour = this.tourData[key];
                return `<strong>${tour.name}</strong><br/><small class="text-gray-600">${tour.duration} • ${tour.price}</small>`;
            }).join('<br/><br/>');
            
            const messagesDiv = document.getElementById('chat-messages');
            const tourCard = `
                <div class="flex items-start space-x-2 animate-fade-in">
                    <div class="w-8 h-8 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                        </svg>
                    </div>
                    <div class="bg-white rounded-2xl rounded-tl-none px-4 py-3 shadow-sm max-w-xs">
                        <div class="text-sm text-gray-800">${toursList}</div>
                        <a href="all-journeys.html" target="_blank" class="inline-block mt-3 text-xs text-amber-600 font-semibold hover:text-amber-700">View Full Details →</a>
                    </div>
                </div>
            `;
            messagesDiv.insertAdjacentHTML('beforeend', tourCard);
            this.scrollToBottom();
        }, 500);

        setTimeout(() => {
            this.addBotMessage("Would you like more details about any specific tour?");
            this.showQuickReplies(['Yes, tell me more', 'Book a consultation', 'Contact us']);
        }, 1500);
    }

    showTourDetails(tourKey) {
        const tour = this.tourData[tourKey];
        
        this.addBotMessage(`Great choice! Here's information about the ${tour.name}:`);
        
        setTimeout(() => {
            const messagesDiv = document.getElementById('chat-messages');
            const tourCard = `
                <div class="flex items-start space-x-2 animate-fade-in">
                    <div class="w-8 h-8 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                        </svg>
                    </div>
                    <div class="bg-white rounded-2xl rounded-tl-none px-4 py-3 shadow-sm max-w-xs">
                        <div class="text-sm text-gray-800">
                            <strong class="text-amber-600">${tour.name}</strong><br/>
                            <span class="text-xs text-gray-600">📅 ${tour.duration} | ${tour.dates}</span><br/>
                            <span class="text-lg font-bold text-gray-900">${tour.price}</span><br/><br/>
                            <strong>Highlights:</strong><br/>
                            <span class="text-xs">${tour.highlights}</span>
                        </div>
                        <a href="${tour.link}" target="_blank" class="inline-block mt-3 text-xs text-amber-600 font-semibold hover:text-amber-700">View Full Itinerary →</a>
                    </div>
                </div>
            `;
            messagesDiv.insertAdjacentHTML('beforeend', tourCard);
            this.scrollToBottom();
        }, 500);

        setTimeout(() => {
            this.addBotMessage("Would you like to schedule a consultation to discuss this tour?");
            this.showQuickReplies(['Yes, book consultation', 'See other tours', 'I have questions']);
        }, 1500);
    }

    showPriceInfo() {
        this.addBotMessage("Our tour prices range from €1,899 to €3,999 depending on the destination and duration.");
        setTimeout(() => {
            this.addBotMessage("All tours include accommodation, guided tours, most meals, and spiritual experiences. Would you like details about a specific tour?");
            this.showQuickReplies(['View all tours', 'Book consultation', 'Contact us']);
        }, 1000);
    }

    handleGeneralQuestion(question) {
        if (question.includes('hello') || question.includes('hi')) {
            this.addBotMessage("Hello! How can I help you with your spiritual journey today?");
            this.showQuickReplies(['View tours', 'Ask a question', 'Book consultation']);
        }
        else if (question.includes('when') || question.includes('date')) {
            this.addBotMessage("We have multiple departures throughout the year. Each tour has specific dates - would you like to see all available tours?");
            this.showQuickReplies(['Yes, show tours', 'Contact for custom dates']);
        }
        else if (question.includes('include') || question.includes('what')) {
            this.addBotMessage("Our tours typically include: ✓ Accommodation ✓ Guided tours ✓ Most meals ✓ Transportation ✓ Spiritual ceremonies ✓ Cultural experiences");
            this.showQuickReplies(['View tours', 'Book consultation']);
        }
        else {
            this.addBotMessage("That's a great question! I'd be happy to collect your details and have our travel experts respond with comprehensive information.");
            this.showQuickReplies(['Yes, contact me', 'View tours', 'Ask something else']);
        }
    }

    startBookingProcess() {
        this.conversationState = 'collecting_name';
        this.addBotMessage("Wonderful! Let me collect some information to help our team assist you better.");
        setTimeout(() => {
            this.addBotMessage("What's your name?");
            this.clearQuickReplies();
        }, 800);
    }

    collectUserInfo(message) {
        switch(this.conversationState) {
            case 'collecting_name':
                this.userInfo.name = message;
                this.conversationState = 'collecting_email';
                setTimeout(() => {
                    this.addBotMessage(`Nice to meet you, ${message}! What's your email address?`);
                }, 500);
                break;

            case 'collecting_email':
                if (this.validateEmail(message)) {
                    this.userInfo.email = message;
                    this.conversationState = 'collecting_phone';
                    setTimeout(() => {
                        this.addBotMessage("Great! And your phone number?");
                    }, 500);
                } else {
                    setTimeout(() => {
                        this.addBotMessage("Please provide a valid email address.");
                    }, 500);
                }
                break;

            case 'collecting_phone':
                this.userInfo.phone = message;
                this.conversationState = 'collecting_tour';
                setTimeout(() => {
                    this.addBotMessage("Which tour are you interested in?");
                    this.showQuickReplies(Object.keys(this.tourData));
                }, 500);
                break;

            case 'collecting_tour':
                this.userInfo.tourInterest = message;
                this.conversationState = 'collecting_message';
                setTimeout(() => {
                    this.addBotMessage("Any specific questions or requirements? (optional - type 'none' to skip)");
                }, 500);
                break;

            case 'collecting_message':
                this.userInfo.message = message;
                this.conversationState = 'complete';
                setTimeout(() => {
                    this.sendInquiryToEmail();
                }, 500);
                break;
        }
    }

    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    async sendInquiryToEmail() {
        // Show processing message
        this.addBotMessage("Sending your inquiry to our team...");
        
        try {
            // Prepare form data for unified form handler
            const formData = {
                form_type: 'chatbot_inquiry',
                data: {
                    name: this.userInfo.name,
                    email: this.userInfo.email,
                    phone: this.userInfo.phone,
                    tour_interest: this.userInfo.tourInterest,
                    message: this.userInfo.message,
                    source: 'Chatbot'
                }
            };

            // Send to unified form handler
            const response = await fetch('unified-form-handler.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.success) {
                // Show success message
                this.addBotMessage("✅ Thank you! Your inquiry has been sent successfully.");
                setTimeout(() => {
                    this.addBotMessage("Our team will contact you within 24 hours. You should also receive a confirmation email shortly.");
                    this.showQuickReplies(['View all tours', 'Visit contact page', 'Start over']);
                }, 1000);
            } else {
                // Show error message
                this.addBotMessage("❌ There was an issue sending your inquiry. Let me try an alternative method.");
                setTimeout(() => {
                    this.fallbackEmailMethod();
                }, 1000);
            }
        } catch (error) {
            console.error('Error sending chatbot inquiry:', error);
            this.addBotMessage("❌ There was an issue sending your inquiry. Let me try an alternative method.");
            setTimeout(() => {
                this.fallbackEmailMethod();
            }, 1000);
        }
    }

    fallbackEmailMethod() {
        const subject = `New Tour Inquiry from ${this.userInfo.name} (Chatbot)`;
        const body = `
New tour inquiry received via chatbot:

Name: ${this.userInfo.name}
Email: ${this.userInfo.email}
Phone: ${this.userInfo.phone}
Tour Interest: ${this.userInfo.tourInterest}
Message: ${this.userInfo.message}

Submitted: ${new Date().toLocaleString('nl-NL')}
        `.trim();

        // Create mailto link as fallback
        const mailtoLink = `mailto:info@tapasyareizen.nl?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        
        // Open email client
        window.location.href = mailtoLink;

        // Show confirmation
        this.addBotMessage("I've prepared an email with your information. Your email client should open automatically.");
        setTimeout(() => {
            this.addBotMessage("Our team will contact you within 24 hours. In the meantime, feel free to explore our website!");
            this.showQuickReplies(['View all tours', 'Visit contact page', 'Start over']);
        }, 1500);
    }

    scrollToBottom() {
        const messagesDiv = document.getElementById('chat-messages');
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }
}

// Initialize chatbot when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const chatbot = new TapasyaChatbot();
    
    // Override sendMessage to handle conversation states
    const originalSendMessage = chatbot.sendMessage.bind(chatbot);
    chatbot.sendMessage = function() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (message) {
            this.addUserMessage(message);
            input.value = '';
            this.clearQuickReplies();
            
            // Check if we're collecting user info
            if (['collecting_name', 'collecting_email', 'collecting_phone', 'collecting_tour', 'collecting_message'].includes(this.conversationState)) {
                this.collectUserInfo(message);
            } else {
                this.processMessage(message);
            }
        }
    };
});

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes fade-in {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    .animate-fade-in {
        animation: fade-in 0.3s ease-out;
    }
    #chat-messages::-webkit-scrollbar {
        width: 6px;
    }
    #chat-messages::-webkit-scrollbar-track {
        background: #f1f1f1;
    }
    #chat-messages::-webkit-scrollbar-thumb {
        background: #d97706;
        border-radius: 3px;
    }
    #chat-messages::-webkit-scrollbar-thumb:hover {
        background: #b45309;
    }
`;
document.head.appendChild(style);

