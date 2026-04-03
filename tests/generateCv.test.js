const request = require('supertest');
const app = require('../server');

describe('POST /generate-cv', () => {
    it('should return 400 when name is missing', async () => {
        const res = await request(app)
            .post('/generate-cv')
            .send({ email: 'test@example.com' });

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
            expect.arrayContaining([expect.stringContaining('name')])
        );
    });

    it('should return 400 when email is missing', async () => {
        const res = await request(app)
            .post('/generate-cv')
            .send({ name: 'John Doe' });

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
            expect.arrayContaining([expect.stringContaining('email')])
        );
    });

    it('should return 400 when email format is invalid', async () => {
        const res = await request(app)
            .post('/generate-cv')
            .send({ name: 'John Doe', email: 'not-an-email' });

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
            expect.arrayContaining([expect.stringContaining('valid email')])
        );
    });

    it('should return 400 when both name and email are missing', async () => {
        const res = await request(app)
            .post('/generate-cv')
            .send({});

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.errors.length).toBe(2);
    });

    it('should return a CV object with only required fields', async () => {
        const res = await request(app)
            .post('/generate-cv')
            .send({ name: 'Jane Doe', email: 'jane@example.com' });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.cv).toMatchObject({
            name: 'Jane Doe',
            contact: { email: 'jane@example.com' },
            title: '',
            skills: [],
            experience: []
        });
        expect(res.body.cv.generatedAt).toBeDefined();
    });

    it('should return a full CV object with all optional fields', async () => {
        const payload = {
            name: 'John Doe',
            title: 'Software Engineer',
            email: 'john@example.com',
            skills: ['JavaScript', 'Node.js', 'React'],
            experience: [
                {
                    company: 'Acme Corp',
                    role: 'Backend Developer',
                    duration: '2 years',
                    description: 'Built APIs and microservices.'
                }
            ]
        };

        const res = await request(app)
            .post('/generate-cv')
            .send(payload);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.cv).toMatchObject({
            name: 'John Doe',
            title: 'Software Engineer',
            contact: { email: 'john@example.com' },
            skills: ['JavaScript', 'Node.js', 'React'],
            experience: [
                {
                    company: 'Acme Corp',
                    role: 'Backend Developer',
                    duration: '2 years',
                    description: 'Built APIs and microservices.'
                }
            ]
        });
    });

    it('should accept skills as a comma-separated string', async () => {
        const res = await request(app)
            .post('/generate-cv')
            .send({
                name: 'Jane',
                email: 'jane@example.com',
                skills: 'Python, Django, SQL'
            });

        expect(res.status).toBe(200);
        expect(res.body.cv.skills).toEqual(['Python', 'Django', 'SQL']);
    });

    it('should trim whitespace from name and email', async () => {
        const res = await request(app)
            .post('/generate-cv')
            .send({ name: '  Alice  ', email: '  alice@example.com  ' });

        expect(res.status).toBe(200);
        expect(res.body.cv.name).toBe('Alice');
        expect(res.body.cv.contact.email).toBe('alice@example.com');
    });
});
