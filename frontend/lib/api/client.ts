export class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

function resolveApiUrl(input: string) {
  if (/^https?:\/\//.test(input)) {
    return input;
  }

  if (typeof window !== 'undefined') {
    return input;
  }

  const baseUrl = process.env.INTERNAL_API_BASE_URL ?? process.env.API_BASE_URL ?? 'http://127.0.0.1:8080';
  return new URL(input, baseUrl).toString();
}

export async function apiRequest<T>(input: string, init?: RequestInit): Promise<T> {

  try {
    const response = await fetch(resolveApiUrl(input), {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      ...init,
    });

    const contentType = response.headers.get('content-type') ?? '';
    const payload = contentType.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
      const message = payload && typeof payload === 'object' && 'message' in payload ? String(payload.message) : `Request failed: ${response.status}`;
      throw new ApiRequestError(message, response.status);
    }

    return payload as T;
  } catch (error) {
    if (typeof window === 'undefined') {
      if (error instanceof ApiRequestError) {
        throw error;
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`SSR API request failed for ${input}: ${message}`);
    }
    throw error;
  }
}
