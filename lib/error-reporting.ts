export interface ClientErrorReport {
  message: string;
  stack?: string;
  digest?: string;
  url?: string;
}

/** Envía un error del cliente al endpoint interno de observabilidad. */
export function reportClientError(
  error: unknown,
  extra?: { digest?: string }
): void {
  if (typeof window === 'undefined') return;

  const normalized =
    error instanceof Error ? error : new Error(String(error));
  const report: ClientErrorReport = {
    message: normalized.message.slice(0, 1000),
    stack: normalized.stack?.slice(0, 4000),
    digest: extra?.digest ?? (error as { digest?: string })?.digest,
    url: window.location.href.slice(0, 500),
  };

  try {
    void fetch('/api/errors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // La observabilidad nunca debe romper la interfaz.
  }
}
