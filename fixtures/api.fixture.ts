import { APIRequestContext, request, test as base } from '@playwright/test';
import { getEnvironment } from '../config/environments';

export const test = base.extend<{ api: APIRequestContext }>({
  api: async ({}, use) => {
    const api = await request.newContext({
      baseURL: getEnvironment().apiBaseUrl,
      extraHTTPHeaders: { Accept: 'application/xml' },
    });
    try {
      await use(api);
    } finally {
      await api.dispose();
    }
  },
});

export { expect } from '@playwright/test';
