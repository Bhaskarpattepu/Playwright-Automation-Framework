import { Page, Route } from '@playwright/test';

export class NetworkHelper {
  static async mockJson(
    page: Page,
    urlPattern: string | RegExp,
    body: unknown,
    status = 200,
  ): Promise<void> {
    await page.route(urlPattern, async (route: Route) => {
      await route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    });
  }
}
