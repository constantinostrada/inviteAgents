module.exports = {
    env: {
        browser: true,
        es2021: true,
        node: true,
        jest: true
    },
    extends: [
        'eslint:recommended'
    ],
    parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module'
    },
    globals: {
        process: 'readonly'
    },
    rules: {
        // Error Prevention
        'no-console': 'warn',
        'no-debugger': 'error',
        'no-alert': 'warn',
        'no-unused-vars': ['error', { 
            'argsIgnorePattern': '^_',
            'varsIgnorePattern': '^_'
        }],
        'no-undef': 'error',
        'no-unreachable': 'error',

        // Best Practices
        'curly': ['error', 'all'],
        'eqeqeq': ['error', 'always'],
        'no-eval': 'error',
        'no-implied-eval': 'error',
        'no-new-func': 'error',
        'no-param-reassign': 'error',
        'no-return-assign': 'error',
        'no-self-compare': 'error',
        'no-throw-literal': 'error',
        'no-useless-return': 'error',
        'prefer-promise-reject-errors': 'error',

        // Variables
        'no-shadow': 'error',
        'no-shadow-restricted-names': 'error',
        'no-use-before-define': ['error', {
            'functions': false,
            'classes': true,
            'variables': true
        }],

        // Stylistic Issues
        'indent': ['error', 4, {
            'SwitchCase': 1,
            'VariableDeclarator': 1,
            'outerIIFEBody': 1,
            'FunctionDeclaration': {
                'parameters': 1,
                'body': 1
            },
            'FunctionExpression': {
                'parameters': 1,
                'body': 1
            }
        }],
        'linebreak-style': ['error', 'unix'],
        'quotes': ['error', 'single', {
            'allowTemplateLiterals': true,
            'avoidEscape': true
        }],
        'semi': ['error', 'always'],
        'comma-dangle': ['error', 'never'],
        'comma-spacing': ['error', {
            'before': false,
            'after': true
        }],
        'comma-style': ['error', 'last'],
        'brace-style': ['error', '1tbs', {
            'allowSingleLine': true
        }],
        'keyword-spacing': ['error', {
            'before': true,
            'after': true
        }],
        'space-before-blocks': 'error',
        'space-before-function-paren': ['error', {
            'anonymous': 'always',
            'named': 'never',
            'asyncArrow': 'always'
        }],
        'space-in-parens': ['error', 'never'],
        'space-infix-ops': 'error',
        'spaced-comment': ['error', 'always', {
            'exceptions': ['-', '+', '=', '*']
        }],

        // ES6+
        'arrow-spacing': ['error', {
            'before': true,
            'after': true
        }],
        'const-assignment': 'error',
        'no-const-assign': 'error',
        'no-var': 'error',
        'prefer-const': ['error', {
            'destructuring': 'any',
            'ignoreReadBeforeAssign': false
        }],
        'prefer-arrow-callback': ['error', {
            'allowNamedFunctions': false,
            'allowUnboundThis': true
        }],
        'prefer-template': 'error',
        'template-curly-spacing': 'error',

        // Accessibility
        'jsx-a11y/anchor-is-valid': 'off', // Not using React
        
        // Security
        'no-script-url': 'error'
    },
    overrides: [
        {
            files: ['**/*.test.js', '**/*.spec.js'],
            env: {
                jest: true
            },
            rules: {
                'no-console': 'off'
            }
        }
    ]
};