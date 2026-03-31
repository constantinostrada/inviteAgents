'use strict';

// ===================================
// CV GENERATOR MODULE
// ===================================

class CVGeneratorForm {
    constructor() {
        this.form = document.querySelector('#cv-form');
        this.previewSection = document.querySelector('#cv-preview');

        this.inputs = {
            fullName: document.querySelector('#cv-full-name'),
            email: document.querySelector('#cv-email'),
            phone: document.querySelector('#cv-phone'),
            linkedin: document.querySelector('#cv-linkedin'),
            github: document.querySelector('#cv-github'),
            skills: document.querySelector('#cv-skills')
        };

        this.errors = {
            fullName: document.querySelector('#cv-full-name-error'),
            email: document.querySelector('#cv-email-error'),
            phone: document.querySelector('#cv-phone-error')
        };

        this.init();
    }

    init() {
        if (!this.form) return;

        this.form.addEventListener('submit', (e) => this._handleSubmit(e));

        // Real-time validation on blur for required fields
        ['fullName', 'email', 'phone'].forEach((key) => {
            const input = this.inputs[key];
            if (input) {
                input.addEventListener('blur', () => this._validateField(key));
                input.addEventListener('input', this._debounce(() => this._clearError(key), 300));
            }
        });
    }

    // ---- Validation -------------------------------------------------------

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
                    if (value.length < 2) {
                        isValid = false;
                        message = 'Full name must be at least 2 characters';
                    }
                    break;
                case 'email':
                    if (!this._isValidEmail(value)) {
                        isValid = false;
                        message = 'Please enter a valid email address';
                    }
                    break;
                case 'phone':
                    if (!this._isValidPhone(value)) {
                        isValid = false;
                        message = 'Please enter a valid phone number';
                    }
                    break;
            }
        }

        this._setFieldState(input, errorEl, isValid, message);
        return isValid;
    }

    _validateAllFields() {
        return ['fullName', 'email', 'phone'].reduce((acc, key) => {
            return this._validateField(key) && acc;
        }, true);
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
            input.classList.remove('error');
            input.setAttribute('aria-invalid', 'false');
            errorEl.textContent = '';
        } else {
            input.classList.add('error');
            input.setAttribute('aria-invalid', 'true');
            errorEl.textContent = message;
        }
    }

    // ---- Submit -----------------------------------------------------------

    _handleSubmit(e) {
        e.preventDefault();

        if (!this._validateAllFields()) return;

        const data = this._collectData();
        this._renderPreview(data);
    }

    _collectData() {
        return {
            fullName: this.inputs.fullName.value.trim(),
            email: this.inputs.email.value.trim(),
            phone: this.inputs.phone.value.trim(),
            linkedin: this.inputs.linkedin.value.trim(),
            github: this.inputs.github.value.trim(),
            skills: this.inputs.skills.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
        };
    }

    // ---- Preview ----------------------------------------------------------

    _renderPreview(data) {
        const { fullName, email, phone, linkedin, github, skills } = data;

        const skillsHTML =
            skills.length > 0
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
                    <div class="cv-card__avatar" aria-hidden="true">
                        ${this._getInitials(fullName)}
                    </div>
                    <div>
                        <h2 class="cv-card__name">${this._escape(fullName)}</h2>
                        <p class="cv-card__tagline">Professional Profile</p>
                    </div>
                </header>

                <section class="cv-card__section" aria-label="Contact Information">
                    <h3 class="cv-card__section-title">
                        <span aria-hidden="true">📬</span> Contact
                    </h3>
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
                    <h3 class="cv-card__section-title">
                        <span aria-hidden="true">🛠️</span> Skills
                    </h3>
                    <div class="cv-skills-list">
                        ${skillsHTML}
                    </div>
                </section>
            </article>
        `;

        this.previewSection.classList.add('is-visible');
        this.previewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        this.previewSection.setAttribute('tabindex', '-1');
        this.previewSection.focus({ preventScroll: true });
    }

    // ---- Helpers ----------------------------------------------------------

    _getInitials(name) {
        return name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((n) => n[0].toUpperCase())
            .join('');
    }

    _escape(str) {
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
        return String(str).replace(/[&<>"']/g, (m) => map[m]);
    }

    _isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    _isValidPhone(phone) {
        // Accepts digits, spaces, +, -, (, ) — at least 7 digits
        return /^[\d\s\+\-\(\)]{7,20}$/.test(phone);
    }

    _label(fieldName) {
        const labels = { fullName: 'Full name', email: 'Email', phone: 'Phone' };
        return labels[fieldName] || fieldName;
    }

    _debounce(func, wait) {
        let timeout;
        return function (...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }
}

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CVGeneratorForm };
}
