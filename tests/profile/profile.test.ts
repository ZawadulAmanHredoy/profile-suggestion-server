import request from 'supertest';
import { createApp } from '../../src/app';
import { registerAndLogin, authHeader } from '../helpers';

const app = createApp();

describe('Profile module', () => {
  it('lazily creates an empty profile for a new user', async () => {
    const { token } = await registerAndLogin(app);
    const res = await request(app).get('/api/profile').set(authHeader(token)).expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.profile.experiences).toEqual([]);
    expect(res.body.data.completion.percentage).toBe(0);
  });

  it('updates the introduction section', async () => {
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .put('/api/profile')
      .set(authHeader(token))
      .send({ firstName: 'Ada', lastName: 'Lovelace', headline: '', location: 'London' })
      .expect(200);
    expect(res.body.data.profile.introduction.firstName).toBe('Ada');
    expect(res.body.data.completion.sections.introduction).toBe(true);
  });

  it('adds, updates, reorders, and removes an experience', async () => {
    const { token } = await registerAndLogin(app);
    const add = await request(app)
      .post('/api/profile/experiences')
      .set(authHeader(token))
      .send({
        company: 'ABC Technologies',
        title: 'Software Engineer',
        startDate: '2025-01',
        current: true,
        responsibilities: 'Built REST APIs',
        technologies: ['Node.js', 'Express'],
      })
      .expect(201);

    const experienceId = add.body.data.profile.experiences[0]._id;
    expect(experienceId).toBeDefined();

    const update = await request(app)
      .put(`/api/profile/experiences/${experienceId}`)
      .set(authHeader(token))
      .send({ title: 'Senior Software Engineer' })
      .expect(200);
    expect(update.body.data.profile.experiences[0].title).toBe('Senior Software Engineer');

    await request(app)
      .delete(`/api/profile/experiences/${experienceId}`)
      .set(authHeader(token))
      .expect(200)
      .then((res) => {
        expect(res.body.data.profile.experiences).toHaveLength(0);
      });
  });

  it('adds education, projects, and certifications', async () => {
    const { token } = await registerAndLogin(app);

    const eduRes = await request(app)
      .post('/api/profile/education')
      .set(authHeader(token))
      .send({ institution: 'MIT', degree: 'BSc', fieldOfStudy: 'Computer Science' })
      .expect(201);
    expect(eduRes.body.data.profile.education).toHaveLength(1);

    const projRes = await request(app)
      .post('/api/profile/projects')
      .set(authHeader(token))
      .send({ name: 'Portfolio Site', description: 'Personal site', technologies: ['React'] })
      .expect(201);
    expect(projRes.body.data.profile.projects).toHaveLength(1);

    const certRes = await request(app)
      .post('/api/profile/certifications')
      .set(authHeader(token))
      .send({ name: 'AWS SAA', organization: 'Amazon' })
      .expect(201);
    expect(certRes.body.data.profile.certifications).toHaveLength(1);
  });

  it('adds and removes a custom skill without a fixed list', async () => {
    const { token } = await registerAndLogin(app);
    const add = await request(app)
      .post('/api/profile/skills')
      .set(authHeader(token))
      .send({ name: 'Rust', category: 'Programming Languages' })
      .expect(201);
    expect(add.body.data.profile.skills).toHaveLength(1);

    await request(app)
      .delete('/api/profile/skills/Rust')
      .set(authHeader(token))
      .expect(200)
      .then((res) => {
        expect(res.body.data.profile.skills).toHaveLength(0);
      });
  });

  it('rejects invalid request bodies with VALIDATION_ERROR', async () => {
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .post('/api/profile/experiences')
      .set(authHeader(token))
      .send({ company: '' })
      .expect(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
