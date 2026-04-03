const http = require('http');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;

const cvs = new Map([
    [
        '1',
        {
            id: '1',
            userId: 'user-1',
            experiences: []
        }
    ]
]);

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json'
    });
    res.end(JSON.stringify(payload));
}

function parseJsonBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';

        req.on('data', (chunk) => {
            body += chunk;

            if (body.length > 1e6) {
                req.destroy();
                reject(new Error('Payload too large'));
            }
        });

        req.on('end', () => {
            if (!body) {
                resolve({});
                return;
            }

            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(new Error('Invalid JSON body'));
            }
        });

        req.on('error', reject);
    });
}

function isValidDateString(value) {
    if (typeof value !== 'string' || !value.trim()) {
        return false;
    }

    const date = new Date(value);
    return !Number.isNaN(date.getTime());
}

function validateExperiencePayload(payload) {
    const errors = [];
    const requiredFields = ['companyName', 'jobTitle', 'startDate', 'endDate', 'description'];

    requiredFields.forEach((field) => {
        if (typeof payload[field] !== 'string' || !payload[field].trim()) {
            errors.push(`${field} is required`);
        }
    });

    if (payload.startDate && !isValidDateString(payload.startDate)) {
        errors.push('startDate must be a valid date');
    }

    if (payload.endDate && !isValidDateString(payload.endDate)) {
        errors.push('endDate must be a valid date');
    }

    if (
        isValidDateString(payload.startDate) &&
        isValidDateString(payload.endDate) &&
        new Date(payload.startDate) >= new Date(payload.endDate)
    ) {
        errors.push('startDate must be earlier than endDate');
    }

    return errors;
}

function createExperience(cvId, payload) {
    return {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        cvId,
        companyName: payload.companyName.trim(),
        jobTitle: payload.jobTitle.trim(),
        startDate: payload.startDate,
        endDate: payload.endDate,
        description: payload.description.trim(),
        createdAt: new Date().toISOString()
    };
}

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const experienceRouteMatch = url.pathname.match(/^\/api\/cv\/([^/]+)\/experience$/);

    if (req.method === 'POST' && experienceRouteMatch) {
        const cvId = experienceRouteMatch[1];
        const cv = cvs.get(cvId);

        if (!cv) {
            sendJson(res, 404, {
                error: 'CV not found'
            });
            return;
        }

        let payload;

        try {
            payload = await parseJsonBody(req);
        } catch (error) {
            const statusCode = error.message === 'Payload too large' ? 413 : 400;
            sendJson(res, statusCode, {
                error: error.message
            });
            return;
        }

        const errors = validateExperiencePayload(payload);

        if (errors.length > 0) {
            sendJson(res, 400, {
                error: 'Validation failed',
                details: errors
            });
            return;
        }

        const experience = createExperience(cvId, payload);
        cv.experiences.push(experience);

        sendJson(res, 201, {
            message: 'Work experience added successfully',
            data: experience
        });
        return;
    }

    if (req.method === 'GET' && url.pathname === '/api/cv') {
        sendJson(res, 200, {
            data: Array.from(cvs.values())
        });
        return;
    }

    sendJson(res, 404, {
        error: 'Route not found'
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
