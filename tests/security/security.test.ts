import request from 'supertest';
import { createApp } from '../../src/app';
import { registerAndLogin, authHeader } from '../helpers';

const app = createApp();

describe('Security', () => {
  it('rejects profile access with no token', async () => {
    const res = await request(app).get('/api/profile').expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects profile access with an invalid/garbage JWT', async () => {
    const res = await request(app)
      .get('/api/profile')
      .set('Authorization', 'Bearer not-a-real-token')
      .expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('never leaks user A\'s profile data to user B', async () => {
    const userA = await registerAndLogin(app);
    await request(app)
      .post('/api/profile/experiences')
      .set(authHeader(userA.token))
      .send({ company: 'Secret Corp', title: 'Spy', startDate: '2020-01' })
      .expect(201);

    const userB = await registerAndLogin(app);
    const res = await request(app).get('/api/profile').set(authHeader(userB.token)).expect(200);

    expect(res.body.data.profile.experiences).toEqual([]);
    const bodyStr = JSON.stringify(res.body);
    expect(bodyStr).not.toContain('Secret Corp');
  });

  it('rejects a request with an invalid body shape', async () => {
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .put('/api/profile')
      .set(authHeader(token))
      .send({ firstName: 123 })
      .expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rate limits repeated auth attempts', async () => {
    const attempts = Array.from({ length: 25 }, (_, i) =>
      request(app)
        .post('/api/auth/login')
        .send({ email: `nobody-${i}@example.com`, password: 'wrongpassword' })
    );

    const responses = await Promise.all(attempts);
    const rateLimited = responses.some((r) => r.status === 429);
    expect(rateLimited).toBe(true);
  }, 20000);
});
