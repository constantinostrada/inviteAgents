const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const normalizeArrayField = (value) => {
    if (Array.isArray(value)) {
        return value.map((item) => (typeof item === 'string' ? item.trim() : item));
    }

    if (typeof value === 'string' && value.trim()) {
        return value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);
    }

    return [];
};

const normalizeExperience = (value) => {
    if (!Array.isArray(value)) return [];
    return value.map((exp) => ({
        company: exp.company || '',
        role: exp.role || '',
        duration: exp.duration || '',
        description: exp.description || ''
    }));
};

app.post('/generate-cv', (req, res) => {
    const { name, title, email, skills, experience } = req.body || {};

    const errors = [];

    if (!name || typeof name !== 'string' || !name.trim()) {
        errors.push('name is required and must be a non-empty string.');
    }

    if (!email || typeof email !== 'string' || !email.trim()) {
        errors.push('email is required and must be a non-empty string.');
    } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            errors.push('email must be a valid email address.');
        }
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            errors
        });
    }

    const cv = {
        name: name.trim(),
        title: title && typeof title === 'string' ? title.trim() : '',
        contact: {
            email: email.trim()
        },
        skills: normalizeArrayField(skills),
        experience: normalizeExperience(experience),
        generatedAt: new Date().toISOString()
    };

    return res.status(200).json({
        success: true,
        cv
    });
});

if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`CV generation API listening on port ${PORT}`);
    });
}

module.exports = app;
