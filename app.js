// Civic Reporting System JavaScript with Voice AI Chatbot
class CivicReportApp {
    constructor() {
        this.currentView = 'dashboard';
        this.issues = [];
        this.categories = [];
        this.departments = [];
        this.dashboardStats = {};
        
        // Chatbot State
        this.isListening = false;
        this.recognition = null;
        
        this.init();
    }

    init() {
        this.loadSampleData();
        this.setupEventListeners();
        this.setupTheme();
        this.renderCurrentView();
        this.populateCategories();
        this.initVoiceRecognition(); // Initialize Speech Engine
        this.showToast('Welcome to CivicReport!', 'info');
    }

    // --- NEW: Voice & AI Chatbot Logic ---

    initVoiceRecognition() {
        window.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (window.SpeechRecognition) {
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            // Multilingual support: language is auto-detected or defaults to browser lang
            this.recognition.lang = navigator.language || 'en-US'; 

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.processVoiceReport(transcript);
            };

            this.recognition.onend = () => {
                this.isListening = false;
                this.updateChatbotUI();
            };

            this.recognition.onerror = (err) => {
                console.error('Speech Error:', err);
                this.showToast('Voice recognition failed. Try again.', 'error');
            };
        }
    }

    toggleVoiceAssistant() {
        if (!this.recognition) {
            this.showToast('Speech recognition not supported in this browser.', 'error');
            return;
        }

        if (this.isListening) {
            this.recognition.stop();
        } else {
            this.navigateToView('report'); // Switch to report view to show results
            this.recognition.start();
            this.isListening = true;
            this.showToast('Listening... Speak your issue in any language.', 'info');
        }
        this.updateChatbotUI();
    }

    updateChatbotUI() {
        const botBtn = document.getElementById('chatbot-voice-btn');
        if (botBtn) {
            botBtn.classList.toggle('is-listening', this.isListening);
            botBtn.innerHTML = this.isListening ? '🛑 Stop' : '🎙️ Voice Report';
        }
    }

    async processVoiceReport(text) {
        this.showToast('Analyzing your report...', 'info');
        
        // Simulate AI Analysis of Text (Priority & Category detection)
        const analysis = this.analyzeTextAI(text);
        
        // Populate the form fields automatically
        document.getElementById('issue-title').value = text.split(' ').slice(0, 5).join(' ') + '...';
        document.getElementById('issue-description').value = `[Voice Report]: ${text}`;
        document.getElementById('issue-priority').value = analysis.priority;
        document.getElementById('issue-category').value = analysis.category;

        // Check if a photo is already uploaded to analyze "Severity"
        const photoPreview = document.getElementById('photo-preview');
        if (photoPreview && photoPreview.children.length > 0) {
            this.showToast('Analyzing photo for severity...', 'info');
            // Mock logic: If photo exists + high-risk keywords, lock priority to high
            if (text.toLowerCase().includes('danger') || text.toLowerCase().includes('broken')) {
                document.getElementById('issue-priority').value = 'high';
            }
        }

        this.showToast('Form pre-filled by Voice AI!', 'success');
    }

    analyzeTextAI(text) {
        const input = text.toLowerCase();
        let result = { priority: 'medium', category: 'other' };

        // Keywords for Priority
        if (input.match(/(danger|emergency|urgent|accident|hazard|death|hurt|blocking)/)) {
            result.priority = 'high';
        } else if (input.match(/(low|minor|aesthetic|dirty)/)) {
            result.priority = 'low';
        }

        // Keywords for Category Mapping
        if (input.match(/(light|dark|bulb|lamp)/)) result.category = 'lighting';
        else if (input.match(/(road|hole|pothole|street|pavement)/)) result.category = 'roads';
        else if (input.match(/(trash|garbage|waste|smell|bin)/)) result.category = 'waste';
        else if (input.match(/(water|leak|pipe|flood|sewer)/)) result.category = 'water';
        else if (input.match(/(park|tree|grass|bench)/)) result.category = 'parks';

        return result;
    }

    // --- END: Chatbot Logic ---

    setupEventListeners() {
        document.addEventListener('click', (e) => {
            // New: Handle Chatbot Button
            if (e.target.id === 'chatbot-voice-btn') {
                this.toggleVoiceAssistant();
                return;
            }

            if (e.target.hasAttribute('data-view')) {
                e.preventDefault();
                const view = e.target.getAttribute('data-view');
                this.navigateToView(view);
                return;
            }

            if (e.target.classList.contains('modal-close') || e.target.classList.contains('modal')) {
                this.closeModal();
                return;
            }

            if (e.target.classList.contains('theme-toggle')) {
                this.toggleTheme();
                return;
            }

            if (e.target.id === 'get-location') {
                this.getGPSLocation();
                return;
            }

            if (e.target.closest('#photo-upload')) {
                const photoInput = document.getElementById('photo-input');
                if (photoInput) photoInput.click();
                return;
            }
        });

        // (Rest of your existing listeners remain unchanged...)
        const mobileToggle = document.querySelector('.mobile-menu-toggle');
        if (mobileToggle) mobileToggle.addEventListener('click', this.toggleMobileMenu);

        const reportForm = document.getElementById('issue-report-form');
        if (reportForm) reportForm.addEventListener('submit', this.handleReportSubmit.bind(this));

        const photoInput = document.getElementById('photo-input');
        if (photoInput) photoInput.addEventListener('change', this.handlePhotoUpload.bind(this));

        const searchInput = document.getElementById('issue-search');
        if (searchInput) searchInput.addEventListener('input', this.handleSearch.bind(this));

        const statusFilter = document.getElementById('status-filter');
        if (statusFilter) statusFilter.addEventListener('change', this.handleFilter.bind(this));
        
        // (Keyboard shortcuts and admin filters omitted for brevity, but keep them in your file)
    }

    // ... (Keep all other original methods: loadSampleData, navigateToView, renderDashboard, etc.)
}