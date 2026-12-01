import { randomInt } from 'node:crypto';
import { APIRequestContext } from '@playwright/test';
import { endpoints } from '../constants/endpoints';

export async function getCustomerAccountIds(
  api: APIRequestContext,
  customerId: string,
): Promise<string[]> {
  const path = `${endpoints.customers}/${customerId}/accounts`;
  const response = await api.get(path);
  if (!response.ok()) {
    throw new Error(`GET ${path} failed with ${response.status()}: ${await response.text()}`);
  }

  const xml = await response.text();
  const accounts = xml.match(/<account>[\s\S]*?<\/account>/g) ?? [];
  const accountIds = accounts
    .map((account) => account.match(/<id>(\d+)<\/id>/)?.[1])
    .filter((accountId): accountId is string => accountId !== undefined);

  if (accountIds.length === 0) {
    throw new Error(`Customer ${customerId} has no accounts to verify`);
  }

  return accountIds;
}

export async function getFirstCustomerAccountId(
  api: APIRequestContext,
  customerId: string,
): Promise<string> {
  const [accountId] = await getCustomerAccountIds(api, customerId);
  return accountId;
}

export async function getMissingNumericId(
  api: APIRequestContext,
  pathForId: (id: string) => string,
): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = String(randomInt(100_000_000, 1_000_000_000));
    const path = pathForId(candidate);
    const response = await api.get(path);
    if (response.status() === 400) {
      return candidate;
    }
    if (!response.ok()) {
      throw new Error(`GET ${path} returned ${response.status()}: ${await response.text()}`);
    }
  }

  throw new Error('Could not generate an unused numeric ID after five attempts');
}

export function getUnmatchedTransactionAmount(transactionsXml: string): string {
  const amounts = Array.from(
    transactionsXml.matchAll(/<amount>(-?\d+(?:\.\d+)?)<\/amount>/g),
    (match) => Number(match[1]),
  );
  const knownAmounts = new Set(amounts.map((amount) => amount.toFixed(2)));
  let candidate = Math.ceil(Math.max(0, ...amounts.map(Math.abs))) + 1;

  while (knownAmounts.has(candidate.toFixed(2))) {
    candidate += 1;
  }

  return candidate.toFixed(2);
}
