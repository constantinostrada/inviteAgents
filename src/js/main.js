/**
 * InviteTest - Main JavaScript Application
 * A modern vanilla JavaScript application for invitation testing
 */

'use strict';

// ===================================
// APPLICATION STATE
// ===================================

const AppState = {
    isLoading: false,
    currentSection: 'home',
    formData: {
        eventName: '',
        eventDate: '',
        guestEmail: ''
    },
    invitations: JSON.parse(localStorage.getItem('inviteTest_invitations')) || []
};

// ===================================
// UTILITY FUNCTIONS
// ===================================

const Utils = {
    /**
     * Debounce function to limit rate of function calls
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Throttle function to limit rate of function calls
     */
    throttle(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * Validate email address
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    /**
     * Validate date is in the future
     */
    isValidFutureDate(dateString) {
        const inputDate = new Date(dateString);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return inputDate >= today;
    },

    /**
     * Format date for display
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    /**
     * Generate unique ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * Save data to localStorage
     */
    saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Failed to save to localStorage:', error);
            return false;
        }
    },

    /**
     * Show notification message
     */
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.textContent = message;
        notification.setAttribute('role', 'alert');
        
        // Add notification styles if not already present
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 12px 24px;
                    border-radius: 8px;
                    color: white;
                    font-weight: 500;
                    z-index: 1000;
                    animation: slideInRight 0.3s ease-out;
                    max-width: 400px;
                }
                .notification--success { background-color: #10b981; }
                .notification--error { background-color: #ef4444; }
                .notification--warning { background-color: #f59e0b; }
                .notification--info { background-color: #3b82f6; }
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }
        
        document.body.appendChild(notification);
        
        // Remove notification after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease-out reverse';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }
};

// ===================================
// DOM UTILITIES
// ===================================

const DOM = {
    /**
     * Select element with error handling
     */
    select(selector) {
        const element = document.querySelector(selector);
        if (!element) {
            console.warn(`Element not found: ${selector}`);
        }
        return element;
    },

    /**
     * Select all elements with error handling
     */
    selectAll(selector) {
        return document.querySelectorAll(selector);
    },

    /**
     * Add event listener with error handling
     */
    on(element, event, handler, options = {}) {
        if (element && typeof handler === 'function') {
            element.addEventListener(event, handler, options);
        }
    },

    /**
     * Remove event listener
     */
    off(element, event, handler) {
        if (element) {
            element.removeEventListener(event, handler);
        }
    },

    /**
     * Add class to element
     */
    addClass(element, className) {
        if (element) {
            element.classList.add(className);
        }
    },

    /**
     * Remove class from element
     */
    removeClass(element, className) {
        if (element) {
            element.classList.remove(className);
        }
    },

    /**
     * Toggle class on element
     */
    toggleClass(element, className) {
        if (element) {
            element.classList.toggle(className);
        }
    }
};

// ===================================
// NAVIGATION FUNCTIONALITY
// ===================================

class Navigation {
    constructor() {
        this.navToggle = DOM.select('.nav-toggle');
        this.navMenu = DOM.select('.nav-menu');
        this.navLinks = DOM.selectAll('.nav-link');
        this.isMenuOpen = false;
        
        this.init();
    }

    init() {
        // Mobile menu toggle
        DOM.on(this.navToggle, 'click', () => this.toggleMobileMenu());
        
        // Navigation link clicks
        this.navLinks.forEach(link => {
            DOM.on(link, 'click', (e) => this.handleNavClick(e));
        });

        // Close mobile menu on outside click
        DOM.on(document, 'click', (e) => {
            if (this.isMenuOpen && !e.target.closest('.nav-container')) {
                this.closeMobileMenu();
            }
        });

        // Handle scroll for navigation highlighting
        DOM.on(window, 'scroll', Utils.throttle(() => this.updateActiveNav(), 100));
    }

    toggleMobileMenu() {
        this.isMenuOpen = !this.isMenuOpen;
        DOM.toggleClass(this.navMenu, 'is-open');
        this.navToggle.setAttribute('aria-expanded', this.isMenuOpen);
    }

    closeMobileMenu() {
        this.isMenuOpen = false;
        DOM.removeClass(this.navMenu, 'is-open');
        this.navToggle.setAttribute('aria-expanded', 'false');
    }

    handleNavClick(e) {
        const href = e.target.getAttribute('href');
        
        if (href.startsWith('#')) {
            e.preventDefault();
            const targetId = href.substring(1);
            this.scrollToSection(targetId);
            this.closeMobileMenu();
        }
    }

    scrollToSection(sectionId) {
        const section = DOM.select(`#${sectionId}`);
        if (section) {
            const headerHeight = DOM.select('.header').offsetHeight;
            const targetPosition = section.offsetTop - headerHeight - 20;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    }

    updateActiveNav() {
        const sections = DOM.selectAll('section[id]');
        const headerHeight = DOM.select('.header').offsetHeight;
        const scrollPosition = window.scrollY + headerHeight + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            const navLink = DOM.select(`a[href="#${sectionId}"]`);

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                // Remove active class from all nav links
                this.navLinks.forEach(link => {
                    link.removeAttribute('aria-current');
                });
                
                // Add active class to current nav link
                if (navLink) {
                    navLink.setAttribute('aria-current', 'page');
                }
                
                AppState.currentSection = sectionId;
            }
        });
    }
}

// ===================================
// FORM HANDLING
// ===================================

class FormHandler {
    constructor() {
        this.form = DOM.select('#invite-form');
        this.inputs = {
            eventName: DOM.select('#event-name'),
            eventDate: DOM.select('#event-date'),
            guestEmail: DOM.select('#guest-email')
        };
        this.errors = {
            eventName: DOM.select('#event-name-error'),
            eventDate: DOM.select('#event-date-error'),
            guestEmail: DOM.select('#guest-email-error')
        };
        
        this.init();
    }

    init() {
        if (!this.form) return;

        // Form submission
        DOM.on(this.form, 'submit', (e) => this.handleSubmit(e));

        // Real-time validation
        Object.keys(this.inputs).forEach(key => {
            const input = this.inputs[key];
            if (input) {
                DOM.on(input, 'blur', () => this.validateField(key));
                DOM.on(input, 'input', Utils.debounce(() => this.clearError(key), 300));
            }
        });

        // Set minimum date to today
        if (this.inputs.eventDate) {
            const today = new Date().toISOString().split('T')[0];
            this.inputs.eventDate.setAttribute('min', today);
        }
    }

    handleSubmit(e) {
        e.preventDefault();
        
        if (AppState.isLoading) return;

        // Validate all fields
        const isValid = this.validateAllFields();
        
        if (isValid) {
            this.submitForm();
        } else {
            Utils.showNotification('Please fix the errors in the form', 'error');
        }
    }

    validateAllFields() {
        let isValid = true;
        
        Object.keys(this.inputs).forEach(key => {
            if (!this.validateField(key)) {
                isValid = false;
            }
        });
        
        return isValid;
    }

    validateField(fieldName) {
        const input = this.inputs[fieldName];
        const errorElement = this.errors[fieldName];
        
        if (!input || !errorElement) return true;

        const value = input.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Common validation
        if (!value) {
            isValid = false;
            errorMessage = `${this.getFieldLabel(fieldName)} is required`;
        } else {
            // Field-specific validation
            switch (fieldName) {
                case 'eventName':
                    if (value.length < 3) {
                        isValid = false;
                        errorMessage = 'Event name must be at least 3 characters';
                    } else if (value.length > 100) {
                        isValid = false;
                        errorMessage = 'Event name must be less than 100 characters';
                    }
                    break;

                case 'eventDate':
                    if (!Utils.isValidFutureDate(value)) {
                        isValid = false;
                        errorMessage = 'Event date must be in the future';
                    }
                    break;

                case 'guestEmail':
                    if (!Utils.isValidEmail(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid email address';
                    }
                    break;
            }
        }

        // Update UI
        if (isValid) {
            DOM.removeClass(input, 'error');
            input.setAttribute('aria-invalid', 'false');
            errorElement.textContent = '';
        } else {
            DOM.addClass(input, 'error');
            input.setAttribute('aria-invalid', 'true');
            errorElement.textContent = errorMessage;
        }

        return isValid;
    }

    clearError(fieldName) {
        const input = this.inputs[fieldName];
        const errorElement = this.errors[fieldName];
        
        if (input && errorElement && input.value.trim()) {
            DOM.removeClass(input, 'error');
            input.setAttribute('aria-invalid', 'false');
            errorElement.textContent = '';
        }
    }

    getFieldLabel(fieldName) {
        const labels = {
            eventName: 'Event name',
            eventDate: 'Event date',
            guestEmail: 'Guest email'
        };
        return labels[fieldName] || fieldName;
    }

    async submitForm() {
        AppState.isLoading = true;
        this.showLoading(true);

        try {
            // Collect form data
            const formData = {
                id: Utils.generateId(),
                eventName: this.inputs.eventName.value.trim(),
                eventDate: this.inputs.eventDate.value,
                guestEmail: this.inputs.guestEmail.value.trim(),
                createdAt: new Date().toISOString(),
                status: 'sent'
            };

            // Simulate API call
            await this.simulateAPICall(formData);

            // Save to local storage
            AppState.invitations.push(formData);
            Utils.saveToStorage('inviteTest_invitations', AppState.invitations);

            // Show success message
            Utils.showNotification(
                `Test invitation sent to ${formData.guestEmail} for ${formData.eventName}!`,
                'success'
            );

            // Reset form
            this.resetForm();

        } catch (error) {
            console.error('Form submission error:', error);
            Utils.showNotification('Failed to send invitation. Please try again.', 'error');
        } finally {
            AppState.isLoading = false;
            this.showLoading(false);
        }
    }

    async simulateAPICall(data) {
        // Simulate network delay
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate 10% failure rate for demo purposes
                if (Math.random() < 0.1) {
                    reject(new Error('Network error'));
                } else {
                    resolve(data);
                }
            }, 1500);
        });
    }

    showLoading(show) {
        const loading = DOM.select('#loading');
        const submitButton = this.form.querySelector('button[type="submit"]');
        
        if (show) {
            DOM.addClass(loading, 'is-visible');
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = 'Sending...';
            }
        } else {
            DOM.removeClass(loading, 'is-visible');
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = 'Send Test Invitation';
            }
        }
    }

    resetForm() {
        this.form.reset();
        
        // Clear all error messages
        Object.keys(this.errors).forEach(key => {
            const errorElement = this.errors[key];
            const input = this.inputs[key];
            
            if (errorElement) errorElement.textContent = '';
            if (input) {
                DOM.removeClass(input, 'error');
                input.removeAttribute('aria-invalid');
            }
        });
    }
}

// ===================================
// BUTTON INTERACTIONS
// ===================================

class ButtonHandler {
    constructor() {
        this.getStartedBtn = DOM.select('#get-started-btn');
        this.learnMoreBtn = DOM.select('#learn-more-btn');
        
        this.init();
    }

    init() {
        DOM.on(this.getStartedBtn, 'click', () => {
            this.scrollToSection('demo');
            Utils.showNotification('Ready to create your first test invitation?', 'info');
        });

        DOM.on(this.learnMoreBtn, 'click', () => {
            this.scrollToSection('features');
        });
    }

    scrollToSection(sectionId) {
        const section = DOM.select(`#${sectionId}`);
        if (section) {
            const headerHeight = DOM.select('.header').offsetHeight;
            const targetPosition = section.offsetTop - headerHeight - 20;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    }
}

// ===================================
// PERFORMANCE MONITORING
// ===================================

class PerformanceMonitor {
    constructor() {
        this.metrics = {
            navigationStart: 0,
            domContentLoaded: 0,
            loadComplete: 0
        };
        
        this.init();
    }

    init() {
        // Monitor page load performance
        DOM.on(document, 'DOMContentLoaded', () => {
            this.metrics.domContentLoaded = performance.now();
            this.logMetric('DOM Content Loaded', this.metrics.domContentLoaded);
        });

        DOM.on(window, 'load', () => {
            this.metrics.loadComplete = performance.now();
            this.logMetric('Load Complete', this.metrics.loadComplete);
            this.reportPerformance();
        });
    }

    logMetric(name, value) {
        if (process.env.NODE_ENV === 'development') {
            console.log(`⚡ ${name}: ${value.toFixed(2)}ms`);
        }
    }

    reportPerformance() {
        if ('performance' in window) {
            const navigation = performance.getEntriesByType('navigation')[0];
            if (navigation) {
                const metrics = {
                    dns: navigation.domainLookupEnd - navigation.domainLookupStart,
                    tcp: navigation.connectEnd - navigation.connectStart,
                    request: navigation.responseStart - navigation.requestStart,
                    response: navigation.responseEnd - navigation.responseStart,
                    dom: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
                    load: navigation.loadEventEnd - navigation.loadEventStart
                };

                if (process.env.NODE_ENV === 'development') {
                    console.group('🚀 Performance Metrics');
                    Object.entries(metrics).forEach(([key, value]) => {
                        console.log(`${key}: ${value.toFixed(2)}ms`);
                    });
                    console.groupEnd();
                }
            }
        }
    }
}

// ===================================
// CV GENERATOR MODULE (inline import)
// ===================================

class CVGeneratorForm {
    constructor() {
        this.form = DOM.select('#cv-form');
        this.previewSection = DOM.select('#cv-preview');

        this.inputs = {
            fullName: DOM.select('#cv-full-name'),
            email: DOM.select('#cv-email'),
            phone: DOM.select('#cv-phone'),
            linkedin: DOM.select('#cv-linkedin'),
            github: DOM.select('#cv-github'),
            skills: DOM.select('#cv-skills')
        };

        this.errors = {
            fullName: DOM.select('#cv-full-name-error'),
            email: DOM.select('#cv-email-error'),
            phone: DOM.select('#cv-phone-error')
        };

        this.init();
    }

    init() {
        if (!this.form) return;

        DOM.on(this.form, 'submit', (e) => this._handleSubmit(e));

        ['fullName', 'email', 'phone'].forEach((key) => {
            const input = this.inputs[key];
            if (input) {
                DOM.on(input, 'blur', () => this._validateField(key));
                DOM.on(input, 'input', Utils.debounce(() => this._clearError(key), 300));
            }
        });
    }

    _validateField(fieldName) {
        const input = this.inputs[fieldName];
        const errorEl = this.errors[fieldName];
        if (!input || !errorEl) return true;

        const value = input.value.trim();
        let isValid = true;
        let message = '';

        if (!value) {
            isValid = false;
            message = `${this._label(fieldName)} is required`;
        } else {
            switch (fieldName) {
                case 'fullName':
                    if (value.length < 2) { isValid = false; message = 'Full name must be at least 2 characters'; }
                    break;
                case 'email':
                    if (!Utils.isValidEmail(value)) { isValid = false; message = 'Please enter a valid email address'; }
                    break;
                case 'phone':
                    if (!/^[\d\s+\-()]{7,20}$/.test(value)) { isValid = false; message = 'Please enter a valid phone number'; }
                    break;
            }
        }

        this._setFieldState(input, errorEl, isValid, message);
        return isValid;
    }

    _validateAllFields() {
        return ['fullName', 'email', 'phone'].reduce((acc, key) => this._validateField(key) && acc, true);
    }

    _clearError(fieldName) {
        const input = this.inputs[fieldName];
        const errorEl = this.errors[fieldName];
        if (input && errorEl && input.value.trim()) {
            this._setFieldState(input, errorEl, true, '');
        }
    }

    _setFieldState(input, errorEl, isValid, message) {
        if (isValid) {
            DOM.removeClass(input, 'error');
            input.setAttribute('aria-invalid', 'false');
            errorEl.textContent = '';
        } else {
            DOM.addClass(input, 'error');
            input.setAttribute('aria-invalid', 'true');
            errorEl.textContent = message;
        }
    }

    _handleSubmit(e) {
        e.preventDefault();
        if (!this._validateAllFields()) return;
        this._renderPreview(this._collectData());
    }

    _collectData() {
        return {
            fullName: this.inputs.fullName.value.trim(),
            email: this.inputs.email.value.trim(),
            phone: this.inputs.phone.value.trim(),
            linkedin: this.inputs.linkedin.value.trim(),
            github: this.inputs.github.value.trim(),
            skills: this.inputs.skills.value.split(',').map((s) => s.trim()).filter(Boolean)
        };
    }

    _renderPreview({ fullName, email, phone, linkedin, github, skills }) {
        const skillsHTML = skills.length
            ? skills.map((s) => `<span class="cv-skill-tag">${this._escape(s)}</span>`).join('')
            : '<span class="cv-preview-empty">No skills provided</span>';

        const linkedinHTML = linkedin
            ? `<a href="${this._escape(linkedin)}" target="_blank" rel="noopener noreferrer" class="cv-contact-link">${this._escape(linkedin)}</a>`
            : '<span class="cv-preview-empty">—</span>';

        const githubHTML = github
            ? `<a href="${this._escape(github)}" target="_blank" rel="noopener noreferrer" class="cv-contact-link">${this._escape(github)}</a>`
            : '<span class="cv-preview-empty">—</span>';

        this.previewSection.innerHTML = `
            <article class="cv-card" aria-label="CV Preview for ${this._escape(fullName)}">
                <header class="cv-card__header">
                    <div class="cv-card__avatar" aria-hidden="true">${this._getInitials(fullName)}</div>
                    <div>
                        <h2 class="cv-card__name">${this._escape(fullName)}</h2>
                        <p class="cv-card__tagline">Professional Profile</p>
                    </div>
                </header>
                <section class="cv-card__section" aria-label="Contact Information">
                    <h3 class="cv-card__section-title"><span aria-hidden="true">📬</span> Contact</h3>
                    <ul class="cv-contact-list">
                        <li class="cv-contact-item">
                            <span class="cv-contact-icon" aria-hidden="true">✉️</span>
                            <span class="cv-contact-label">Email</span>
                            <a href="mailto:${this._escape(email)}" class="cv-contact-link">${this._escape(email)}</a>
                        </li>
                        <li class="cv-contact-item">
                            <span class="cv-contact-icon" aria-hidden="true">📞</span>
                            <span class="cv-contact-label">Phone</span>
                            <a href="tel:${this._escape(phone)}" class="cv-contact-link">${this._escape(phone)}</a>
                        </li>
                        <li class="cv-contact-item">
                            <span class="cv-contact-icon" aria-hidden="true">🔗</span>
                            <span class="cv-contact-label">LinkedIn</span>
                            ${linkedinHTML}
                        </li>
                        <li class="cv-contact-item">
                            <span class="cv-contact-icon" aria-hidden="true">💻</span>
                            <span class="cv-contact-label">GitHub</span>
                            ${githubHTML}
                        </li>
                    </ul>
                </section>
                <section class="cv-card__section" aria-label="Skills">
                    <h3 class="cv-card__section-title"><span aria-hidden="true">🛠️</span> Skills</h3>
                    <div class="cv-skills-list">${skillsHTML}</div>
                </section>
            </article>
        `;

        DOM.addClass(this.previewSection, 'is-visible');
        if (typeof this.previewSection.scrollIntoView === 'function') {
            this.previewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        this.previewSection.setAttribute('tabindex', '-1');
        if (typeof this.previewSection.focus === 'function') {
            this.previewSection.focus({ preventScroll: true });
        }
    }

    _getInitials(name) {
        return name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join('');
    }

    _escape(str) {
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
        return String(str).replace(/[&<>"']/g, (m) => map[m]);
    }

    _label(fieldName) {
        const labels = { fullName: 'Full name', email: 'Email', phone: 'Phone' };
        return labels[fieldName] || fieldName;
    }
}

// ===================================
// APPLICATION INITIALIZATION
// ===================================

class InviteTestApp {
    constructor() {
        this.navigation = null;
        this.formHandler = null;
        this.buttonHandler = null;
        this.cvGeneratorForm = null;
        this.performanceMonitor = null;
    }

    async init() {
        try {
            // Wait for DOM to be fully loaded
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    DOM.on(document, 'DOMContentLoaded', resolve);
                });
            }

            // Initialize components
            this.navigation = new Navigation();
            this.formHandler = new FormHandler();
            this.buttonHandler = new ButtonHandler();
            this.cvGeneratorForm = new CVGeneratorForm();
            this.performanceMonitor = new PerformanceMonitor();

            // Add scroll animations
            this.initScrollAnimations();

            // Initialize accessibility features
            this.initAccessibility();

            console.log('🎉 InviteTest application initialized successfully');

        } catch (error) {
            console.error('❌ Failed to initialize InviteTest application:', error);
            Utils.showNotification('Application failed to load. Please refresh the page.', 'error');
        }
    }

    initScrollAnimations() {
        // Intersection Observer for scroll animations
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        DOM.addClass(entry.target, 'animate-fade-in-up');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 }
        );

        // Observe feature cards and form
        const animatedElements = DOM.selectAll('.feature-card, .demo-form');
        animatedElements.forEach(el => observer.observe(el));
    }

    initAccessibility() {
        // Announce page changes to screen readers
        const announcer = document.createElement('div');
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        announcer.className = 'sr-only';
        announcer.id = 'announcer';
        document.body.appendChild(announcer);

        // Skip to content link
        const skipLink = document.createElement('a');
        skipLink.href = '#main';
        skipLink.textContent = 'Skip to main content';
        skipLink.className = 'sr-only';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 6px;
            background: #000;
            color: #fff;
            padding: 8px;
            text-decoration: none;
            border-radius: 4px;
        `;
        
        DOM.on(skipLink, 'focus', () => {
            skipLink.style.top = '6px';
        });
        
        DOM.on(skipLink, 'blur', () => {
            skipLink.style.top = '-40px';
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);
    }
}

// ===================================
// START APPLICATION
// ===================================

// Initialize application when script loads
const app = new InviteTestApp();
app.init().catch(error => {
    console.error('Critical error during app initialization:', error);
});

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        InviteTestApp,
        Navigation,
        FormHandler,
        ButtonHandler,
        CVGeneratorForm,
        Utils,
        DOM
    };
}