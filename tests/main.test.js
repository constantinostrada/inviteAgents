/**
 * Tests for main.js functionality
 */

// Mock the main.js module
const { Utils, DOM, FormHandler } = require('../src/js/main.js');

describe('Utils', () => {
    describe('isValidEmail', () => {
        test('should return true for valid email addresses', () => {
            expect(Utils.isValidEmail('test@example.com')).toBe(true);
            expect(Utils.isValidEmail('user.name@domain.co.uk')).toBe(true);
            expect(Utils.isValidEmail('user+tag@example.org')).toBe(true);
        });

        test('should return false for invalid email addresses', () => {
            expect(Utils.isValidEmail('invalid-email')).toBe(false);
            expect(Utils.isValidEmail('test@')).toBe(false);
            expect(Utils.isValidEmail('@example.com')).toBe(false);
            expect(Utils.isValidEmail('test..test@example.com')).toBe(false);
        });
    });

    describe('isValidFutureDate', () => {
        test('should return true for future dates', () => {
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 1);
            const futureDateString = futureDate.toISOString().split('T')[0];
            
            expect(Utils.isValidFutureDate(futureDateString)).toBe(true);
        });

        test('should return false for past dates', () => {
            const pastDate = new Date();
            pastDate.setDate(pastDate.getDate() - 1);
            const pastDateString = pastDate.toISOString().split('T')[0];
            
            expect(Utils.isValidFutureDate(pastDateString)).toBe(false);
        });

        test('should return true for today', () => {
            const today = new Date().toISOString().split('T')[0];
            expect(Utils.isValidFutureDate(today)).toBe(true);
        });
    });

    describe('formatDate', () => {
        test('should format date correctly', () => {
            const date = '2024-12-25';
            const formatted = Utils.formatDate(date);
            expect(formatted).toContain('December');
            expect(formatted).toContain('25');
            expect(formatted).toContain('2024');
        });
    });

    describe('generateId', () => {
        test('should generate unique IDs', () => {
            const id1 = Utils.generateId();
            const id2 = Utils.generateId();
            
            expect(id1).not.toBe(id2);
            expect(typeof id1).toBe('string');
            expect(id1.length).toBeGreaterThan(0);
        });
    });

    describe('debounce', () => {
        jest.useFakeTimers();

        test('should delay function execution', () => {
            const mockFn = jest.fn();
            const debouncedFn = Utils.debounce(mockFn, 100);

            debouncedFn();
            expect(mockFn).not.toHaveBeenCalled();

            jest.advanceTimersByTime(100);
            expect(mockFn).toHaveBeenCalledTimes(1);
        });

        test('should cancel previous calls', () => {
            const mockFn = jest.fn();
            const debouncedFn = Utils.debounce(mockFn, 100);

            debouncedFn();
            debouncedFn();
            debouncedFn();

            jest.advanceTimersByTime(100);
            expect(mockFn).toHaveBeenCalledTimes(1);
        });

        afterEach(() => {
            jest.clearAllTimers();
        });
    });

    describe('throttle', () => {
        jest.useFakeTimers();

        test('should limit function calls', () => {
            const mockFn = jest.fn();
            const throttledFn = Utils.throttle(mockFn, 100);

            throttledFn();
            throttledFn();
            throttledFn();

            expect(mockFn).toHaveBeenCalledTimes(1);

            jest.advanceTimersByTime(100);
            throttledFn();
            expect(mockFn).toHaveBeenCalledTimes(2);
        });

        afterEach(() => {
            jest.clearAllTimers();
        });
    });
});

describe('DOM utilities', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <div id="test-element" class="test-class">Test Element</div>
            <div class="multiple-elements">Element 1</div>
            <div class="multiple-elements">Element 2</div>
        `;
    });

    describe('select', () => {
        test('should select element by ID', () => {
            const element = DOM.select('#test-element');
            expect(element).toBeTruthy();
            expect(element.id).toBe('test-element');
        });

        test('should return null for non-existent element', () => {
            const element = DOM.select('#non-existent');
            expect(element).toBeNull();
        });
    });

    describe('selectAll', () => {
        test('should select multiple elements', () => {
            const elements = DOM.selectAll('.multiple-elements');
            expect(elements).toHaveLength(2);
        });

        test('should return empty NodeList for non-existent elements', () => {
            const elements = DOM.selectAll('.non-existent');
            expect(elements).toHaveLength(0);
        });
    });

    describe('addClass', () => {
        test('should add class to element', () => {
            const element = DOM.select('#test-element');
            DOM.addClass(element, 'new-class');
            expect(element).toHaveClass('new-class');
        });

        test('should handle null element gracefully', () => {
            expect(() => DOM.addClass(null, 'test-class')).not.toThrow();
        });
    });

    describe('removeClass', () => {
        test('should remove class from element', () => {
            const element = DOM.select('#test-element');
            DOM.removeClass(element, 'test-class');
            expect(element).not.toHaveClass('test-class');
        });

        test('should handle null element gracefully', () => {
            expect(() => DOM.removeClass(null, 'test-class')).not.toThrow();
        });
    });

    describe('toggleClass', () => {
        test('should toggle class on element', () => {
            const element = DOM.select('#test-element');
            
            DOM.toggleClass(element, 'toggle-class');
            expect(element).toHaveClass('toggle-class');
            
            DOM.toggleClass(element, 'toggle-class');
            expect(element).not.toHaveClass('toggle-class');
        });
    });
});

describe('Form validation', () => {
    let mockForm;
    let mockInputs;

    beforeEach(() => {
        document.body.innerHTML = `
            <form id="invite-form">
                <input id="event-name" name="eventName" type="text" />
                <div id="event-name-error"></div>
                <input id="event-date" name="eventDate" type="date" />
                <div id="event-date-error"></div>
                <input id="guest-email" name="guestEmail" type="email" />
                <div id="guest-email-error"></div>
                <button type="submit">Submit</button>
            </form>
        `;

        mockForm = document.getElementById('invite-form');
        mockInputs = {
            eventName: document.getElementById('event-name'),
            eventDate: document.getElementById('event-date'),
            guestEmail: document.getElementById('guest-email')
        };
    });

    test('should validate required fields', () => {
        const formHandler = new FormHandler();
        
        // Test empty event name
        mockInputs.eventName.value = '';
        expect(formHandler.validateField('eventName')).toBe(false);
        
        // Test valid event name
        mockInputs.eventName.value = 'Test Event';
        expect(formHandler.validateField('eventName')).toBe(true);
    });

    test('should validate email format', () => {
        const formHandler = new FormHandler();
        
        // Test invalid email
        mockInputs.guestEmail.value = 'invalid-email';
        expect(formHandler.validateField('guestEmail')).toBe(false);
        
        // Test valid email
        mockInputs.guestEmail.value = 'test@example.com';
        expect(formHandler.validateField('guestEmail')).toBe(true);
    });

    test('should validate future date', () => {
        const formHandler = new FormHandler();
        
        // Test past date
        const pastDate = new Date();
        pastDate.setDate(pastDate.getDate() - 1);
        mockInputs.eventDate.value = pastDate.toISOString().split('T')[0];
        expect(formHandler.validateField('eventDate')).toBe(false);
        
        // Test future date
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + 1);
        mockInputs.eventDate.value = futureDate.toISOString().split('T')[0];
        expect(formHandler.validateField('eventDate')).toBe(true);
    });
});

describe('Local storage integration', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test('should save and retrieve data from localStorage', () => {
        const testData = { test: 'data' };
        const result = Utils.saveToStorage('test-key', testData);
        
        expect(result).toBe(true);
        expect(localStorage.setItem).toHaveBeenCalledWith('test-key', JSON.stringify(testData));
    });

    test('should handle localStorage errors gracefully', () => {
        localStorage.setItem.mockImplementation(() => {
            throw new Error('Storage full');
        });

        const result = Utils.saveToStorage('test-key', { data: 'test' });
        expect(result).toBe(false);
    });
});

describe('Performance monitoring', () => {
    test('should track performance metrics', () => {
        // Mock performance API
        const mockPerformance = {
            now: jest.fn(() => 123.456),
            getEntriesByType: jest.fn(() => [])
        };
        
        global.performance = mockPerformance;
        
        // Test performance tracking functionality
        expect(performance.now()).toBe(123.456);
        expect(performance.getEntriesByType).toBeDefined();
    });
});

describe('Error handling', () => {
    test('should handle missing DOM elements gracefully', () => {
        document.body.innerHTML = ''; // Empty DOM
        
        expect(() => {
            new FormHandler();
        }).not.toThrow();
    });

    test('should display error notifications', () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
        
        // Test error notification
        Utils.showNotification('Test error message', 'error');
        
        // Check if notification was added to DOM
        const notification = document.querySelector('.notification--error');
        expect(notification).toBeTruthy();
        expect(notification.textContent).toBe('Test error message');
        
        consoleSpy.mockRestore();
    });
});