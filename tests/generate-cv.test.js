const request = require('supertest');
const app = require('../server');

describe('POST /generate-cv', () => {
  describe('Validation', () => {
    it('should return 400 when name is missing', async () => {
      const res = await request(app)
        .post('/generate-cv')
        .send({ email: 'john@example.com' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors).toContain('name is required');
    });

    it('should return 400 when email is missing', async () => {
      const res = await request(app)
        .post('/generate-cv')
        .send({ name: 'John Doe' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors).toContain('email is required');
    });

    it('should return 400 when both name and email are missing', async () => {
      const res = await request(app)
        .post('/generate-cv')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors.length).toBe(2);
    });

    it('should return 400 when email format is invalid', async () => {
      const res = await request(app)
        .post('/generate-cv')
        .send({ name: 'John Doe', email: 'not-an-email' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors).toContain('email must be a valid email address');
    });

    it('should return 400 when name is empty string', async () => {
      const res = await request(app)
        .post('/generate-cv')
        .send({ name: '   ', email: 'john@example.com' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Successful CV generation', () => {
    it('should generate a CV with only required fields', async () => {
      const res = await request(app)
        .post('/generate-cv')
        .send({ name: 'John Doe', email: 'john@example.com' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.cv).toBeDefined();
      expect(res.body.cv.name).toBe('John Doe');
      expect(res.body.cv.email).toBe('john@example.com');
      expect(res.body.cv.title).toBe('');
      expect(res.body.cv.skills).toEqual([]);
      expect(res.body.cv.experience).toEqual([]);
      expect(res.body.cv.generatedAt).toBeDefined();
    });

    it('should generate a full CV with all optional fields', async () => {
      const payload = {
        name: 'Jane Smith',
        title: 'Software Engineer',
        email: 'jane@example.com',
        skills: ['JavaScript', 'Node.js', 'React'],
        experience: [
          {
            company: 'Acme Corp',
            role: 'Senior Developer',
            startDate: '2020-01',
            endDate: '2023-06',
            description: 'Built scalable APIs',
          },
        ],
      };

      const res = await request(app)
        .post('/generate-cv')
        .send(payload);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      const cv = res.body.cv;
      expect(cv.name).toBe('Jane Smith');
      expect(cv.title).toBe('Software Engineer');
      expect(cv.email).toBe('jane@example.com');
      expect(cv.skills).toEqual(['JavaScript', 'Node.js', 'React']);
      expect(cv.experience).toHaveLength(1);
      expect(cv.experience[0].company).toBe('Acme Corp');
      expect(cv.experience[0].role).toBe('Senior Developer');
    });

    it('should trim whitespace from name and email', async () => {
      const res = await request(app)
        .post('/generate-cv')
        .send({ name: '  John Doe  ', email: '  john@example.com  ' });

      expect(res.status).toBe(200);
      expect(res.body.cv.name).toBe('John Doe');
      expect(res.body.cv.email).toBe('john@example.com');
    });

    it('should include generatedAt timestamp in ISO format', async () => {
      const res = await request(app)
        .post('/generate-cv')
        .send({ name: 'John Doe', email: 'john@example.com' });

      expect(res.status).toBe(200);
      const generatedAt = res.body.cv.generatedAt;
      expect(new Date(generatedAt).toISOString()).toBe(generatedAt);
    });

    it('should filter out invalid skills (non-strings)', async () => {
      const res = await request(app)
        .post('/generate-cv')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          skills: ['JavaScript', 123, null, 'Python'],
        });

      expect(res.status).toBe(200);
      expect(res.body.cv.skills).toEqual(['JavaScript', 'Python']);
    });
  });
});
