import request from 'supertest';

const mockCreate = jest.fn();

jest.mock('../../src/config/openai', () => ({
  openaiClient: { chat: { completions: { create: (...args: unknown[]) => mockCreate(...args) } } },
  OPENAI_MODEL: 'gpt-4o-mini-test',
}));

import { createApp } from '../../src/app';
import { registerAndLogin, authHeader } from '../helpers';

const app = createApp();

function mockOpenAiResponse(content: object): void {
  mockCreate.mockResolvedValueOnce({
    choices: [{ message: { content: JSON.stringify(content) } }],
  });
}

describe('AI module', () => {
  beforeEach(() => {
    mockCreate.mockReset();
  });

  it('generates headline options from a valid AI response', async () => {
    const { token } = await registerAndLogin(app);
    await request(app)
      .put('/api/profile')
      .set(authHeader(token))
      .send({ firstName: 'Ada', lastName: 'Lovelace' })
      .expect(200);

    mockOpenAiResponse({
      headlineOptions: ['Software Engineer | Node.js | TypeScript', 'Backend Developer | APIs'],
    });

    const res = await request(app)
      .post('/api/ai/headline')
      .set(authHeader(token))
      .send({ currentTitle: 'Software Engineer' })
      .expect(200);

    expect(res.body.data.headlineOptions).toHaveLength(2);
    expect(res.body.data.profile.aiSuggestions.headlineOptions).toHaveLength(2);
  });

  it('returns AI_GENERATION_FAILED when the model reports insufficient_information', async () => {
    const { token } = await registerAndLogin(app);
    mockOpenAiResponse({ about: 'insufficient_information' });

    const res = await request(app).post('/api/ai/about').set(authHeader(token)).expect(502);
    expect(res.body.error.code).toBe('AI_GENERATION_FAILED');
  });

  it('returns AI_GENERATION_FAILED when the model returns malformed JSON', async () => {
    const { token } = await registerAndLogin(app);
    mockCreate.mockResolvedValueOnce({ choices: [{ message: { content: 'not json at all' } }] });

    const res = await request(app).post('/api/ai/about').set(authHeader(token)).expect(502);
    expect(res.body.error.code).toBe('AI_GENERATION_FAILED');
  });

  it('returns AI_GENERATION_FAILED when the response fails schema validation', async () => {
    const { token } = await registerAndLogin(app);
    mockOpenAiResponse({ unexpectedField: true });

    const res = await request(app).post('/api/ai/about').set(authHeader(token)).expect(502);
    expect(res.body.error.code).toBe('AI_GENERATION_FAILED');
  });

  it('classifies experience skills into demonstrated/related/potential/considerLearning tiers', async () => {
    const { token } = await registerAndLogin(app);
    const add = await request(app)
      .post('/api/profile/experiences')
      .set(authHeader(token))
      .send({
        company: 'ABC Technologies',
        title: 'Backend Developer',
        startDate: '2025-01',
        responsibilities: 'Built REST APIs using Node.js and Express',
        technologies: ['Node.js', 'Express', 'MongoDB'],
      })
      .expect(201);
    const experienceId = add.body.data.profile.experiences[0]._id;

    mockOpenAiResponse({
      description: '• Developed REST APIs using Node.js and Express',
      skills: {
        demonstrated: ['Node.js', 'Express.js', 'MongoDB'],
        related: ['Backend Development', 'API Design'],
        potential: ['Microservices'],
        considerLearning: ['Docker', 'Redis'],
      },
    });

    const res = await request(app)
      .post(`/api/ai/experience/${experienceId}`)
      .set(authHeader(token))
      .expect(200);

    expect(res.body.data.skills.demonstrated).toContain('Node.js');
    expect(res.body.data.skills.considerLearning).toContain('Docker');
    expect(res.body.data.skills.considerLearning).not.toContain('Node.js');
  });

  it('rejects AI requests for a resource owned by a different user', async () => {
    const userA = await registerAndLogin(app);
    const add = await request(app)
      .post('/api/profile/experiences')
      .set(authHeader(userA.token))
      .send({ company: 'ABC', title: 'Engineer', startDate: '2025-01' })
      .expect(201);
    const experienceId = add.body.data.profile.experiences[0]._id;

    const userB = await registerAndLogin(app);
    await request(app)
      .post(`/api/ai/experience/${experienceId}`)
      .set(authHeader(userB.token))
      .expect(404);
  });
});
