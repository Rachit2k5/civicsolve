// Civic Reporting System JavaScript with Integrated AI Voice Chatbot
class CivicReportApp {
    constructor() {
        this.currentView = 'dashboard';
        this.issues = [];
        this.categories = [];
        this.departments = [];
        this.dashboardStats = {};
        
        // --- Chatbot & Voice State ---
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

    // Initialize Web Speech API
    initVoiceRecognition() {
        window.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (window.SpeechRecognition) {
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            // Supports any language based on browser/system settings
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
                this.isListening = false;
                this.updateChatbotUI();
                this.showToast('Voice recognition failed. Try again.', 'error');
            };
        }
    }

    toggleVoiceAssistant() {
        if (!this.recognition) {
            this.showToast('Voice recognition not supported in this browser.', 'error');
            return;
        }

        if (this.isListening) {
            this.recognition.stop();
        } else {
            // Switch to report view so user sees the form being filled
            this.navigateToView('report'); 
            try {
                this.recognition.start();
                this.isListening = true;
                this.showToast('Listening... Speak now in any language.', 'info');
            } catch (e) {
                console.error("Recognition start error:", e);
            }
        }
        this.updateChatbotUI();
    }

    updateChatbotUI() {
        const botBtn = document.getElementById('chatbot-voice-btn');
        if (botBtn) {
            // This class triggers the red pulse in your style.css
            if (this.isListening) {
                botBtn.classList.add('is-listening');
            } else {
                botBtn.classList.remove('is-listening');
            }
        }
    }

    processVoiceReport(text) {
        this.showToast('AI Analyzing your report...', 'info');
        
        // AI Logic: Analyze text for Category and Priority
        const analysis = this.analyzeTextAI(text);
        
        // Automatically fill the form fields
        const titleInput = document.getElementById('issue-title');
        const descInput = document.getElementById('issue-description');
        const priorityInput = document.getElementById('issue-priority');
        const categoryInput = document.getElementById('issue-category');

        if (titleInput) titleInput.value = text.split(' ').slice(0, 6).join(' ') + '...';
        if (descInput) descInput.value = `[Voice Report]: ${text}`;
        if (priorityInput) priorityInput.value = analysis.priority;
        if (categoryInput) categoryInput.value = analysis.category;

        // Visual feedback
        this.showToast('Form pre-filled by Voice AI!', 'success');
    }

    analyzeTextAI(text) {
        const input = text.toLowerCase();
        let result = { priority: 'medium', category: 'other' };

        // Priority Logic (Keywords)
        if (input.match(/(danger|emergency|urgent|accident|hazard|death|hurt|blocking|fire)/)) {
            result.priority = 'high';
        } else if (input.match(/(low|minor|aesthetic|slow|dirty)/)) {
            result.priority = 'low';
        }

        // Category Logic (Keywords)
        if (input.match(/(light|dark|bulb|lamp|electricity)/)) result.category = 'lighting';
        else if (input.match(/(road|hole|pothole|street|pavement|crack)/)) result.category = 'roads';
        else if (input.match(/(trash|garbage|waste|smell|bin|litter)/)) result.category = 'waste';
        else if (input.match(/(water|leak|pipe|flood|sewer|drain)/)) result.category = 'water';
        else if (input.match(/(park|tree|grass|bench|playground)/)) result.category = 'parks';

        return result;
    }

    // --- Core Application Logic (Synchronized with original) ---

    loadSampleData() {
        const sampleData = {
            "sampleIssues": [
                {
                    "id": "ISS-2025-001",
                    "title": "Large pothole on Main Street",
                    "category": "roads",
                    "description": "Deep pothole causing vehicle damage.",
                    "location": { "address": "123 Main St", "coordinates": {"lat": 40.7, "lng": -74.0} },
                    "status": "in_progress",
                    "priority": "high",
                    "submittedBy": "Sarah J.",
                    "submittedAt": new Date().toISOString(),
                    "updates": []
                }
            ],
            "categories": [
                {"id": "roads", "name": "Roads & Streets", "icon": "🛣️"},
                {"id": "lighting", "name": "Street Lighting", "icon": "💡"},
                {"id": "waste", "name": "Waste Management", "icon": "🗑️"},
                {"id": "water", "name": "Water & Sewer", "icon": "💧"},
                {"id": "parks", "name": "Parks & Recreation", "icon": "🌳"},
                {"id": "other", "name": "Other", "icon": "📝"}
            ]
        };

        this.issues = this.getFromStorage('civicIssues') || sampleData.sampleIssues;
        this.categories = sampleData.categories;
        this.saveToStorage('civicIssues', this.issues);
    }

    setupEventListeners() {
        document.addEventListener('click', (e) => {
            // Voice Chatbot Toggle
            if (e.target.closest('#chatbot-voice-btn')) {
                this.toggleVoiceAssistant();
                return;
            }

            // Navigation
            if (e.target.hasAttribute('data-view')) {
                const view = e.target.getAttribute('data-view');
                this.navigateToView(view);
                return;
            }

            // Theme Toggle
            if (e.target.classList.contains('theme-toggle')) {
                this.toggleTheme();
                return;
            }
        });

        // Form Submission
        const reportForm = document.getElementById('issue-report-form');
        if (reportForm) {
            reportForm.addEventListener('submit', this.handleReportSubmit.bind(this));
        }
    }

    navigateToView(viewName) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        const target = document.getElementById(`${viewName}-view`);
        if (target) {
            target.classList.add('active');
            this.currentView = viewName;
            this.renderCurrentView();
        }
    }

    renderCurrentView() {
        if (this.currentView === 'dashboard') this.renderDashboard();
    }

    renderDashboard() {
        const feed = document.getElementById('recent-issues-feed');
        if (feed) {
            feed.innerHTML = this.issues.slice(0, 3).map(i => `
                <div class="issue-card">
                    <h4 class="issue-title">${i.title}</h4>
                    <span class="status-badge status-badge--${i.status}">${i.status}</span>
                </div>
            `).join('');
        }
    }

    handleReportSubmit(e) {
        e.preventDefault();
        const newIssue = {
            id: `ISS-${Date.now()}`,
            title: document.getElementById('issue-title').value,
            category: document.getElementById('issue-category').value,
            description: document.getElementById('issue-description').value,
            status: 'submitted',
            priority: document.getElementById('issue-priority').value,
            submittedAt: new Date().toISOString()
        };

        this.issues.unshift(newIssue);
        this.saveToStorage('civicIssues', this.issues);
        this.showToast('Issue Submitted Successfully!', 'success');
        e.target.reset();
        this.navigateToView('dashboard');
    }

    populateCategories() {
        const select = document.getElementById('issue-category');
        if (select) {
            select.innerHTML = '<option value="">Select Category...</option>' +
                this.categories.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');
        }
    }

    // --- Utility Methods ---
    showToast(msg, type) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = `toast toast--${type} show`;
        toast.innerText = msg;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    saveToStorage(key, data) { localStorage.setItem(key, JSON.stringify(data)); }
    getFromStorage(key) { return JSON.parse(localStorage.getItem(key)); }
    setupTheme() { /* Existing theme logic */ }
    toggleTheme() { /* Existing theme logic */ }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    window.app = new CivicReportApp();
});