export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly detail: string;
  readonly requestId: string | null;
  readonly url: string;

  constructor(init: { status: number; code: string; detail: string; requestId: string | null; url: string }) {
    super(`${init.status} ${init.code}: ${init.detail}`);
    this.name = "ApiError";
    this.status = init.status;
    this.code = init.code;
    this.detail = init.detail;
    this.requestId = init.requestId;
    this.url = init.url;
  }

  get isAuth(): boolean { return this.status === 401; }
  get isForbidden(): boolean { return this.status === 403; }
  get isTransient(): boolean { return this.status === 429 || this.status >= 500; }
}

export class ResponseParseError extends Error {
  constructor(readonly url: string, readonly status: number, readonly issues: string[]) {
    super(`Response from ${url} did not match schema: ${issues.slice(0, 3).join("; ")}`);
    this.name = "ResponseParseError";
  }
}

export class TimeoutError extends Error {
  constructor(readonly url: string, readonly timeoutMs: number) {
    super(`${url} exceeded ${timeoutMs}ms`);
    this.name = "TimeoutError";
  }
}

export class NetworkError extends Error {
  constructor(readonly url: string, override readonly cause?: unknown) {
    super(`Network failure reaching ${url}`);
    this.name = "NetworkError";
  }
}

/** Caller-initiated cancellation — the caller's own AbortSignal fired. */
export class AbortError extends Error {
  constructor(readonly url: string, override readonly cause?: unknown) {
    super(`Request to ${url} was aborted by the caller`);
    this.name = "AbortError";
  }
}
