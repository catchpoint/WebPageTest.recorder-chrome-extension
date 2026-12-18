export const ENVIRONMENTS = {
  prod: { label: "Production", apiBaseUrl: "https://io.catchpoint.com/api" },
  staging: { label: "Staging", apiBaseUrl: "https://iostage.catchpoint.com/api" },
  qa: { label: "QA", apiBaseUrl: "https://ioqa.catchpoint.com/api" },
};

export const DEFAULT_ENVIRONMENT = "prod";

export const DEFAULT_DEVICE_TYPE_ID = 22; // Desktop Chrome

export class CatchpointApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function errorMessageFor(status, body) {
  if (status === 401) {
    return "API key invalid or expired.";
  }
  if (status === 403) {
    return "Access denied. Check that your API key is allowed from this IP address and has WebPageTest access.";
  }
  const apiMessage = body?.errors?.find((e) => e?.message)?.message;
  return apiMessage || `Request failed (HTTP ${status}).`;
}

async function request(environment, apiKey, method, path, payload) {
  const { apiBaseUrl } = ENVIRONMENTS[environment];
  const headers = { Authorization: `Bearer ${apiKey}` };
  if (payload !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers,
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });

  let body = null;
  try {
    body = await response.json();
  } catch {
    // 403 from IP allowlisting has an empty body.
  }

  if (!response.ok || body?.errors?.length) {
    throw new CatchpointApiError(errorMessageFor(response.status, body), response.status);
  }
  return body?.data;
}

export async function submitScriptedTest(environment, apiKey, test) {
  const data = await request(environment, apiKey, "POST", "/v4.0/webpagetest/test", test);
  return data.id;
}

export function firstNavigateUrl(script) {
  const match = /^navigate\s+(\S+)/m.exec(script ?? "");
  return match ? match[1] : null;
}
