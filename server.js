const http = require('http');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'development_jwt_secret_change_me';
const JWT_EXPIRES_IN = Number(process.env.JWT_EXPIRES_IN || 60 * 60);

const users = [
  {
    id: 1,
    email: 'demo@invitetest.com',
    passwordHash: hashPassword('password123'),
    name: 'Demo User'
  }
];

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function createJwt(payload, secret, expiresInSeconds) {
  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };

  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

function base64UrlEncode(value) {
  return Buffer.from(value)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  response.end(JSON.stringify(payload));
}

function parseRequestBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';

    request.on('data', (chunk) => {
      body += chunk;

      if (body.length > 1e6) {
        request.destroy();
        reject(new Error('Request body too large'));
      }
    });

    request.on('end', () => {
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

    request.on('error', reject);
  });
}

async function handleLogin(request, response) {
  let body;

  try {
    body = await parseRequestBody(request);
  } catch (error) {
    sendJson(response, 400, {
      error: error.message
    });
    return;
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    sendJson(response, 400, {
      error: 'Email and password are required'
    });
    return;
  }

  const user = users.find((candidate) => candidate.email === email);

  if (!user || user.passwordHash !== hashPassword(password)) {
    sendJson(response, 401, {
      error: 'Invalid email or password'
    });
    return;
  }

  const token = createJwt(
    {
      sub: String(user.id),
      email: user.email
    },
    JWT_SECRET,
    JWT_EXPIRES_IN
  );

  sendJson(response, 200, {
    token,
    tokenType: 'Bearer',
    expiresIn: JWT_EXPIRES_IN,
    user: {
      id: user.id,
      email: user.email,
      name: user.name
    }
  });
}

const server = http.createServer(async (request, response) => {
  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    response.end();
    return;
  }

  if (request.method === 'POST' && request.url === '/login') {
    await handleLogin(request, response);
    return;
  }

  sendJson(response, 404, {
    error: 'Not found'
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
