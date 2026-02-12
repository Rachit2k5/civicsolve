class CivicReporter {
    constructor() {
        this.reports = JSON.parse(localStorage.getItem('civicReports')) || [];
        this.currentUserId = 'user1'; // Simulate user
        this.recognition = null;
        this.init();
    }

    init() {
        this.updateStats();
        this.renderUserReports();
        this.renderAllReports();
        this.initChatbot();
        // Simulate live updates every 10s
        setInterval(() => this.simulateLiveUpdates(), 10000);
    }

    initChatbot() {
        const input = document.getElementById('chat-input');
        const sendBtn = document.getElementById('send-btn');
        const speechBtn = document.getElementById('speech-btn');
        const messages = document.getElementById('chatbot-messages');

        // Speech Recognition
        if ('webkitSpeechRecognition' in window) {
            this.recognition = new webkitSpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-IN';
            speechBtn.disabled = false;

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                input.value = transcript;
                this.processMessage(transcript);
            };

            this.recognition.onstart = () => speechBtn.classList.add('listening');
            this.recognition.onend = () => speechBtn.classList.remove('listening');

            speechBtn.onclick = () => {
                if (this.recognition) this.recognition.start();
            };
        } else {
            speechBtn.style.display = 'none';
        }

        sendBtn.onclick = () => this.processMessage(input.value);
        input.onkeypress = (e) => { if (e.key === 'Enter') this.processMessage(input.value); };

        // Welcome message
        this.addBotMessage('Hi! Describe your civic issue (e.g., "pothole near school") and I\'ll create a report with live tracking.');
    }

    processMessage(text) {
        if (!text.trim()) return;
        const input = document.getElementById('chat-input');
        this.addUserMessage(text);
        input.value = '';

        // Analyze and assign category (simple keyword matching)
        const category = this.analyzeCategory(text);
        const report = {
            id: Date.now(),
            description: text,
            category,
            status: 'submitted',
            userId: this.currentUserId,
            timestamp: new Date().toLocaleString(),
            trackId: 'TRK' + Math.random().toString(36).substr(2, 6).toUpperCase()
        };
        this.reports.unshift(report);
        this.saveReports();
        this.updateStats();
        this.renderUserReports();
        this.renderAllReports();

        this.addBotMessage(`✅ Report created! Category: ${category}. Track ID: ${report.trackId} (Status: ${report.status}). Check "My Reports" for live updates.`);
    }

    analyzeCategory(text) {
        const lower = text.toLowerCase();
        if (lower.includes('road') || lower.includes('pothole') || lower.includes('traffic')) return 'Roads';
        if (lower.includes('water') || lower.includes('leak') || lower.includes('sewer')) return 'Water Supply';
        if (lower.includes('light') || lower.includes('streetlight') || lower.includes('electric')) return 'Electricity';
        if (lower.includes('garbage') || lower.includes('waste') || lower.includes('trash')) return 'Waste Management';
        if (lower.includes('park') || lower.includes('playground')) return 'Parks';
        return 'Others';
    }

    addUserMessage(text) {
        const messages = document.getElementById('chatbot-messages');
        const div = document.createElement('div');
        div.className = 'message user-message';
        div.textContent = text;
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    addBotMessage(text) {
        const messages = document.getElementById('chatbot-messages');
        const div = document.createElement('div');
        div.className = 'message bot-message';
        div.innerHTML = text.replace(/\n/g, '<br>');
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    updateStats() {
        const userReports = this.reports.filter(r => r.userId === this.currentUserId);
        const total = this.reports.length;
        const resolved = this.reports.filter(r => r.status === 'resolved').length;
        const pending = this.reports.filter(r => r.status === 'submitted').length;
        const progress = this.reports.filter(r => r.status === 'in-progress').length;

        document.getElementById('total-issues').textContent = total;
        document.getElementById('resolved').textContent = resolved;
        document.getElementById('pending').textContent = pending;
        document.getElementById('in-progress').textContent = progress;

        // Admin stats
        document.getElementById('admin-total').textContent = total;
        document.getElementById('admin-submitted').textContent = pending;
        document.getElementById('admin-progress').textContent = progress;
        document.getElementById('admin-resolved').textContent = resolved;
    }

    renderUserReports() {
        const container = document.getElementById('user-reports-list');
        const userReports = this.reports.filter(r => r.userId === this.currentUserId);
        container.innerHTML = userReports.map(r => `
            <div class="report-item">
                <div>
                    <strong>${r.description}</strong><br>
                    <small>Track: ${r.trackId} | Category: ${r.category} | ${r.timestamp}</small>
                </div>
                <span class="status ${r.status}">${r.status.toUpperCase()}</span>
            </div>
        `).join('');
    }

    renderAllReports() {
        const container = document.getElementById('all-reports-list');
        const reportsHtml = this.reports.map(r => `
            <div class="report-item">
                <div>
                    <strong>${r.description}</strong><br>
                    <small>User: ${r.userId} | Track: ${r.trackId} | ${r.category} | ${r.timestamp}</small>
                </div>
                <div>
                    <span class="status ${r.status}">${r.status.toUpperCase()}</span>
                    <div class="admin-actions">
                        <button class="btn-progress" onclick="app.updateStatus(${r.id}, 'in-progress')">In Progress</button>
                        <button class="btn-resolve" onclick="app.updateStatus(${r.id}, 'resolved')">Resolve</button>
                    </div>
                </div>
            </div>
        `).join('');
        container.innerHTML = reportsHtml || '<p>No reports yet.</p>';
    }

    updateStatus(id, status) {
        const report = this.reports.find(r => r.id === id);
        if (report) {
            report.status = status;
            this.saveReports();
            this.updateStats();
            this.renderUserReports();
            this.renderAllReports();
        }
    }

    saveReports() {
        localStorage.setItem('civicReports', JSON.stringify(this.reports));
    }

    simulateLiveUpdates() {
        // Randomly update some reports for demo (in real app, use WebSockets/server)
        const progressReports = this.reports.filter(r => r.status === 'submitted' && Math.random() > 0.7);
        progressReports.forEach(r => {
            if (r.status === 'submitted') r.status = 'in-progress';
            else if (r.status === 'in-progress' && Math.random() > 0.5) r.status = 'resolved';
        });
        if (progressReports.length) {
            this.saveReports();
            this.updateStats();
            this.renderUserReports();
            this.renderAllReports();
        }
    }
}

const app = new CivicReporter();
