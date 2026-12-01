import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import userData from '../data/users.json';

interface RegisteredTestUser {
  customerId: string;
  firstName: string;
  lastName: string;
  username: string;
  password: string;
}

function isRegisteredTestUser(value: unknown): value is RegisteredTestUser {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const user = value as Record<string, unknown>;
  return (
    typeof user.customerId === 'string' &&
    typeof user.firstName === 'string' &&
    typeof user.lastName === 'string' &&
    typeof user.username === 'string' &&
    typeof user.password === 'string'
  );
}

const registeredUserPath = resolve(__dirname, '../auth/storageStates/test-user.json');

function loadRegisteredTestUser(): RegisteredTestUser {
  if (!existsSync(registeredUserPath)) {
    throw new Error(
      'Dedicated test user data is missing. Run the Playwright setup project before tests.',
    );
  }

  const parsed: unknown = JSON.parse(readFileSync(registeredUserPath, 'utf8'));
  if (!isRegisteredTestUser(parsed)) {
    throw new Error(`Dedicated test user data at ${registeredUserPath} is invalid.`);
  }
  return parsed;
}

export const users = {
  get validUser(): RegisteredTestUser {
    return loadRegisteredTestUser();
  },
  invalidUser: userData.invalidUser,
};
