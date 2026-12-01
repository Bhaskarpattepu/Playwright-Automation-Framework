import { test, expect } from '../../../fixtures/api.fixture';
import { endpoints } from '../../../constants/endpoints';
import { ApiHelper } from '../../../utils/ApiHelper';
import {
  getFirstCustomerAccountId,
  getCustomerAccountIds,
  getUnmatchedTransactionAmount,
} from '../../../utils/ApiTestData';
import { users } from '../../../config/testUsers';

test('follows customer to account to transaction history @regression', async ({ api }) => {
  const customerId = users.validUser.customerId;
  const helper = new ApiHelper(api);
  const accountId = await getFirstCustomerAccountId(api, customerId);

  const accountResponse = await helper.get(`${endpoints.accounts}/${accountId}`);
  const accountXml = await accountResponse.text();
  expect(accountXml).toContain(`<id>${accountId}</id>`);
  expect(accountXml).toContain(`<customerId>${customerId}</customerId>`);

  const transactionsResponse = await helper.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}`,
  );
  const transactionsXml = await transactionsResponse.text();
  expect(transactionsXml).toContain('<transactions>');
});

test('returns no transactions for an unmatched amount after resolving a customer account @regression', async ({
  api,
}) => {
  const customerId = users.validUser.customerId;
  const helper = new ApiHelper(api);
  const accountId = await getFirstCustomerAccountId(api, customerId);
  const historyResponse = await helper.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}`,
  );
  const amount = getUnmatchedTransactionAmount(await historyResponse.text());

  const response = await helper.get(
    `${endpoints.accounts}/${accountId}/${endpoints.transactions}/amount/${amount}`,
  );
  const transactionsXml = await response.text();
  expect(transactionsXml).toContain('<transactions>');
  expect(transactionsXml).not.toMatch(/<transaction>/);
});

test('keeps each customer account transaction history scoped to that account @regression', async ({
  api,
}) => {
  const customerId = users.validUser.customerId;
  const helper = new ApiHelper(api);
  const accountIds = await getCustomerAccountIds(api, customerId);
  expect(new Set(accountIds).size).toBe(accountIds.length);

  for (const accountId of accountIds) {
    const response = await helper.get(
      `${endpoints.accounts}/${accountId}/${endpoints.transactions}`,
    );
    const transactionsXml = await response.text();
    expect(transactionsXml).toContain('<transactions>');

    const transactionRecords = transactionsXml.match(/<transaction>[\s\S]*?<\/transaction>/g) ?? [];
    for (const transaction of transactionRecords) {
      expect(transaction).toContain(`<accountId>${accountId}</accountId>`);
    }
  }
});
