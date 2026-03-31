/**
 * Tests for CVGeneratorForm
 */

const { CVGeneratorForm, Utils } = require('../src/js/main.js');

// ---- DOM fixture helpers ----

function buildDOM() {
    document.body.innerHTML = `
        <form id="cv-form" novalidate>
            <input id="cv-full-name" name="fullName" type="text" />
            <div id="cv-full-name-error"></div>
            <input id="cv-email" name="email" type="email" />
            <div id="cv-email-error"></div>
            <input id="cv-phone" name="phone" type="tel" />
            <div id="cv-phone-error"></div>
            <input id="cv-linkedin" name="linkedin" type="url" />
            <input id="cv-github" name="github" type="url" />
            <textarea id="cv-skills" name="skills"></textarea>
            <button type="submit">Generate CV</button>
        </form>
        <div id="cv-preview" class="cv-preview-wrapper"></div>
    `;
}

function fillRequiredFields(overrides = {}) {
    const defaults = {
        fullName: 'Jane Doe',
        email: 'jane@example.com',
        phone: '+1 555 000 0000'
    };
    const values = { ...defaults, ...overrides };

    document.getElementById('cv-full-name').value = values.fullName;
    document.getElementById('cv-email').value = values.email;
    document.getElementById('cv-phone').value = values.phone;
}

// ---- Test suites ----

describe('CVGeneratorForm — instantiation', () => {
    beforeEach(buildDOM);

    test('creates an instance without throwing', () => {
        expect(() => new CVGeneratorForm()).not.toThrow();
    });

    test('handles missing DOM gracefully (empty body)', () => {
        document.body.innerHTML = '';
        expect(() => new CVGeneratorForm()).not.toThrow();
    });
});

// ---- Field validation ----

describe('CVGeneratorForm — _validateField', () => {
    let form;

    beforeEach(() => {
        buildDOM();
        form = new CVGeneratorForm();
    });

    describe('fullName', () => {
        test('returns false when empty', () => {
            document.getElementById('cv-full-name').value = '';
            expect(form._validateField('fullName')).toBe(false);
        });

        test('returns false when shorter than 2 characters', () => {
            document.getElementById('cv-full-name').value = 'A';
            expect(form._validateField('fullName')).toBe(false);
        });

        test('returns true for a valid name', () => {
            document.getElementById('cv-full-name').value = 'Jane Doe';
            expect(form._validateField('fullName')).toBe(true);
        });

        test('sets aria-invalid=true on invalid input', () => {
            const input = document.getElementById('cv-full-name');
            input.value = '';
            form._validateField('fullName');
            expect(input.getAttribute('aria-invalid')).toBe('true');
        });

        test('sets aria-invalid=false on valid input', () => {
            const input = document.getElementById('cv-full-name');
            input.value = 'Jane Doe';
            form._validateField('fullName');
            expect(input.getAttribute('aria-invalid')).toBe('false');
        });

        test('writes error message to error element', () => {
            document.getElementById('cv-full-name').value = '';
            form._validateField('fullName');
            expect(document.getElementById('cv-full-name-error').textContent).not.toBe('');
        });

        test('clears error message on valid input', () => {
            const input = document.getElementById('cv-full-name');
            const errorEl = document.getElementById('cv-full-name-error');
            errorEl.textContent = 'Previous error';
            input.value = 'Jane Doe';
            form._validateField('fullName');
            expect(errorEl.textContent).toBe('');
        });
    });

    describe('email', () => {
        test('returns false when empty', () => {
            document.getElementById('cv-email').value = '';
            expect(form._validateField('email')).toBe(false);
        });

        test('returns false for malformed email', () => {
            document.getElementById('cv-email').value = 'not-an-email';
            expect(form._validateField('email')).toBe(false);
        });

        test('returns true for valid email', () => {
            document.getElementById('cv-email').value = 'jane@example.com';
            expect(form._validateField('email')).toBe(true);
        });
    });

    describe('phone', () => {
        test('returns false when empty', () => {
            document.getElementById('cv-phone').value = '';
            expect(form._validateField('phone')).toBe(false);
        });

        test('returns false for too-short phone', () => {
            document.getElementById('cv-phone').value = '12345';
            expect(form._validateField('phone')).toBe(false);
        });

        test('returns true for international format', () => {
            document.getElementById('cv-phone').value = '+1 555 000 0000';
            expect(form._validateField('phone')).toBe(true);
        });

        test('returns true for digits-only phone', () => {
            document.getElementById('cv-phone').value = '5550001234';
            expect(form._validateField('phone')).toBe(true);
        });
    });
});

// ---- _validateAllFields ----

describe('CVGeneratorForm — _validateAllFields', () => {
    let form;

    beforeEach(() => {
        buildDOM();
        form = new CVGeneratorForm();
    });

    test('returns false when all required fields are empty', () => {
        expect(form._validateAllFields()).toBe(false);
    });

    test('returns false when only some required fields are filled', () => {
        document.getElementById('cv-full-name').value = 'Jane Doe';
        expect(form._validateAllFields()).toBe(false);
    });

    test('returns true when all required fields are valid', () => {
        fillRequiredFields();
        expect(form._validateAllFields()).toBe(true);
    });
});

// ---- _collectData ----

describe('CVGeneratorForm — _collectData', () => {
    let form;

    beforeEach(() => {
        buildDOM();
        form = new CVGeneratorForm();
    });

    test('returns correct data object from form inputs', () => {
        document.getElementById('cv-full-name').value = 'Jane Doe';
        document.getElementById('cv-email').value = 'jane@example.com';
        document.getElementById('cv-phone').value = '+1 555 000 0000';
        document.getElementById('cv-linkedin').value = 'https://linkedin.com/in/janedoe';
        document.getElementById('cv-github').value = 'https://github.com/janedoe';
        document.getElementById('cv-skills').value = 'JavaScript, React, CSS';

        const data = form._collectData();

        expect(data.fullName).toBe('Jane Doe');
        expect(data.email).toBe('jane@example.com');
        expect(data.phone).toBe('+1 555 000 0000');
        expect(data.linkedin).toBe('https://linkedin.com/in/janedoe');
        expect(data.github).toBe('https://github.com/janedoe');
        expect(data.skills).toEqual(['JavaScript', 'React', 'CSS']);
    });

    test('trims whitespace from skill entries', () => {
        document.getElementById('cv-skills').value = '  JavaScript , React  , CSS ';
        const { skills } = form._collectData();
        expect(skills).toEqual(['JavaScript', 'React', 'CSS']);
    });

    test('filters out empty skill entries', () => {
        document.getElementById('cv-skills').value = 'JavaScript,,, React,';
        const { skills } = form._collectData();
        expect(skills).toEqual(['JavaScript', 'React']);
    });

    test('returns empty skills array when skills field is blank', () => {
        document.getElementById('cv-skills').value = '';
        const { skills } = form._collectData();
        expect(skills).toEqual([]);
    });
});

// ---- _renderPreview ----

describe('CVGeneratorForm — _renderPreview', () => {
    let form;

    beforeEach(() => {
        buildDOM();
        form = new CVGeneratorForm();
    });

    const sampleData = {
        fullName: 'Jane Doe',
        email: 'jane@example.com',
        phone: '+1 555 000 0000',
        linkedin: 'https://linkedin.com/in/janedoe',
        github: 'https://github.com/janedoe',
        skills: ['JavaScript', 'React']
    };

    test('adds is-visible class to the preview wrapper', () => {
        form._renderPreview(sampleData);
        expect(document.getElementById('cv-preview').classList.contains('is-visible')).toBe(true);
    });

    test('renders the full name inside the preview', () => {
        form._renderPreview(sampleData);
        expect(document.getElementById('cv-preview').innerHTML).toContain('Jane Doe');
    });

    test('renders the email as a mailto link', () => {
        form._renderPreview(sampleData);
        expect(document.getElementById('cv-preview').innerHTML).toContain('mailto:jane@example.com');
    });

    test('renders the phone as a tel link', () => {
        form._renderPreview(sampleData);
        expect(document.getElementById('cv-preview').innerHTML).toContain('tel:');
    });

    test('renders skill tags for each skill', () => {
        form._renderPreview(sampleData);
        const preview = document.getElementById('cv-preview');
        expect(preview.querySelectorAll('.cv-skill-tag')).toHaveLength(2);
    });

    test('renders empty state when skills array is empty', () => {
        form._renderPreview({ ...sampleData, skills: [] });
        expect(document.getElementById('cv-preview').innerHTML).toContain('cv-preview-empty');
    });

    test('renders placeholder when linkedin is empty', () => {
        form._renderPreview({ ...sampleData, linkedin: '' });
        const previewText = document.getElementById('cv-preview').innerHTML;
        expect(previewText).not.toContain('linkedin.com');
        expect(previewText).toContain('cv-preview-empty');
    });

    test('renders placeholder when github is empty', () => {
        form._renderPreview({ ...sampleData, github: '' });
        const previewText = document.getElementById('cv-preview').innerHTML;
        expect(previewText).not.toContain('github.com');
    });

    test('escapes HTML special characters in user input', () => {
        form._renderPreview({ ...sampleData, fullName: '<b>Bold</b>' });
        const preview = document.getElementById('cv-preview');
        // The rendered name element should contain escaped text, not an actual <b> tag
        const nameEl = preview.querySelector('.cv-card__name');
        expect(nameEl).not.toBeNull();
        expect(nameEl.textContent).toBe('<b>Bold</b>');
        // No actual <b> child element should have been created
        expect(nameEl.querySelector('b')).toBeNull();
    });
});

// ---- _getInitials ----

describe('CVGeneratorForm — _getInitials', () => {
    let form;

    beforeEach(() => {
        buildDOM();
        form = new CVGeneratorForm();
    });

    test('returns two uppercase initials for a two-word name', () => {
        expect(form._getInitials('Jane Doe')).toBe('JD');
    });

    test('returns one initial for a single-word name', () => {
        expect(form._getInitials('Jane')).toBe('J');
    });

    test('returns only the first two initials for names with more than two words', () => {
        expect(form._getInitials('Mary Jane Watson')).toBe('MJ');
    });

    test('handles extra whitespace gracefully', () => {
        expect(form._getInitials('  Jane   Doe  ')).toBe('JD');
    });
});

// ---- _escape ----

describe('CVGeneratorForm — _escape', () => {
    let form;

    beforeEach(() => {
        buildDOM();
        form = new CVGeneratorForm();
    });

    test('escapes ampersand', () => {
        expect(form._escape('Tom & Jerry')).toBe('Tom &amp; Jerry');
    });

    test('escapes less-than sign', () => {
        expect(form._escape('<div>')).toBe('&lt;div&gt;');
    });

    test('escapes double quotes', () => {
        expect(form._escape('"hello"')).toBe('&quot;hello&quot;');
    });

    test('escapes single quotes', () => {
        expect(form._escape("it's")).toBe("it&#039;s");
    });

    test('leaves safe strings unchanged', () => {
        expect(form._escape('Hello World 123')).toBe('Hello World 123');
    });
});

// ---- Form submit integration ----

describe('CVGeneratorForm — form submit', () => {
    let form;

    beforeEach(() => {
        buildDOM();
        form = new CVGeneratorForm();
    });

    test('does not render preview when required fields are empty', () => {
        document.getElementById('cv-form').dispatchEvent(new Event('submit'));
        expect(document.getElementById('cv-preview').classList.contains('is-visible')).toBe(false);
    });

    test('renders preview after submitting valid data', () => {
        fillRequiredFields();
        document.getElementById('cv-skills').value = 'JavaScript, React';

        document.getElementById('cv-form').dispatchEvent(
            new Event('submit', { bubbles: true, cancelable: true })
        );

        expect(document.getElementById('cv-preview').classList.contains('is-visible')).toBe(true);
        expect(document.getElementById('cv-preview').innerHTML).toContain('Jane Doe');
    });
});
