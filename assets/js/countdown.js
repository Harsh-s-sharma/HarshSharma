// Dynamic Countdown Timer for QA Audit Scarcity
class AuditCountdown {
    constructor() {
        this.auditLimit = 3;
        this.storageKey = 'qa_audit_countdown';
        this.resetDate = this.getResetDate();
        this.init();
    }

    getResetDate() {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        return new Date(currentYear, currentMonth + 1, 1); // Reset on 1st of next month
    }

    init() {
        this.checkReset();
        this.updateDisplay();
        this.startCountdown();
    }

    checkReset() {
        const savedData = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
        if (savedData.resetDate !== this.resetDate.toISOString()) {
            localStorage.setItem(this.storageKey, JSON.stringify({
                count: this.auditLimit,
                resetDate: this.resetDate.toISOString()
            }));
        }
    }

    getRemainingAudits() {
        const savedData = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
        return savedData.count || this.auditLimit;
    }

    decrementAudit() {
        const savedData = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
        if (savedData.count > 0) {
            savedData.count--;
            localStorage.setItem(this.storageKey, JSON.stringify(savedData));
        }
        return savedData.count;
    }

    updateDisplay() {
        const remaining = this.getRemainingAudits();
        const countdownElement = document.getElementById('audit-countdown');
        if (countdownElement) {
            if (remaining > 0) {
                countdownElement.innerHTML = `
                    <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-full inline-flex items-center space-x-2 animate-pulse">
                        <i class="fas fa-fire text-red-500"></i>
                        <span class="font-bold">🔥 Only ${remaining} FREE audits left this month!</span>
                        <span id="countdown-timer" class="text-sm"></span>
                    </div>
                `;
            } else {
                countdownElement.innerHTML = `
                    <div class="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-2 rounded-full inline-flex items-center space-x-2">
                        <i class="fas fa-clock text-yellow-500"></i>
                        <span>Join the waiting list for next month's audits</span>
                    </div>
                `;
            }
        }
    }

    startCountdown() {
        const timerElement = document.getElementById('countdown-timer');
        if (!timerElement) return;

        const updateTimer = () => {
            const now = new Date().getTime();
            const distance = this.resetDate.getTime() - now;

            if (distance < 0) {
                this.checkReset();
                this.updateDisplay();
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

            timerElement.textContent = `Resets in ${days}d ${hours}h ${minutes}m`;
        };

        updateTimer();
        setInterval(updateTimer, 60000); // Update every minute
    }

    // Call this when form is submitted
    onFormSubmit() {
        const remaining = this.decrementAudit();
        this.updateDisplay();
        return remaining >= 0;
    }
}

// Initialize countdown when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.auditCountdown = new AuditCountdown();
});