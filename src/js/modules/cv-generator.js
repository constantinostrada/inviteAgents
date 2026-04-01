'use strict';

// ===================================
// CV GENERATOR MODULE
// ===================================

const CVUtils = {
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  isValidPhone(phone) {
    const phoneRegex = /^[+]?[\d\s\-().]{6,20}$/;
    return phoneRegex.test(phone.trim());
  },

  isValidUrl(url) {
    if (!url.trim()) return true; // optional fields
    try {
      const parsed = new URL(url.trim());
      return ['http:', 'https:'].includes(parsed.protocol);
    } catch {
      return false;
    }
  },

  parseSkills(raw) {
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  },

  sanitize(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  },
};

// ===================================
// FORM VALIDATOR
// ===================================

class CVFormValidator {
  constructor(fields, errors) {
    this.fields = fields;
    this.errors = errors;
  }

  validateAll() {
    return Object.keys(this.fields).reduce((valid, key) => {
      return this.validateField(key) && valid;
    }, true);
  }

  validateField(name) {
    const input = this.fields[name];
    const errorEl = this.errors[name];
    if (!input || !errorEl) return true;

    const value = input.value.trim();
    let message = '';

    switch (name) {
      case 'fullName':
        if (!value) message = 'Full name is required.';
        else if (value.length < 2) message = 'Name must be at least 2 characters.';
        else if (value.length > 80) message = 'Name must be under 80 characters.';
        break;

      case 'email':
        if (!value) message = 'Email is required.';
        else if (!CVUtils.isValidEmail(value)) message = 'Enter a valid email address.';
        break;

      case 'phone':
        if (value && !CVUtils.isValidPhone(value))
          message = 'Enter a valid phone number.';
        break;

      case 'linkedin':
        if (value && !CVUtils.isValidUrl(value))
          message = 'Enter a valid URL (e.g. https://linkedin.com/in/you).';
        break;

      case 'github':
        if (value && !CVUtils.isValidUrl(value))
          message = 'Enter a valid URL (e.g. https://github.com/you).';
        break;

      case 'skills':
        // optional — no hard validation
        break;
    }

    const isValid = message === '';
    this._setFieldState(input, errorEl, isValid, message);
    return isValid;
  }

  _setFieldState(input, errorEl, isValid, message) {
    errorEl.textContent = message;
    if (isValid) {
      input.classList.remove('cv-input--error');
      input.setAttribute('aria-invalid', 'false');
    } else {
      input.classList.add('cv-input--error');
      input.setAttribute('aria-invalid', 'true');
    }
  }

  clearField(name) {
    const input = this.fields[name];
    const errorEl = this.errors[name];
    if (!input || !errorEl) return;
    if (input.value.trim()) {
      this._setFieldState(input, errorEl, true, '');
    }
  }
}

// ===================================
// CV PREVIEW RENDERER
// ===================================

class CVPreviewRenderer {
  constructor(container) {
    this.container = container;
  }

  render(data) {
    const { fullName, email, phone, linkedin, github, skills } = data;
    const skillList = CVUtils.parseSkills(skills);
    const initials = this._getInitials(fullName);

    this.container.innerHTML = `
      <article class="cv-preview" aria-label="CV Preview for ${CVUtils.sanitize(fullName)}">
        <header class="cv-preview__header">
          <div class="cv-preview__avatar" aria-hidden="true">${CVUtils.sanitize(initials)}</div>
          <div class="cv-preview__identity">
            <h2 class="cv-preview__name">${CVUtils.sanitize(fullName)}</h2>
            <div class="cv-preview__contacts">
              ${
                email
                  ? `<a class="cv-preview__contact-item" href="mailto:${CVUtils.sanitize(email)}" aria-label="Email">
                      <span class="cv-preview__contact-icon" aria-hidden="true">✉</span>
                      <span>${CVUtils.sanitize(email)}</span>
                    </a>`
                  : ''
              }
              ${
                phone
                  ? `<a class="cv-preview__contact-item" href="tel:${CVUtils.sanitize(phone)}" aria-label="Phone">
                      <span class="cv-preview__contact-icon" aria-hidden="true">📞</span>
                      <span>${CVUtils.sanitize(phone)}</span>
                    </a>`
                  : ''
              }
              ${
                linkedin
                  ? `<a class="cv-preview__contact-item" href="${CVUtils.sanitize(linkedin)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
                      <span class="cv-preview__contact-icon" aria-hidden="true">🔗</span>
                      <span>${CVUtils.sanitize(linkedin)}</span>
                    </a>`
                  : ''
              }
              ${
                github
                  ? `<a class="cv-preview__contact-item" href="${CVUtils.sanitize(github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
                      <span class="cv-preview__contact-icon" aria-hidden="true">💻</span>
                      <span>${CVUtils.sanitize(github)}</span>
                    </a>`
                  : ''
              }
            </div>
          </div>
        </header>

        ${
          skillList.length > 0
            ? `<section class="cv-preview__section" aria-labelledby="cv-skills-heading">
                <h3 class="cv-preview__section-title" id="cv-skills-heading">Skills</h3>
                <ul class="cv-preview__skills" aria-label="Skills list">
                  ${skillList.map((s) => `<li class="cv-preview__skill-tag">${CVUtils.sanitize(s)}</li>`).join('')}
                </ul>
              </section>`
            : ''
        }
      </article>
    `;

    this.container.hidden = false;
    this.container.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }

  _getInitials(name) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('');
  }
}

// ===================================
// CV GENERATOR CONTROLLER
// ===================================

class CVGenerator {
  constructor() {
    this.form = document.getElementById('cv-form');
    this.previewContainer = document.getElementById('cv-preview-container');

    if (!this.form || !this.previewContainer) return;

    this.fields = {
      fullName: document.getElementById('cv-full-name'),
      email: document.getElementById('cv-email'),
      phone: document.getElementById('cv-phone'),
      linkedin: document.getElementById('cv-linkedin'),
      github: document.getElementById('cv-github'),
      skills: document.getElementById('cv-skills'),
    };

    this.errors = {
      fullName: document.getElementById('cv-full-name-error'),
      email: document.getElementById('cv-email-error'),
      phone: document.getElementById('cv-phone-error'),
      linkedin: document.getElementById('cv-linkedin-error'),
      github: document.getElementById('cv-github-error'),
      skills: document.getElementById('cv-skills-error'),
    };

    this.validator = new CVFormValidator(this.fields, this.errors);
    this.renderer = new CVPreviewRenderer(this.previewContainer);

    this._bindEvents();
  }

  _bindEvents() {
    this.form.addEventListener('submit', (e) => this._handleSubmit(e));

    Object.keys(this.fields).forEach((key) => {
      const field = this.fields[key];
      if (!field) return;

      field.addEventListener('blur', () => this.validator.validateField(key));
      field.addEventListener('input', () => this.validator.clearField(key));
    });
  }

  _handleSubmit(e) {
    e.preventDefault();

    const isValid = this.validator.validateAll();

    if (!isValid) {
      const firstError = Object.keys(this.fields).find(
        (key) => this.fields[key] && this.fields[key].getAttribute('aria-invalid') === 'true'
      );
      if (firstError && this.fields[firstError]) {
        this.fields[firstError].focus();
      }
      return;
    }

    const data = {
      fullName: this.fields.fullName.value.trim(),
      email: this.fields.email.value.trim(),
      phone: this.fields.phone.value.trim(),
      linkedin: this.fields.linkedin.value.trim(),
      github: this.fields.github.value.trim(),
      skills: this.fields.skills.value.trim(),
    };

    this.renderer.render(data);
  }
}

// ===================================
// INIT
// ===================================

function initCVGenerator() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new CVGenerator());
  } else {
    new CVGenerator();
  }
}

initCVGenerator();

// ===================================
// EXPORTS (for testing)
// ===================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CVGenerator, CVFormValidator, CVPreviewRenderer, CVUtils };
}
