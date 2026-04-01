/**
 * Tests for cv-generator.js
 */

'use strict';

const { CVGenerator, CVFormValidator, CVPreviewRenderer, CVUtils } = require('../src/js/modules/cv-generator.js');

// ===================================
// CVUtils
// ===================================

describe('CVUtils', () => {
  describe('isValidEmail', () => {
    test('accepts valid emails', () => {
      expect(CVUtils.isValidEmail('jane@example.com')).toBe(true);
      expect(CVUtils.isValidEmail('user+tag@sub.domain.io')).toBe(true);
    });

    test('rejects invalid emails', () => {
      expect(CVUtils.isValidEmail('notanemail')).toBe(false);
      expect(CVUtils.isValidEmail('@example.com')).toBe(false);
      expect(CVUtils.isValidEmail('user@')).toBe(false);
      expect(CVUtils.isValidEmail('')).toBe(false);
    });
  });

  describe('isValidPhone', () => {
    test('accepts valid phone numbers', () => {
      expect(CVUtils.isValidPhone('+1 (555) 000-0000')).toBe(true);
      expect(CVUtils.isValidPhone('123456')).toBe(true);
      expect(CVUtils.isValidPhone('+34 612 345 678')).toBe(true);
    });

    test('rejects short or invalid phone numbers', () => {
      expect(CVUtils.isValidPhone('123')).toBe(false);
      expect(CVUtils.isValidPhone('abc')).toBe(false);
    });
  });

  describe('isValidUrl', () => {
    test('returns true for empty string (optional field)', () => {
      expect(CVUtils.isValidUrl('')).toBe(true);
      expect(CVUtils.isValidUrl('   ')).toBe(true);
    });

    test('accepts valid https URLs', () => {
      expect(CVUtils.isValidUrl('https://github.com/user')).toBe(true);
      expect(CVUtils.isValidUrl('http://linkedin.com/in/user')).toBe(true);
    });

    test('rejects non-URL strings', () => {
      expect(CVUtils.isValidUrl('not-a-url')).toBe(false);
      expect(CVUtils.isValidUrl('ftp://example.com')).toBe(false);
    });
  });

  describe('parseSkills', () => {
    test('splits comma-separated skills and trims whitespace', () => {
      expect(CVUtils.parseSkills('JavaScript, React, Node.js')).toEqual([
        'JavaScript',
        'React',
        'Node.js',
      ]);
    });

    test('filters out empty entries', () => {
      expect(CVUtils.parseSkills('JS,,CSS, ')).toEqual(['JS', 'CSS']);
    });

    test('returns empty array for blank input', () => {
      expect(CVUtils.parseSkills('')).toEqual([]);
      expect(CVUtils.parseSkills('   ')).toEqual([]);
    });

    test('handles single skill', () => {
      expect(CVUtils.parseSkills('TypeScript')).toEqual(['TypeScript']);
    });
  });

  describe('sanitize', () => {
    test('escapes HTML special characters', () => {
      expect(CVUtils.sanitize('<script>alert(1)</script>')).not.toContain('<script>');
      expect(CVUtils.sanitize('Tom & Jerry')).toBe('Tom &amp; Jerry');
    });

    test('returns safe plain text unchanged', () => {
      expect(CVUtils.sanitize('Jane Doe')).toBe('Jane Doe');
    });
  });
});

// ===================================
// CVFormValidator
// ===================================

describe('CVFormValidator', () => {
  let fields;
  let errors;
  let validator;

  beforeEach(() => {
    document.body.innerHTML = `
      <input id="cv-full-name" />
      <span id="cv-full-name-error"></span>
      <input id="cv-email" />
      <span id="cv-email-error"></span>
      <input id="cv-phone" />
      <span id="cv-phone-error"></span>
      <input id="cv-linkedin" />
      <span id="cv-linkedin-error"></span>
      <input id="cv-github" />
      <span id="cv-github-error"></span>
      <textarea id="cv-skills"></textarea>
      <span id="cv-skills-error"></span>
    `;

    fields = {
      fullName: document.getElementById('cv-full-name'),
      email: document.getElementById('cv-email'),
      phone: document.getElementById('cv-phone'),
      linkedin: document.getElementById('cv-linkedin'),
      github: document.getElementById('cv-github'),
      skills: document.getElementById('cv-skills'),
    };

    errors = {
      fullName: document.getElementById('cv-full-name-error'),
      email: document.getElementById('cv-email-error'),
      phone: document.getElementById('cv-phone-error'),
      linkedin: document.getElementById('cv-linkedin-error'),
      github: document.getElementById('cv-github-error'),
      skills: document.getElementById('cv-skills-error'),
    };

    validator = new CVFormValidator(fields, errors);
  });

  // --- fullName ---
  describe('fullName validation', () => {
    test('fails when empty', () => {
      fields.fullName.value = '';
      expect(validator.validateField('fullName')).toBe(false);
      expect(errors.fullName.textContent).toMatch(/required/i);
    });

    test('fails when too short', () => {
      fields.fullName.value = 'A';
      expect(validator.validateField('fullName')).toBe(false);
      expect(errors.fullName.textContent).toMatch(/2 character/i);
    });

    test('fails when too long', () => {
      fields.fullName.value = 'A'.repeat(81);
      expect(validator.validateField('fullName')).toBe(false);
      expect(errors.fullName.textContent).toMatch(/80 character/i);
    });

    test('passes for a valid name', () => {
      fields.fullName.value = 'Jane Doe';
      expect(validator.validateField('fullName')).toBe(true);
      expect(errors.fullName.textContent).toBe('');
    });

    test('sets aria-invalid on error', () => {
      fields.fullName.value = '';
      validator.validateField('fullName');
      expect(fields.fullName.getAttribute('aria-invalid')).toBe('true');
    });

    test('clears aria-invalid on success', () => {
      fields.fullName.value = 'Jane Doe';
      validator.validateField('fullName');
      expect(fields.fullName.getAttribute('aria-invalid')).toBe('false');
    });
  });

  // --- email ---
  describe('email validation', () => {
    test('fails when empty', () => {
      fields.email.value = '';
      expect(validator.validateField('email')).toBe(false);
    });

    test('fails for invalid format', () => {
      fields.email.value = 'not-an-email';
      expect(validator.validateField('email')).toBe(false);
      expect(errors.email.textContent).toMatch(/valid email/i);
    });

    test('passes for valid email', () => {
      fields.email.value = 'jane@example.com';
      expect(validator.validateField('email')).toBe(true);
    });
  });

  // --- phone (optional) ---
  describe('phone validation', () => {
    test('passes when empty (optional)', () => {
      fields.phone.value = '';
      expect(validator.validateField('phone')).toBe(true);
    });

    test('fails for invalid phone', () => {
      fields.phone.value = 'abc';
      expect(validator.validateField('phone')).toBe(false);
    });

    test('passes for valid phone', () => {
      fields.phone.value = '+34 612 345 678';
      expect(validator.validateField('phone')).toBe(true);
    });
  });

  // --- linkedin (optional) ---
  describe('linkedin validation', () => {
    test('passes when empty', () => {
      fields.linkedin.value = '';
      expect(validator.validateField('linkedin')).toBe(true);
    });

    test('fails for invalid URL', () => {
      fields.linkedin.value = 'not-a-url';
      expect(validator.validateField('linkedin')).toBe(false);
    });

    test('passes for valid URL', () => {
      fields.linkedin.value = 'https://linkedin.com/in/jane';
      expect(validator.validateField('linkedin')).toBe(true);
    });
  });

  // --- github (optional) ---
  describe('github validation', () => {
    test('passes when empty', () => {
      fields.github.value = '';
      expect(validator.validateField('github')).toBe(true);
    });

    test('fails for invalid URL', () => {
      fields.github.value = 'github/jane';
      expect(validator.validateField('github')).toBe(false);
    });

    test('passes for valid URL', () => {
      fields.github.value = 'https://github.com/jane';
      expect(validator.validateField('github')).toBe(true);
    });
  });

  // --- skills (optional, no validation) ---
  describe('skills validation', () => {
    test('always passes', () => {
      fields.skills.value = '';
      expect(validator.validateField('skills')).toBe(true);

      fields.skills.value = 'JS, CSS, HTML';
      expect(validator.validateField('skills')).toBe(true);
    });
  });

  // --- validateAll ---
  describe('validateAll', () => {
    test('returns false when required fields are missing', () => {
      Object.values(fields).forEach((f) => (f.value = ''));
      expect(validator.validateAll()).toBe(false);
    });

    test('returns true when all required fields are valid', () => {
      fields.fullName.value = 'Jane Doe';
      fields.email.value = 'jane@example.com';
      fields.phone.value = '';
      fields.linkedin.value = '';
      fields.github.value = '';
      fields.skills.value = '';
      expect(validator.validateAll()).toBe(true);
    });

    test('returns false when one required field is invalid', () => {
      fields.fullName.value = 'Jane Doe';
      fields.email.value = 'bad-email';
      expect(validator.validateAll()).toBe(false);
    });
  });

  // --- clearField ---
  describe('clearField', () => {
    test('clears error when field has value', () => {
      fields.fullName.value = '';
      validator.validateField('fullName'); // set error
      fields.fullName.value = 'Jane';
      validator.clearField('fullName');
      expect(errors.fullName.textContent).toBe('');
      expect(fields.fullName.classList.contains('cv-input--error')).toBe(false);
    });

    test('does not clear error when field is still empty', () => {
      fields.fullName.value = '';
      validator.validateField('fullName'); // set error
      validator.clearField('fullName'); // value still empty
      expect(errors.fullName.textContent).not.toBe('');
    });
  });
});

// ===================================
// CVPreviewRenderer
// ===================================

describe('CVPreviewRenderer', () => {
  let container;
  let renderer;

  beforeEach(() => {
    document.body.innerHTML = '<section id="cv-preview-container" hidden></section>';
    container = document.getElementById('cv-preview-container');
    renderer = new CVPreviewRenderer(container);
  });

  const baseData = {
    fullName: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+1 555 000 0000',
    linkedin: 'https://linkedin.com/in/jane',
    github: 'https://github.com/jane',
    skills: 'JavaScript, React, Node.js',
  };

  test('makes container visible after render', () => {
    renderer.render(baseData);
    expect(container.hidden).toBe(false);
  });

  test('renders the full name', () => {
    renderer.render(baseData);
    expect(container.querySelector('.cv-preview__name').textContent).toBe('Jane Doe');
  });

  test('renders correct initials in avatar', () => {
    renderer.render(baseData);
    expect(container.querySelector('.cv-preview__avatar').textContent.trim()).toBe('JD');
  });

  test('renders single-word name initial correctly', () => {
    renderer.render({ ...baseData, fullName: 'Madonna' });
    expect(container.querySelector('.cv-preview__avatar').textContent.trim()).toBe('M');
  });

  test('renders email as mailto link', () => {
    renderer.render(baseData);
    const emailLink = container.querySelector('a[href="mailto:jane@example.com"]');
    expect(emailLink).toBeTruthy();
  });

  test('renders phone as tel link', () => {
    renderer.render(baseData);
    const phoneLink = container.querySelector('a[href="tel:+1 555 000 0000"]');
    expect(phoneLink).toBeTruthy();
  });

  test('renders linkedin link with correct href', () => {
    renderer.render(baseData);
    const linkedinLink = container.querySelector('a[href="https://linkedin.com/in/jane"]');
    expect(linkedinLink).toBeTruthy();
  });

  test('renders github link with correct href', () => {
    renderer.render(baseData);
    const githubLink = container.querySelector('a[href="https://github.com/jane"]');
    expect(githubLink).toBeTruthy();
  });

  test('renders skill tags correctly', () => {
    renderer.render(baseData);
    const tags = container.querySelectorAll('.cv-preview__skill-tag');
    expect(tags).toHaveLength(3);
    expect(tags[0].textContent).toBe('JavaScript');
    expect(tags[1].textContent).toBe('React');
    expect(tags[2].textContent).toBe('Node.js');
  });

  test('omits skills section when no skills provided', () => {
    renderer.render({ ...baseData, skills: '' });
    expect(container.querySelector('.cv-preview__skills')).toBeNull();
  });

  test('omits phone contact when phone is empty', () => {
    renderer.render({ ...baseData, phone: '' });
    const phoneLink = container.querySelector('a[href^="tel:"]');
    expect(phoneLink).toBeNull();
  });

  test('omits linkedin contact when linkedin is empty', () => {
    renderer.render({ ...baseData, linkedin: '' });
    const linkedinLink = container.querySelector('a[href*="linkedin"]');
    expect(linkedinLink).toBeNull();
  });

  test('omits github contact when github is empty', () => {
    renderer.render({ ...baseData, github: '' });
    const githubLink = container.querySelector('a[href*="github"]');
    expect(githubLink).toBeNull();
  });

  test('escapes HTML in user input', () => {
    const xssName = '<img src=x onerror=alert(1)>';
    renderer.render({ ...baseData, fullName: xssName });

    // The name element must render as safe text, not as an HTML element
    const nameEl = container.querySelector('.cv-preview__name');
    expect(nameEl.textContent).toBe(xssName); // displayed as plain text
    expect(nameEl.querySelector('img')).toBeNull(); // no actual <img> node injected

    // No onerror handler should be present anywhere in the subtree
    const allElements = container.querySelectorAll('*');
    allElements.forEach((el) => {
      expect(el.getAttribute('onerror')).toBeNull();
    });
  });

  test('re-renders on subsequent calls', () => {
    renderer.render(baseData);
    renderer.render({ ...baseData, fullName: 'John Smith' });
    expect(container.querySelector('.cv-preview__name').textContent).toBe('John Smith');
  });
});

// ===================================
// CVGenerator (integration)
// ===================================

describe('CVGenerator integration', () => {
  function setupDOM() {
    document.body.innerHTML = `
      <form id="cv-form" novalidate>
        <input id="cv-full-name" name="fullName" type="text" />
        <span id="cv-full-name-error"></span>
        <input id="cv-email" name="email" type="email" />
        <span id="cv-email-error"></span>
        <input id="cv-phone" name="phone" type="tel" />
        <span id="cv-phone-error"></span>
        <input id="cv-linkedin" name="linkedin" type="url" />
        <span id="cv-linkedin-error"></span>
        <input id="cv-github" name="github" type="url" />
        <span id="cv-github-error"></span>
        <textarea id="cv-skills" name="skills"></textarea>
        <span id="cv-skills-error"></span>
        <button type="submit">Generate CV</button>
      </form>
      <section id="cv-preview-container" hidden></section>
    `;
  }

  beforeEach(() => {
    setupDOM();
  });

  test('initializes without throwing when DOM is present', () => {
    expect(() => new CVGenerator()).not.toThrow();
  });

  test('does not throw when form or preview container are missing', () => {
    document.body.innerHTML = '';
    expect(() => new CVGenerator()).not.toThrow();
  });

  test('does NOT render preview on submit with invalid data', () => {
    new CVGenerator();

    document.getElementById('cv-full-name').value = '';
    document.getElementById('cv-email').value = '';

    document.getElementById('cv-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(document.getElementById('cv-preview-container').hidden).toBe(true);
  });

  test('renders preview on submit with valid required data', () => {
    new CVGenerator();

    document.getElementById('cv-full-name').value = 'Jane Doe';
    document.getElementById('cv-email').value = 'jane@example.com';

    document.getElementById('cv-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(document.getElementById('cv-preview-container').hidden).toBe(false);
  });

  test('renders correct name in preview after valid submit', () => {
    new CVGenerator();

    document.getElementById('cv-full-name').value = 'Jane Doe';
    document.getElementById('cv-email').value = 'jane@example.com';
    document.getElementById('cv-skills').value = 'JS, CSS';

    document.getElementById('cv-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    const preview = document.getElementById('cv-preview-container');
    expect(preview.querySelector('.cv-preview__name').textContent).toBe('Jane Doe');
  });

  test('shows field errors and does not render preview when name is missing', () => {
    new CVGenerator();

    document.getElementById('cv-full-name').value = '';
    document.getElementById('cv-email').value = 'jane@example.com';

    document.getElementById('cv-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(document.getElementById('cv-full-name-error').textContent).toMatch(/required/i);
    expect(document.getElementById('cv-preview-container').hidden).toBe(true);
  });

  test('clears field error when user starts typing', () => {
    new CVGenerator();

    // Trigger validation error
    document.getElementById('cv-full-name').value = '';
    document.getElementById('cv-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(document.getElementById('cv-full-name-error').textContent).not.toBe('');

    // Simulate user typing
    document.getElementById('cv-full-name').value = 'J';
    document.getElementById('cv-full-name').dispatchEvent(new Event('input'));
    expect(document.getElementById('cv-full-name-error').textContent).toBe('');
  });

  test('validates on blur', () => {
    new CVGenerator();

    const emailInput = document.getElementById('cv-email');
    emailInput.value = 'invalid';
    emailInput.dispatchEvent(new Event('blur'));

    expect(document.getElementById('cv-email-error').textContent).toMatch(/valid email/i);
  });
});
