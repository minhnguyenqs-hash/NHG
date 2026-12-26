import type { VercelRequest, VercelResponse } from '@vercel/node';
import { list, put } from '@vercel/blob';

export const config = {
  api: {
    bodyParser: false
  }
};

type PrivateBlobPutOptions = Parameters<typeof put>[2] & {
  mode: 'private';
  access: 'private' | 'public';
};

async function readRawBody(req: VercelRequest): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

function sanitizeFilename(rawName: string): string {
  return rawName.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Filename, X-Source, X-Webhook-Secret'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Optional webhook secret check when configured in Vercel environment
  const configuredSecret = process.env.WEBHOOK_SECRET;
  if (configuredSecret) {
    const authHeader = req.headers.authorization;
    const secretHeader = req.headers['x-webhook-secret'];
    const token =
      typeof secretHeader === 'string'
        ? secretHeader
        : typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : '';
    if (token !== configuredSecret) {
      res.status(401).json({
        ok: false,
        error: 'Unauthorized: Invalid webhook secret token.'
      });
      return;
    }
  }

  try {
    if (req.method === 'GET') {
      const result = await list({
        prefix: 'bluemarq-sync/',
        limit: 20
      });

      res.status(200).json({
        ok: true,
        mode: 'private',
        pulledAt: new Date().toISOString(),
        count: result.blobs.length,
        blobs: result.blobs.map((b) => ({
          pathname: b.pathname,
          size: b.size,
          uploadedAt: b.uploadedAt
        }))
      });
      return;
    }

    if (req.method === 'POST') {
      const contentType = String(
        req.headers['content-type'] ?? 'application/octet-stream'
      ).toLowerCase();
      const source = String(req.headers['x-source'] ?? 'power-automate');
      const rawBuffer = await readRawBody(req);

      if (!rawBuffer.length) {
        res.status(400).json({
          ok: false,
          error: 'Empty payload received. Expected binary Excel (.xlsx) buffer or JSON body.'
        });
        return;
      }

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const isJson = contentType.includes('application/json');
      const isExcel =
        contentType.includes('spreadsheetml') ||
        contentType.includes('ms-excel') ||
        contentType.includes('octet-stream');

      let recordCount = 0;
      let extension = 'bin';

      if (isJson) {
        extension = 'json';
        try {
          const parsed: unknown = JSON.parse(rawBuffer.toString('utf-8'));
          if (Array.isArray(parsed)) {
            recordCount = parsed.length;
          } else if (parsed && typeof parsed === 'object') {
            const obj = parsed as Record<string, unknown>;
            if (Array.isArray(obj.records)) recordCount = obj.records.length;
            else if (Array.isArray(obj.packages)) recordCount = obj.packages.length;
            else recordCount = 1;
          }
        } catch {
          res.status(400).json({
            ok: false,
            error: 'Invalid JSON body.'
          });
          return;
        }
      } else if (isExcel) {
        extension = 'xlsx';
      }

      const headerFilename =
        typeof req.headers['x-filename'] === 'string' && req.headers['x-filename'].trim()
          ? sanitizeFilename(req.headers['x-filename'].trim())
          : `sync-${timestamp}.${extension}`;

      const pathname = `bluemarq-sync/${timestamp}-${headerFilename}`;

      const putOptions = {
        access: 'private',
        mode: 'private',
        contentType: isJson
          ? 'application/json'
          : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        addRandomSuffix: true
      } as unknown as PrivateBlobPutOptions;

      const blob = await put(pathname, rawBuffer, putOptions);

      res.status(200).json({
        ok: true,
        mode: 'private',
        syncId: `sync-${Date.now()}`,
        source,
        pathname: blob.pathname,
        contentType: blob.contentType,
        size: rawBuffer.length,
        recordCount,
        receivedAt: new Date().toISOString()
      });
      return;
    }

    res.status(405).json({
      ok: false,
      error: `Method ${req.method} Not Allowed`
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Internal Vercel Blob sync error';
    res.status(500).json({
      ok: false,
      error: message
    });
  }
}
