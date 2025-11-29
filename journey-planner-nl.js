/**
 * Multi-Step Journey Planner - Dutch Version
 * Interactive journey planning experience
 */

let currentStep = 0;
const totalSteps = 6;
let journeyData = {
    // Step 1: Journey Type
    journeyType: '',
    
    // Step 2: Experience Level & Interests
    experienceLevel: '',
    interests: [],
    
    // Step 3: Travel Details
    travelers: 1,
    duration: '',
    travelDates: '',
    flexibility: '',
    
    // Step 4: Preferences
    accommodationStyle: '',
    pace: '',
    groupSize: '',
    
    // Step 5: Personal Details
    name: '',
    email: '',
    phone: '',
    
    // Step 6: Final Touches
    specialRequirements: '',
    newsletter: false
};

// Journey type options with descriptions and tour suggestions
const journeyTypes = {
    spiritual: {
        title: 'Spiritueel & Pelgrimstocht',
        icon: '🕉️',
        description: 'Heilige tempels, meditatieretraites en oude spirituele praktijken',
        tours: ['Char Dham Yatra', 'Kailash Mansarovar']
    },
    cultural: {
        title: 'Culturele Onderdompeling',
        icon: '🎭',
        description: 'Lokale tradities, festivals en authentieke culturele ervaringen',
        tours: ['India Gouden Driehoek']
    },
    adventure: {
        title: 'Avontuur & Natuur',
        icon: '⛰️',
        description: 'Trekking, bergreizen en natuurlijke wonderen',
        tours: ['Kailash Mansarovar', 'Char Dham Yatra']
    },
    wellness: {
        title: 'Wellness & Yoga',
        icon: '🧘',
        description: 'Yogaretraites, ayurveda en holistische genezing',
        tours: ['India-Thailand-Bali']
    },
    multi: {
        title: 'Multi-Bestemming',
        icon: '🌏',
        description: 'Verken meerdere landen en culturen in één reis',
        tours: ['India-Thailand-Bali']
    },
    custom: {
        title: 'Aangepaste Ervaring',
        icon: '✨',
        description: 'Maak een volledig op maat gemaakte reis alleen voor jou',
        tours: ['Aangepaste Tour']
    }
};

// Initialize journey planner
function initJourneyPlanner() {
    currentStep = 0;
    journeyData = {
        journeyType: '',
        experienceLevel: '',
        interests: [],
        travelers: 1,
        duration: '',
        travelDates: '',
        flexibility: '',
        accommodationStyle: '',
        pace: '',
        groupSize: '',
        name: '',
        email: '',
        phone: '',
        specialRequirements: '',
        newsletter: false
    };
    renderStep();
}

// Render current step
function renderStep() {
    const content = document.getElementById('journeyPlannerContent');
    const steps = [
        renderStep1, // Journey Type
        renderStep2, // Experience & Interests
        renderStep3, // Travel Details
        renderStep4, // Preferences
        renderStep5, // Personal Info
        renderStep6  // Review & Submit
    ];
    
    // Render the current step
    content.innerHTML = steps[currentStep]();
    
    // Update progress
    updateProgress();
    
    // Update navigation buttons
    updateNavigation();
    
    // Replace feather icons
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
}

// Step 1: Journey Type
function renderStep1() {
    return `
        <div class="max-w-4xl mx-auto fade-in-step">
            <div class="text-center mb-8">
                <h3 class="text-3xl font-bold text-gray-900 mb-3">Welk type reis spreekt u aan?</h3>
                <p class="text-lg text-gray-600">Kies de ervaring die resoneert met uw ziel</p>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                ${Object.keys(journeyTypes).map(key => {
                    const type = journeyTypes[key];
                    const selected = journeyData.journeyType === key;
                    return `
                        <div class="journey-type-card ${selected ? 'selected' : ''}" onclick="selectJourneyType('${key}')">
                            <div class="text-5xl mb-3">${type.icon}</div>
                            <h4 class="text-xl font-bold text-gray-900 mb-2">${type.title}</h4>
                            <p class="text-sm text-gray-600">${type.description}</p>
                            ${selected ? '<div class="absolute top-4 right-4 text-amber-500"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"></path></svg></div>' : ''}
                        </div>
                    `;
                }).join('')}
            </div>
            
            ${journeyData.journeyType ? `
                <div class="mt-8 p-6 bg-amber-50 border border-amber-200 rounded-2xl">
                    <h4 class="font-bold text-amber-900 mb-3">✨ Aanbevolen Reizen:</h4>
                    <div class="flex flex-wrap gap-2">
                        ${journeyTypes[journeyData.journeyType].tours.map(tour => 
                            `<span class="px-4 py-2 bg-white border border-amber-300 rounded-full text-sm font-medium text-amber-900">${tour}</span>`
                        ).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
        
        <style>
            .journey-type-card {
                position: relative;
                padding: 2rem;
                background: linear-gradient(135deg, #ffffff 0%, #fefce8 100%);
                border: 2px solid #fef3c7;
                border-radius: 1.5rem;
                cursor: pointer;
                transition: all 0.3s ease;
                text-align: center;
            }
            
            .journey-type-card:hover {
                transform: translateY(-8px);
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
                border-color: #f59e0b;
            }
            
            .journey-type-card.selected {
                background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
                border-color: #f59e0b;
                border-width: 3px;
            }
            
            .fade-in-step {
                animation: fadeInUp 0.5s ease-out;
            }
            
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        </style>
    `;
}

// Step 2: Experience & Interests
function renderStep2() {
    const interests = [
        { id: 'temples', label: 'Heilige Tempels & Sites', icon: '🛕' },
        { id: 'meditation', label: 'Meditatie & Mindfulness', icon: '🧘‍♀️' },
        { id: 'yoga', label: 'Yoga & Wellness', icon: '🕉️' },
        { id: 'culture', label: 'Lokale Cultuur & Tradities', icon: '🎭' },
        { id: 'food', label: 'Culinaire Ervaringen', icon: '🍜' },
        { id: 'nature', label: 'Natuur & Landschappen', icon: '🌄' },
        { id: 'history', label: 'Historische Sites', icon: '🏛️' },
        { id: 'festivals', label: 'Festivals & Ceremonies', icon: '🎉' }
    ];
    
    return `
        <div class="max-w-4xl mx-auto fade-in-step">
            <div class="text-center mb-8">
                <h3 class="text-3xl font-bold text-gray-900 mb-3">Vertel ons over uw reiservaring</h3>
                <p class="text-lg text-gray-600">Dit helpt ons de perfecte reis voor u te creëren</p>
            </div>
            
            <!-- Experience Level -->
            <div class="mb-10">
                <h4 class="text-xl font-bold text-gray-900 mb-4">Uw Reiservaringsniveau</h4>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div class="experience-option ${journeyData.experienceLevel === 'first' ? 'selected' : ''}" onclick="selectExperience('first')">
                        <div class="text-3xl mb-2">🌱</div>
                        <h5 class="font-bold text-gray-900">Eerste Keer</h5>
                        <p class="text-sm text-gray-600 mt-1">Nieuw met spiritueel reizen</p>
                    </div>
                    <div class="experience-option ${journeyData.experienceLevel === 'some' ? 'selected' : ''}" onclick="selectExperience('some')">
                        <div class="text-3xl mb-2">🌿</div>
                        <h5 class="font-bold text-gray-900">Enige Ervaring</h5>
                        <p class="text-sm text-gray-600 mt-1">Enkele reizen gemaakt</p>
                    </div>
                    <div class="experience-option ${journeyData.experienceLevel === 'experienced' ? 'selected' : ''}" onclick="selectExperience('experienced')">
                        <div class="text-3xl mb-2">🌳</div>
                        <h5 class="font-bold text-gray-900">Ervaren</h5>
                        <p class="text-sm text-gray-600 mt-1">Ervaren spiritueel reiziger</p>
                    </div>
                </div>
            </div>
            
            <!-- Interests -->
            <div>
                <h4 class="text-xl font-bold text-gray-900 mb-4">Wat interesseert u het meest? (Selecteer alles wat van toepassing is)</h4>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                    ${interests.map(interest => `
                        <div class="interest-chip ${journeyData.interests.includes(interest.id) ? 'selected' : ''}" onclick="toggleInterest('${interest.id}')">
                            <div class="text-2xl mb-1">${interest.icon}</div>
                            <div class="text-sm font-medium">${interest.label}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
        
        <style>
            .experience-option {
                padding: 1.5rem;
                background: white;
                border: 2px solid #e5e7eb;
                border-radius: 1rem;
                cursor: pointer;
                transition: all 0.3s ease;
                text-align: center;
            }
            
            .experience-option:hover {
                border-color: #f59e0b;
                transform: translateY(-4px);
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            }
            
            .experience-option.selected {
                background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
                border-color: #f59e0b;
                border-width: 3px;
            }
            
            .interest-chip {
                padding: 1rem;
                background: white;
                border: 2px solid #e5e7eb;
                border-radius: 0.75rem;
                cursor: pointer;
                transition: all 0.3s ease;
                text-align: center;
            }
            
            .interest-chip:hover {
                border-color: #f59e0b;
                transform: scale(1.05);
            }
            
            .interest-chip.selected {
                background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
                border-color: #f59e0b;
                border-width: 2px;
            }
        </style>
    `;
}

// Step 3: Travel Details
function renderStep3() {
    return `
        <div class="max-w-3xl mx-auto fade-in-step">
            <div class="text-center mb-8">
                <h3 class="text-3xl font-bold text-gray-900 mb-3">Plan uw reisgegevens</h3>
                <p class="text-lg text-gray-600">Help ons uw reisvoorkeuren te begrijpen</p>
            </div>
            
            <div class="space-y-6">
                <!-- Number of Travelers -->
                <div class="form-group">
                    <label class="block text-lg font-bold text-gray-900 mb-3">Hoeveel reizigers?</label>
                    <div class="flex items-center gap-4">
                        <button type="button" class="w-12 h-12 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold transition" onclick="adjustTravelers(-1)">−</button>
                        <input type="number" id="travelers" value="${journeyData.travelers}" min="1" max="50" class="w-24 text-center text-2xl font-bold text-gray-900 border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-amber-500 focus:outline-none" onchange="journeyData.travelers = parseInt(this.value)">
                        <button type="button" class="w-12 h-12 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold transition" onclick="adjustTravelers(1)">+</button>
                        <span class="text-gray-600 ml-2">${journeyData.travelers === 1 ? 'persoon' : 'personen'}</span>
                    </div>
                </div>
                
                <!-- Trip Duration -->
                <div class="form-group">
                    <label class="block text-lg font-bold text-gray-900 mb-3">Hoe lang wilt u reizen?</label>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                        ${['1 week', '2 weken', '3 weken', '1 maand+'].map(duration => `
                            <div class="duration-option ${journeyData.duration === duration ? 'selected' : ''}" onclick="selectDuration('${duration}')">
                                ${duration}
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <!-- Travel Dates -->
                <div class="form-group">
                    <label class="block text-lg font-bold text-gray-900 mb-3">Wanneer wilt u reizen?</label>
                    <input type="text" id="travelDates" value="${journeyData.travelDates}" class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-amber-500 focus:outline-none text-gray-900" placeholder="bijv. mei 2025, zomer 2025, flexibel" onchange="journeyData.travelDates = this.value">
                </div>
                
                <!-- Date Flexibility -->
                <div class="form-group">
                    <label class="block text-lg font-bold text-gray-900 mb-3">Hoe flexibel zijn uw data?</label>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                        ${[
                            { value: 'fixed', label: 'Vaste Data', desc: 'Alleen specifieke data' },
                            { value: 'somewhat', label: 'Enigszins Flexibel', desc: '±1-2 weken' },
                            { value: 'very', label: 'Zeer Flexibel', desc: 'Altijd in het seizoen' }
                        ].map(flex => `
                            <div class="flexibility-option ${journeyData.flexibility === flex.value ? 'selected' : ''}" onclick="selectFlexibility('${flex.value}')">
                                <div class="font-bold text-gray-900">${flex.label}</div>
                                <div class="text-sm text-gray-600 mt-1">${flex.desc}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
        
        <style>
            .duration-option, .flexibility-option {
                padding: 1rem;
                background: white;
                border: 2px solid #e5e7eb;
                border-radius: 0.75rem;
                cursor: pointer;
                transition: all 0.3s ease;
                text-align: center;
            }
            
            .duration-option:hover, .flexibility-option:hover {
                border-color: #f59e0b;
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
            }
            
            .duration-option.selected, .flexibility-option.selected {
                background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
                border-color: #f59e0b;
                border-width: 3px;
            }
        </style>
    `;
}

// Step 4: Preferences
function renderStep4() {
    return `
        <div class="max-w-3xl mx-auto fade-in-step">
            <div class="text-center mb-8">
                <h3 class="text-3xl font-bold text-gray-900 mb-3">Uw reisvoorkeuren</h3>
                <p class="text-lg text-gray-600">Laten we uw reiservaring personaliseren</p>
            </div>
            
            <div class="space-y-8">
                <!-- Accommodation Style -->
                <div class="form-group">
                    <label class="block text-lg font-bold text-gray-900 mb-4">Accommodatiestijl</label>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        ${[
                            { value: 'comfort', label: 'Comfortabel', icon: '🏨', desc: 'Middenklasse hotels & pensions' },
                            { value: 'premium', label: 'Premium', icon: '✨', desc: 'Luxe hotels & resorts' },
                            { value: 'authentic', label: 'Authentiek', icon: '🏡', desc: 'Lokale homestays & ashrams' }
                        ].map(acc => `
                            <div class="preference-card ${journeyData.accommodationStyle === acc.value ? 'selected' : ''}" onclick="selectAccommodation('${acc.value}')">
                                <div class="text-4xl mb-2">${acc.icon}</div>
                                <h5 class="font-bold text-gray-900">${acc.label}</h5>
                                <p class="text-sm text-gray-600 mt-1">${acc.desc}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <!-- Travel Pace -->
                <div class="form-group">
                    <label class="block text-lg font-bold text-gray-900 mb-4">Reistempo</label>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        ${[
                            { value: 'relaxed', label: 'Ontspannen', icon: '🌺', desc: 'Meer tijd op minder plaatsen' },
                            { value: 'balanced', label: 'Gebalanceerd', icon: '⚖️', desc: 'Mix van activiteiten & rust' },
                            { value: 'active', label: 'Actief', icon: '⚡', desc: 'Zoveel mogelijk zien en doen' }
                        ].map(pace => `
                            <div class="preference-card ${journeyData.pace === pace.value ? 'selected' : ''}" onclick="selectPace('${pace.value}')">
                                <div class="text-4xl mb-2">${pace.icon}</div>
                                <h5 class="font-bold text-gray-900">${pace.label}</h5>
                                <p class="text-sm text-gray-600 mt-1">${pace.desc}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <!-- Group Size Preference -->
                <div class="form-group">
                    <label class="block text-lg font-bold text-gray-900 mb-4">Groepsgrootte Voorkeur</label>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        ${[
                            { value: 'private', label: 'Privé', icon: '👥', desc: 'Alleen u/uw groep' },
                            { value: 'small', label: 'Kleine Groep', icon: '👨‍👩‍👧‍👦', desc: '6-12 reizigers' },
                            { value: 'large', label: 'Grote Groep', icon: '👨‍👩‍👧‍👦👨‍👩‍👧‍👦', desc: '12+ reizigers' }
                        ].map(group => `
                            <div class="preference-card ${journeyData.groupSize === group.value ? 'selected' : ''}" onclick="selectGroupSize('${group.value}')">
                                <div class="text-4xl mb-2">${group.icon}</div>
                                <h5 class="font-bold text-gray-900">${group.label}</h5>
                                <p class="text-sm text-gray-600 mt-1">${group.desc}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
        
        <style>
            .preference-card {
                padding: 1.5rem;
                background: white;
                border: 2px solid #e5e7eb;
                border-radius: 1rem;
                cursor: pointer;
                transition: all 0.3s ease;
                text-align: center;
            }
            
            .preference-card:hover {
                border-color: #f59e0b;
                transform: translateY(-4px);
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            }
            
            .preference-card.selected {
                background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
                border-color: #f59e0b;
                border-width: 3px;
            }
        </style>
    `;
}

// Step 5: Personal Information
function renderStep5() {
    return `
        <div class="max-w-2xl mx-auto fade-in-step">
            <div class="text-center mb-8">
                <h3 class="text-3xl font-bold text-gray-900 mb-3">Bijna klaar! Laten we contact opnemen</h3>
                <p class="text-lg text-gray-600">We sturen uw gepersonaliseerde reisplan naar dit e-mailadres</p>
            </div>
            
            <div class="space-y-6">
                <div class="form-group">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Volledige Naam *</label>
                    <input type="text" id="name" value="${journeyData.name}" class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-amber-500 focus:outline-none text-gray-900" placeholder="Voer uw naam in" required onchange="journeyData.name = this.value">
                </div>
                
                <div class="form-group">
                    <label class="block text-sm font-medium text-gray-700 mb-2">E-mailadres *</label>
                    <input type="email" id="email" value="${journeyData.email}" class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-amber-500 focus:outline-none text-gray-900" placeholder="uw@email.nl" required onchange="journeyData.email = this.value">
                </div>
                
                <div class="form-group">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Telefoonnummer *</label>
                    <input type="tel" id="phone" value="${journeyData.phone}" class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-amber-500 focus:outline-none text-gray-900" placeholder="+31 6 12345678" required onchange="journeyData.phone = this.value">
                </div>
                
                <div class="form-group">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Speciale Wensen of Verzoeken (Optioneel)</label>
                    <textarea id="specialRequirements" rows="4" class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-amber-500 focus:outline-none text-gray-900" placeholder="Dieetbeperkingen, toegankelijkheidsbehoeften, speciale gelegenheden, enz." onchange="journeyData.specialRequirements = this.value">${journeyData.specialRequirements}</textarea>
                </div>
                
                <div class="flex items-start">
                    <input type="checkbox" id="newsletter" ${journeyData.newsletter ? 'checked' : ''} class="mt-1 h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded" onchange="journeyData.newsletter = this.checked">
                    <label class="ml-3 text-sm text-gray-700" for="newsletter">
                        <span class="font-medium">Abonneer u op onze nieuwsbrief</span>
                        <p class="text-gray-500 mt-1">Ontvang spirituele reisinsights, exclusieve aanbiedingen en reisinspiratie</p>
                    </label>
                </div>
            </div>
        </div>
    `;
}

// Step 6: Review & Submit
function renderStep6() {
    const journeyTypeName = journeyTypes[journeyData.journeyType]?.title || 'Niet geselecteerd';
    const experienceLevelName = journeyData.experienceLevel === 'first' ? 'Eerste Keer' : 
                                 journeyData.experienceLevel === 'some' ? 'Enige Ervaring' : 'Ervaren';
    
    return `
        <div class="max-w-3xl mx-auto fade-in-step">
            <div class="text-center mb-8">
                <h3 class="text-3xl font-bold text-gray-900 mb-3">Uw Perfecte Reis Wacht! ✨</h3>
                <p class="text-lg text-gray-600">Bekijk uw reisplan voordat u het indient</p>
            </div>
            
            <div class="bg-gradient-to-br from-amber-50 via-white to-amber-50 border-2 border-amber-200 rounded-2xl p-8 space-y-6">
                <!-- Journey Overview -->
                <div>
                    <h4 class="text-xl font-bold text-amber-900 mb-4 flex items-center">
                        <i data-feather="compass" class="w-5 h-5 mr-2"></i>
                        Reisoverzicht
                    </h4>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Reistype</div>
                            <div class="font-semibold text-gray-900">${journeyTypeName}</div>
                        </div>
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Ervaringsniveau</div>
                            <div class="font-semibold text-gray-900">${experienceLevelName}</div>
                        </div>
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Interesses</div>
                            <div class="font-semibold text-gray-900">${journeyData.interests.length > 0 ? journeyData.interests.length + ' geselecteerd' : 'Geen'}</div>
                        </div>
                    </div>
                </div>
                
                <!-- Travel Details -->
                <div class="border-t border-amber-200 pt-6">
                    <h4 class="text-xl font-bold text-amber-900 mb-4 flex items-center">
                        <i data-feather="calendar" class="w-5 h-5 mr-2"></i>
                        Reisgegevens
                    </h4>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Reizigers</div>
                            <div class="font-semibold text-gray-900">${journeyData.travelers} ${journeyData.travelers === 1 ? 'persoon' : 'personen'}</div>
                        </div>
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Duur</div>
                            <div class="font-semibold text-gray-900">${journeyData.duration || 'Niet gespecificeerd'}</div>
                        </div>
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Reisdata</div>
                            <div class="font-semibold text-gray-900">${journeyData.travelDates || 'Flexibel'}</div>
                        </div>
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Datumflexibiliteit</div>
                            <div class="font-semibold text-gray-900">${journeyData.flexibility || 'Niet gespecificeerd'}</div>
                        </div>
                    </div>
                </div>
                
                <!-- Preferences -->
                <div class="border-t border-amber-200 pt-6">
                    <h4 class="text-xl font-bold text-amber-900 mb-4 flex items-center">
                        <i data-feather="sliders" class="w-5 h-5 mr-2"></i>
                        Voorkeuren
                    </h4>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Accommodatie</div>
                            <div class="font-semibold text-gray-900 capitalize">${journeyData.accommodationStyle || 'Niet gespecificeerd'}</div>
                        </div>
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Reistempo</div>
                            <div class="font-semibold text-gray-900 capitalize">${journeyData.pace || 'Niet gespecificeerd'}</div>
                        </div>
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Groepsgrootte</div>
                            <div class="font-semibold text-gray-900 capitalize">${journeyData.groupSize || 'Niet gespecificeerd'}</div>
                        </div>
                    </div>
                </div>
                
                <!-- Contact Info -->
                <div class="border-t border-amber-200 pt-6">
                    <h4 class="text-xl font-bold text-amber-900 mb-4 flex items-center">
                        <i data-feather="user" class="w-5 h-5 mr-2"></i>
                        Contactgegevens
                    </h4>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Naam</div>
                            <div class="font-semibold text-gray-900">${journeyData.name}</div>
                        </div>
                        <div class="info-item">
                            <div class="text-sm text-gray-600">E-mail</div>
                            <div class="font-semibold text-gray-900">${journeyData.email}</div>
                        </div>
                        <div class="info-item">
                            <div class="text-sm text-gray-600">Telefoon</div>
                            <div class="font-semibold text-gray-900">${journeyData.phone}</div>
                        </div>
                    </div>
                    ${journeyData.specialRequirements ? `
                        <div class="mt-4">
                            <div class="text-sm text-gray-600 mb-1">Speciale Wensen</div>
                            <div class="font-semibold text-gray-900">${journeyData.specialRequirements}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
            
            <div class="mt-6 p-6 bg-green-50 border border-green-200 rounded-2xl">
                <h4 class="font-bold text-green-900 mb-2 flex items-center">
                    <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    Wat Gebeurt Er Nu?
                </h4>
                <ul class="space-y-2 text-sm text-green-800">
                    <li class="flex items-start">
                        <span class="mr-2">✓</span>
                        <span>Onze deskundige reisplanners zullen uw voorkeuren bekijken</span>
                    </li>
                    <li class="flex items-start">
                        <span class="mr-2">✓</span>
                        <span>We maken een gepersonaliseerd reisschema op maat van uw behoeften</span>
                    </li>
                    <li class="flex items-start">
                        <span class="mr-2">✓</span>
                        <span>U ontvangt uw aangepaste reisplan binnen 24 uur</span>
                    </li>
                    <li class="flex items-start">
                        <span class="mr-2">✓</span>
                        <span>We plannen een consultatie om uw reis te bespreken en te verfijnen</span>
                    </li>
                </ul>
            </div>
        </div>
        
        <style>
            .info-item {
                padding: 1rem;
                background: white;
                border-radius: 0.5rem;
            }
        </style>
    `;
}

// Selection functions
function selectJourneyType(type) {
    journeyData.journeyType = type;
    renderStep();
}

function selectExperience(level) {
    journeyData.experienceLevel = level;
    renderStep();
}

function toggleInterest(interest) {
    const index = journeyData.interests.indexOf(interest);
    if (index > -1) {
        journeyData.interests.splice(index, 1);
    } else {
        journeyData.interests.push(interest);
    }
    renderStep();
}

function adjustTravelers(delta) {
    const newValue = journeyData.travelers + delta;
    if (newValue >= 1 && newValue <= 50) {
        journeyData.travelers = newValue;
        document.getElementById('travelers').value = newValue;
        renderStep();
    }
}

function selectDuration(duration) {
    journeyData.duration = duration;
    renderStep();
}

function selectFlexibility(flex) {
    journeyData.flexibility = flex;
    renderStep();
}

function selectAccommodation(acc) {
    journeyData.accommodationStyle = acc;
    renderStep();
}

function selectPace(pace) {
    journeyData.pace = pace;
    renderStep();
}

function selectGroupSize(size) {
    journeyData.groupSize = size;
    renderStep();
}

// Navigation functions
function updateProgress() {
    const percent = ((currentStep + 1) / totalSteps) * 100;
    document.getElementById('progressBar').style.width = percent + '%';
    document.getElementById('currentStep').textContent = currentStep + 1;
    document.getElementById('progressPercent').textContent = Math.round(percent);
}

function updateNavigation() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    // Show/hide previous button
    if (currentStep === 0) {
        prevBtn.classList.add('hidden');
    } else {
        prevBtn.classList.remove('hidden');
    }
    
    // Show/hide next vs submit button
    if (currentStep === totalSteps - 1) {
        nextBtn.classList.add('hidden');
        submitBtn.classList.remove('hidden');
    } else {
        nextBtn.classList.remove('hidden');
        submitBtn.classList.add('hidden');
    }
}

function nextStep() {
    // Validate current step
    if (!validateStep()) {
        return;
    }
    
    if (currentStep < totalSteps - 1) {
        currentStep++;
        renderStep();
        // Scroll to top of content
        document.getElementById('journeyPlannerContent').scrollTop = 0;
    }
}

function prevStep() {
    if (currentStep > 0) {
        currentStep--;
        renderStep();
        // Scroll to top of content
        document.getElementById('journeyPlannerContent').scrollTop = 0;
    }
}

function validateStep() {
    switch (currentStep) {
        case 0: // Journey Type
            if (!journeyData.journeyType) {
                alert('Selecteer alstublieft een reistype');
                return false;
            }
            break;
        case 1: // Experience & Interests
            if (!journeyData.experienceLevel) {
                alert('Selecteer alstublieft uw ervaringsniveau');
                return false;
            }
            break;
        case 4: // Personal Info
            if (!journeyData.name || !journeyData.email || !journeyData.phone) {
                alert('Vul alstublieft alle verplichte velden in');
                return false;
            }
            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(journeyData.email)) {
                alert('Voer alstublieft een geldig e-mailadres in');
                return false;
            }
            break;
    }
    return true;
}

// Submit journey plan
async function submitJourneyPlan() {
    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.innerHTML;
    
    // Show loading state
    submitBtn.innerHTML = '<i data-feather="loader" class="w-5 h-5 inline mr-2 animate-spin"></i>Verzenden...';
    submitBtn.disabled = true;
    
    try {
        // Prepare data for submission
        const formData = {
            form_type: 'plan_journey',
            data: {
                // Journey details
                journey_type: journeyData.journeyType,
                experience_level: journeyData.experienceLevel,
                interests: journeyData.interests.join(', '),
                
                // Travel details
                travelers: journeyData.travelers,
                duration: journeyData.duration,
                travel_dates: journeyData.travelDates,
                flexibility: journeyData.flexibility,
                
                // Preferences
                accommodation_style: journeyData.accommodationStyle,
                pace: journeyData.pace,
                group_size: journeyData.groupSize,
                
                // Personal info
                name: journeyData.name,
                email: journeyData.email,
                phone: journeyData.phone,
                special_requirements: journeyData.specialRequirements,
                newsletter: journeyData.newsletter
            }
        };
        
        // Send to unified form handler - use absolute path to work from any directory
        const response = await fetch('/unified-form-handler.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        // Check if response is ok
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Check if response is JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('Non-JSON response:', text);
            throw new Error('Server returned non-JSON response');
        }
        
        const result = await response.json();
        
        if (result.success) {
            // Show success message
            showJourneySuccess();
        } else {
            alert('Er is een fout opgetreden bij het indienen van uw reisplan. Probeer het opnieuw of neem rechtstreeks contact met ons op.');
        }
    } catch (error) {
        console.error('Journey plan submission error:', error);
        alert('Er is een fout opgetreden bij het indienen van uw reisplan. Probeer het opnieuw of neem contact met ons op via info@tapasyareizen.nl');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        if (typeof feather !== 'undefined') {
            feather.replace();
        }
    }
}

function showJourneySuccess() {
    const content = document.getElementById('journeyPlannerContent');
    content.innerHTML = `
        <div class="text-center py-12 fade-in-step">
            <div class="text-6xl mb-6">🎉</div>
            <h3 class="text-3xl font-bold text-gray-900 mb-4">Reisplan Verzonden!</h3>
            <p class="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                Bedankt voor het delen van uw reisvoorkeuren! Onze deskundige reisplanners werken al aan het creëren van uw perfecte spirituele avontuur.
            </p>
            
            <div class="bg-green-50 border border-green-200 rounded-2xl p-6 max-w-2xl mx-auto mb-8">
                <h4 class="font-bold text-green-900 mb-4 text-xl">📧 Controleer Uw E-mail</h4>
                <p class="text-green-800 mb-4">We hebben een bevestiging gestuurd naar <strong>${journeyData.email}</strong></p>
                <ul class="text-left space-y-2 text-sm text-green-800">
                    <li class="flex items-start">
                        <span class="mr-2">✓</span>
                        <span>Uw gepersonaliseerde reisplan arriveert binnen 24 uur</span>
                    </li>
                    <li class="flex items-start">
                        <span class="mr-2">✓</span>
                        <span>We plannen een gratis consultatie om uw reis te bespreken</span>
                    </li>
                    <li class="flex items-start">
                        <span class="mr-2">✓</span>
                        <span>U ontvangt exclusieve aanbevelingen op basis van uw voorkeuren</span>
                    </li>
                </ul>
            </div>
            
            <button onclick="closePlanModal()" class="px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl font-semibold hover:from-amber-600 hover:to-amber-700 transition-all duration-300 shadow-lg hover:shadow-xl">
                Sluiten
            </button>
        </div>
    `;
    
    // Hide navigation buttons
    document.getElementById('prevBtn').classList.add('hidden');
    document.getElementById('nextBtn').classList.add('hidden');
    document.getElementById('submitBtn').classList.add('hidden');
}

// Initialize when modal opens
window.openPlanModal = function() {
    document.getElementById('planModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    initJourneyPlanner();
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
};

window.closePlanModal = function() {
    document.getElementById('planModal').classList.add('hidden');
    document.body.style.overflow = 'auto';
    initJourneyPlanner(); // Reset for next time
};

