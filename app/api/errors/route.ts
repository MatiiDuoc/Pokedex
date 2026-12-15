import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

function sliceString(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  return value.slice(0, max);
}

export async function POST(request: Request) {
  try {
    const contentLength = Number(request.headers.get('content-length') ?? '0');
    if (Number.isFinite(contentLength) && contentLength > 16_000) {
      return NextResponse.json({ error: 'Informe demasiado grande' }, { status: 413 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const report = {
      source: 'client',
      message: sliceString(body.message, 1000) ?? 'Error desconocido',
      stack: sliceString(body.stack, 4000),
      digest: sliceString(body.digest, 200),
      url: sliceString(body.url, 500),
      userAgent: sliceString(request.headers.get('user-agent'), 300),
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
      } catch (error) {
        console.error('No se pudo enviar el error al webhook:', error);
      }
    }

    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ error: 'Informe inválido' }, { status: 400 });
  }
}
