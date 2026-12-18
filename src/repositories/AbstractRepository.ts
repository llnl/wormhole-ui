import m from 'mithril';
import { redirectToLogin } from '../login';
import * as v from '../validate';

const REQUEST_TIMEOUT_MS = 15_000;

interface ApiError {
  response?: {
    detail?: string | ({ msg?: string } | string)[];
    message?: string;
  };
  message?: string;
  status?: number;
}

/** An error response from the API. */
export class HttpError extends Error {
  public constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

export abstract class AbstractRepository {
  protected constructor(
    private readonly service: string,
    private readonly basePath: () => string
  ) {}

  private url(route: string): string {
    return `${this.basePath()}${route}`;
  }

  private normalizeError(error: unknown): Error {
    const err = error as ApiError | undefined;
    const detail = err?.response?.detail;

    if (typeof detail === 'string') {
      return new Error(detail);
    }
    if (Array.isArray(detail)) {
      const messages = detail
        .map((d) => (typeof d === 'string' ? d : (d.msg ?? JSON.stringify(d))))
        .filter((msg) => msg.length > 0);
      return new Error(
        messages.length > 0
          ? messages.join(', ')
          : 'An unexpected error occurred.'
      );
    }
    if (err?.response?.message) {
      return new Error(err.response.message);
    }
    if (err?.message && err.message !== '[object Object]') {
      return new Error(err.message);
    }
    return new Error('An unexpected error occurred.');
  }

  private async request<T>(
    method: string,
    route: string,
    parser: v.Parser<T>,
    { params, ...init }: RequestInit & { params?: m.Params } = {}
  ): Promise<T> {
    const query = params === undefined ? '' : m.buildQueryString(params);
    const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(
        query ? `${this.url(route)}?${query}` : this.url(route),
        { ...init, method, redirect: 'manual', signal }
      );
      if (response.type === 'opaqueredirect') {
        return await redirectToLogin();
      }

      const text = await response.text();
      if (!response.ok) {
        throw Object.assign(new Error(text), {
          response: parseJson(text),
          status: response.status,
        });
      }
      return parser(v.json(text), '');
    } catch (error: unknown) {
      if (signal.aborted) {
        throw new Error(
          `No response from ${this.service} within ${String(REQUEST_TIMEOUT_MS / 1000)} seconds.`,
          { cause: error }
        );
      }
      if (error instanceof v.ShapeError) {
        throw new Error(
          `Unexpected response from ${this.service} (${error.message}).`,
          { cause: error }
        );
      }
      const normalized = this.normalizeError(error);
      const status = (error as ApiError | undefined)?.status;
      throw status === undefined
        ? normalized
        : new HttpError(normalized.message, status);
    } finally {
      m.redraw();
    }
  }

  protected get<T>(
    route: string,
    parser: v.Parser<T>,
    params?: m.Params
  ): Promise<T> {
    return this.request('GET', route, parser, { params });
  }

  protected post<T>(
    route: string,
    parser: v.Parser<T>,
    data: Record<string, string>
  ): Promise<T> {
    return this.request('POST', route, parser, {
      body: new URLSearchParams(data),
    });
  }

  protected async delete(route: string, params?: m.Params): Promise<void> {
    await this.request('DELETE', route, v.ignored, { params });
  }

  protected async patch(
    route: string,
    data: Record<string, unknown>
  ): Promise<void> {
    await this.request('PATCH', route, v.ignored, {
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
