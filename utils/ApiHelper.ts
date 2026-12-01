import { APIRequestContext, APIResponse, expect } from '@playwright/test';

export class ApiHelper {
  constructor(private readonly api: APIRequestContext) {}

  async get(path: string): Promise<APIResponse> {
    const response = await this.api.get(path);
    expect(response.ok(), `GET ${path} failed with ${response.status()}: ${await response.text()}`).toBeTruthy();
    return response;
  }

  async post(path: string, data: Record<string, unknown>): Promise<APIResponse> {
    const response = await this.api.post(path, { data });
    expect(response.ok(), `POST ${path} failed with ${response.status()}: ${await response.text()}`).toBeTruthy();
    return response;
  }
}
