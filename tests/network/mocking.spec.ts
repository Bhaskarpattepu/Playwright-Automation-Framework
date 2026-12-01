import { test, expect } from '@playwright/test';
import { NetworkHelper } from '../../utils/NetworkHelper';

test('uses a mocked JSON response @smoke', async ({ page }) => {
  await NetworkHelper.mockJson(page, '**/api/accounts', [
    { id: 12345, balance: 100 },
  ]);
  await page.setContent(`
    <button id="load">Load accounts</button>
    <script>
      document.querySelector('#load').addEventListener('click', async () => {
        const response = await fetch('https://example.test/api/accounts');
        const accounts = await response.json();
        document.body.dataset.accountCount = accounts.length;
      });
    </script>
  `);
  await page.getByRole('button', { name: 'Load accounts' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-account-count', '1');
});
