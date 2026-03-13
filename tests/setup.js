/**
 * Jest Test Setup File
 * This file runs before each test file
 */

// Mock localStorage
const localStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn()
};
global.localStorage = localStorageMock;

// Mock sessionStorage
const sessionStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn()
};
global.sessionStorage = sessionStorageMock;

// Mock console methods in tests
global.console = {
    ...console,
    // Uncomment to suppress console outputs during testing
    // log: jest.fn(),
    // debug: jest.fn(),
    // info: jest.fn(),
    // warn: jest.fn(),
    // error: jest.fn(),
};

// Mock window.scrollTo
global.scrollTo = jest.fn();

// Mock window.requestAnimationFrame
global.requestAnimationFrame = jest.fn(cb => setTimeout(cb, 0));
global.cancelAnimationFrame = jest.fn(id => clearTimeout(id));

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
    constructor(callback, options) {
        this.callback = callback;
        this.options = options;
    }

    observe() {
        // Mock implementation
    }

    unobserve() {
        // Mock implementation
    }

    disconnect() {
        // Mock implementation
    }
};

// Mock performance API
global.performance = {
    ...global.performance,
    now: jest.fn(() => Date.now()),
    getEntriesByType: jest.fn(() => []),
    mark: jest.fn(),
    measure: jest.fn()
};

// Custom matchers
expect.extend({
    toBeInDOM() {
        return {
            pass: document.body.contains(this.actual),
            message: () => `Expected element ${this.actual} to be in the DOM`
        };
    },
    
    toHaveClass(received, className) {
        const pass = received.classList.contains(className);
        return {
            message: () => 
                pass 
                    ? `Expected element not to have class "${className}"`
                    : `Expected element to have class "${className}"`,
            pass
        };
    }
});

// Setup DOM environment
beforeEach(() => {
    // Reset DOM
    document.body.innerHTML = '';
    document.head.innerHTML = '';
    
    // Reset mocks
    localStorage.clear();
    sessionStorage.clear();
    
    // Reset fetch mock if using it
    if (global.fetch) {
        global.fetch.mockClear();
    }
});

// Cleanup after each test
afterEach(() => {
    // Clean up any timers
    jest.clearAllTimers();
    
    // Clean up event listeners
    document.removeEventListener = jest.fn();
    window.removeEventListener = jest.fn();
});

// Global test utilities
global.createMockElement = (tag, attributes = {}) => {
    const element = document.createElement(tag);
    Object.keys(attributes).forEach(key => {
        if (key === 'textContent') {
            element.textContent = attributes[key];
        } else if (key === 'innerHTML') {
            element.innerHTML = attributes[key];
        } else {
            element.setAttribute(key, attributes[key]);
        }
    });
    return element;
};

global.waitFor = (condition, timeout = 1000) => {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();
        const check = () => {
            if (condition()) {
                resolve();
            } else if (Date.now() - startTime >= timeout) {
                reject(new Error('Timeout waiting for condition'));
            } else {
                setTimeout(check, 10);
            }
        };
        check();
    });
};