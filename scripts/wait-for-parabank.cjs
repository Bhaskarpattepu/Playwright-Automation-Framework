require('dotenv/config');

const baseUrl = (process.env.UI_BASE_URL || 'http://127.0.0.1:8080/parabank').replace(/\/+$/, '');
const healthUrl = `${baseUrl}/index.htm`;
const apiBaseUrl = (
  process.env.API_BASE_URL || 'http://127.0.0.1:8080/parabank/services/bank'
).replace(/\/+$/, '');
const apiHealthUrl = `${apiBaseUrl}/customers/0`;
const timeoutMs = 120_000;
const pollIntervalMs = 1_500;
const deadline = Date.now() + timeoutMs;
let lastFailure = 'No response received.';

async function waitForApplication() {
  while (Date.now() < deadline) {
    try {
      const response = await fetch(healthUrl, { signal: AbortSignal.timeout(5_000) });
      if (response.ok) {
        const apiResponse = await fetch(apiHealthUrl, { signal: AbortSignal.timeout(5_000) });
        if (!apiResponse.ok && apiResponse.status !== 400) {
          lastFailure = `HTTP ${apiResponse.status} from ${apiHealthUrl}`;
          await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
          continue;
        }
        console.log(`ParaBank is ready at ${baseUrl}`);
        return;
      }
      lastFailure = `HTTP ${response.status} from ${healthUrl}`;
    } catch (error) {
      lastFailure = error instanceof Error ? error.message : String(error);
    }

    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
  }

  throw new Error(`ParaBank did not become ready at ${baseUrl} within ${timeoutMs}ms: ${lastFailure}`);
}

waitForApplication().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
