import type { Instrumentation } from 'next';

function sliceString(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  return value.slice(0, max);
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context
) => {
  const message =
    error instanceof Error ? error.message : String(error ?? 'Error desconocido');
  const stack = error instanceof Error ? error.stack : undefined;
  const digest =
    typeof error === 'object' && error !== null && 'digest' in error
      ? String((error as { digest?: unknown }).digest ?? '')
      : undefined;

  const report = {
    source: 'server',
    message: sliceString(message, 1000) ?? 'Error desconocido',
    stack: sliceString(stack, 4000),
    digest: sliceString(digest, 200),
    path: sliceString(request.path, 500),
    method: request.method,
    routerKind: context.routerKind,
    routePath: sliceString(context.routePath, 300),
    routeType: context.routeType,
    receivedAt: new Date().toISOString(),
  };

  console.error('[error-report]', JSON.stringify(report));

  const webhook = process.env.ERROR_REPORTING_WEBHOOK_URL;
  if (webhook) {
    try {
      await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(report),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      // No volvemos a lanzar errores desde el reporter.
    }
  }
};
