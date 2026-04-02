const express = require('express');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

/**
 * POST /generate-cv
 * Generates a formatted CV object from user data.
 *
 * Required fields: name, email
 * Optional fields: title, skills, experience
 */
app.post('/generate-cv', (req, res) => {
  const { name, title, email, skills, experience } = req.body;

  // Validate required fields
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim() === '') {
    errors.push('name is required');
  }

  if (!email || typeof email !== 'string' || email.trim() === '') {
    errors.push('email is required');
  } else {
    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      errors.push('email must be a valid email address');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      errors,
    });
  }

  // Build the formatted CV object
  const cv = {
    name: name.trim(),
    title: title && typeof title === 'string' ? title.trim() : '',
    email: email.trim(),
    skills: Array.isArray(skills)
      ? skills.filter((s) => typeof s === 'string' && s.trim() !== '').map((s) => s.trim())
      : [],
    experience: Array.isArray(experience)
      ? experience
          .filter((e) => e && typeof e === 'object')
          .map((e) => ({
            company: typeof e.company === 'string' ? e.company.trim() : '',
            role: typeof e.role === 'string' ? e.role.trim() : '',
            startDate: typeof e.startDate === 'string' ? e.startDate.trim() : '',
            endDate: typeof e.endDate === 'string' ? e.endDate.trim() : '',
            description: typeof e.description === 'string' ? e.description.trim() : '',
          }))
      : [],
    generatedAt: new Date().toISOString(),
  };

  return res.status(200).json({
    success: true,
    cv,
  });
});

// Start server only if not in test environment
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`CV Generation server running on port ${PORT}`);
  });
}

module.exports = app;
