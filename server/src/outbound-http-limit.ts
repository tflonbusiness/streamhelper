import type { Server } from 'node:http';

export const HTTP_TIMEOUT_MS = 60_000;

const OUTBOUND_HTTP_TIMEOUT_MS = HTTP_TIMEOUT_MS;

const nativeFetch = globalThis.fetch.bind(globalThis);

globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const timeout = AbortSignal.timeout(OUTBOUND_HTTP_TIMEOUT_MS);
  const signal = init?.signal
    ? AbortSignal.any([init.signal, timeout])
    : timeout;
  return nativeFetch(input, { ...init, signal });
};

export function applyInboundHttpLimit(server: Server): void {
  server.requestTimeout = HTTP_TIMEOUT_MS;
  server.headersTimeout = HTTP_TIMEOUT_MS;
  server.setTimeout(HTTP_TIMEOUT_MS);
}
