import 'dotenv/config';

export type EnvironmentName = 'local' | 'remote' | 'qa' | 'staging' | 'prod';

export interface EnvironmentConfig {
  name: EnvironmentName;
  uiBaseUrl: string;
  apiBaseUrl: string;
}

const localDefaults = {
  uiBaseUrl: 'http://127.0.0.1:8080/parabank',
  apiBaseUrl: 'http://127.0.0.1:8080/parabank/services/bank',
};

function isEnvironmentName(value: string): value is EnvironmentName {
  return (
    value === 'local' ||
    value === 'remote' ||
    value === 'qa' ||
    value === 'staging' ||
    value === 'prod'
  );
}

function normalizeBaseUrl(value: string, variableName: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${variableName} must be a valid absolute URL.`);
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`${variableName} must use HTTP or HTTPS.`);
  }

  return `${url.toString().replace(/\/+$/, '')}/`;
}

export function getEnvironment(): EnvironmentConfig {
  const name = process.env.TEST_ENV?.trim() || 'local';
  if (!isEnvironmentName(name)) {
    throw new Error(`Unknown TEST_ENV "${name}". Use local, remote, staging, or prod.`);
  }

  if (name === 'prod' && process.env.ALLOW_PRODUCTION_TESTS !== 'true') {
    throw new Error(
      'Production tests are disabled. Set ALLOW_PRODUCTION_TESTS=true to opt in explicitly.',
    );
  }

  const uiBaseUrl =
    process.env.UI_BASE_URL?.trim() || (name === 'local' ? localDefaults.uiBaseUrl : '');
  const apiBaseUrl =
    process.env.API_BASE_URL?.trim() || (name === 'local' ? localDefaults.apiBaseUrl : '');

  if (!uiBaseUrl || !apiBaseUrl) {
    throw new Error(
      `UI_BASE_URL and API_BASE_URL must be set when TEST_ENV=${name}.`,
    );
  }

  return {
    name,
    uiBaseUrl: normalizeBaseUrl(uiBaseUrl, 'UI_BASE_URL'),
    apiBaseUrl: normalizeBaseUrl(apiBaseUrl, 'API_BASE_URL'),
  };
}
