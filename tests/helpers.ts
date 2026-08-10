import type { Express } from 'express';
import request from 'supertest';

export async function registerAndLogin(
  app: Express,
  overrides: Partial<{ name: string; email: string; password: string }> = {}
): Promise<{ token: string; userId: string; email: string }> {
  const user = {
    name: overrides.name ?? 'Test User',
    email: overrides.email ?? `test-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`,
    password: overrides.password ?? 'password123',
  };

  const res = await request(app).post('/api/auth/register').send(user).expect(201);
  return { token: res.body.data.token as string, userId: res.body.data.user.id as string, email: user.email };
}

export function authHeader(token: string): { Authorization: string } {
  return { Authorization: `Bearer ${token}` };
}
