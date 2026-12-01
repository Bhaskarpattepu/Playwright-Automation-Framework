import { randomInt, randomUUID } from 'node:crypto';

export class DataFactory {
  static uniqueUsername(prefix = 'pw'): string {
    return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
  }

  static registrationUser(username = this.uniqueUsername()): Record<string, string> {
    const ssnDigits = String(randomInt(100_000_000, 1_000_000_000));
    return {
      firstName: 'Playwright',
      lastName: 'Tester',
      'address.street': '100 Test Street',
      'address.city': 'Boston',
      'address.state': 'MA',
      'address.zipCode': '02101',
      phoneNumber: '5551234567',
      ssn: `${ssnDigits.slice(0, 3)}-${ssnDigits.slice(3, 5)}-${ssnDigits.slice(5)}`,
      username,
      password: 'Password123!',
      repeatedPassword: 'Password123!',
    };
  }
}
