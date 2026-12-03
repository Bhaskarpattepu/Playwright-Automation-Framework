import { test as apiTest, expect } from './api.fixture';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountsPage } from '../pages/AccountsPage';
import { TransferFundsPage } from '../pages/TransferFundsPage';
import { BillPaymentPage } from '../pages/BillPaymentPage';




export const test = apiTest.extend<{
  loginPage: LoginPage;
  registerPage: RegisterPage;
  accountsPage: AccountsPage;
  transferFundsPage: TransferFundsPage;
  billPaymentPage: BillPaymentPage;
}>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  accountsPage: async ({ page }, use) => use(new AccountsPage(page)),
  transferFundsPage: async ({ page }, use) => use(new TransferFundsPage(page)),
  billPaymentPage: async ({ page }, use) => use(new BillPaymentPage(page)),
});

export { expect };
