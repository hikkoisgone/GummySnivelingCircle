import {
  CreateLicenceShareBody,
  CreateLicenceShareResponse,
  RevokeLicenceShareParams,
  ViewLicenceShareParams,
  type LicenceShareField,
  type LicenceShareFieldKey,
} from '@workspace/api-zod';
import { randomBytes } from 'node:crypto';
import { Router, type IRouter, type Response } from 'express';

const router: IRouter = Router();
const SHARE_TTL_MS = 120_000;
const shares = new Map<string, { fields: LicenceShareField[]; expiresAt: number }>();

const FIELD_LABELS: Record<LicenceShareFieldKey, string> = {
  fullName: 'Full name',
  dateOfBirth: 'Date of birth',
  address: 'Address',
  licenceNumber: 'Licence number',
  licenceType: 'Licence type',
  licenceIssueDate: 'Issue date',
  licenceExpiryDate: 'Expiry date',
  demeritPoints: 'Demerit points',
  demeritLimit: 'Demerit point limit',
};

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

function applyPrivateResponseHeaders(res: Response) {
  res.set({
    'Cache-Control': 'no-store, private',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
  });
}

function renderPage(title: string, content: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex,nofollow,noarchive">
    <title>${escapeHtml(title)}</title>
    <style>
      * { box-sizing: border-box; }
      body { margin: 0; background: #eef3f4; color: #17272f; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
      main { width: min(100% - 32px, 520px); margin: 40px auto; }
      article { padding: 26px; border: 1px solid #d9e3e5; border-radius: 18px; background: #fff; }
      h1 { margin: 0 0 20px; color: #102d4a; font-size: 24px; line-height: 1.2; }
      dl { margin: 0; }
      .detail { padding: 15px 0; border-top: 1px solid #e4ebed; }
      dt { margin-bottom: 5px; color: #65747b; font-size: 12px; }
      dd { margin: 0; font-size: 16px; line-height: 1.45; overflow-wrap: anywhere; }
      .notice { margin: 18px 0 0; padding: 13px 14px; border-radius: 12px; background: #f7f8f7; color: #65747b; font-size: 13px; line-height: 1.5; }
      .empty { color: #65747b; font-size: 15px; line-height: 1.5; }
      @media (max-width: 480px) { main { margin: 18px auto; } article { padding: 21px; } }
    </style>
  </head>
  <body><main><article>${content}</article></main></body>
</html>`;
}

function renderShare(fields: LicenceShareField[]): string {
  const details = fields
    .map(({ key, value }) => `<div class="detail"><dt>${FIELD_LABELS[key]}</dt><dd>${escapeHtml(value)}</dd></div>`)
    .join('');

  return renderPage(
    'Shared profile details',
    `<h1>Shared profile details</h1><dl>${details}</dl><p class="notice">These details were shared from the app and have not been independently verified.</p>`,
  );
}

function renderUnavailable(message: string): string {
  return renderPage(
    'Sharing link unavailable',
    `<h1>Sharing link unavailable</h1><p class="empty">${escapeHtml(message)}</p>`,
  );
}

function removeExpiredShares(now: number) {
  for (const [token, share] of shares) {
    if (share.expiresAt <= now) shares.delete(token);
  }
}

router.post('/shares', (req, res): void => {
  const parsed = CreateLicenceShareBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Choose one or more valid profile details to share.' });
    return;
  }

  const keys = parsed.data.fields.map(({ key }) => key);
  if (new Set(keys).size !== keys.length) {
    res.status(400).json({ error: 'Each profile detail can only be shared once.' });
    return;
  }

  const now = Date.now();
  removeExpiredShares(now);

  const token = randomBytes(32).toString('base64url');
  const expiresAt = now + SHARE_TTL_MS;
  shares.set(token, {
    fields: parsed.data.fields.map(({ key, value }) => ({ key, value })),
    expiresAt,
  });

  applyPrivateResponseHeaders(res);
  res.status(201).json(
    CreateLicenceShareResponse.parse({
      token,
      expiresAt: new Date(expiresAt),
    }),
  );
});

router.delete('/shares/:token', (req, res): void => {
  const parsed = RevokeLicenceShareParams.safeParse(req.params);
  applyPrivateResponseHeaders(res);
  if (!parsed.success) {
    res.status(404).type('html').send(renderUnavailable('This sharing link is not available.'));
    return;
  }

  shares.delete(parsed.data.token);
  res.sendStatus(204);
});

router.get('/shares/:token', (req, res): void => {
  const parsed = ViewLicenceShareParams.safeParse(req.params);
  if (!parsed.success) {
    applyPrivateResponseHeaders(res);
    res.status(404).type('html').send(renderUnavailable('This sharing link is not available.'));
    return;
  }

  const share = shares.get(parsed.data.token);
  if (!share) {
    applyPrivateResponseHeaders(res);
    res.status(404).type('html').send(renderUnavailable('This sharing link is not available.'));
    return;
  }

  if (share.expiresAt <= Date.now()) {
    shares.delete(parsed.data.token);
    applyPrivateResponseHeaders(res);
    res.status(410).type('html').send(renderUnavailable('This sharing link has expired. Ask the person to create a new code.'));
    return;
  }

  applyPrivateResponseHeaders(res);
  res.status(200).type('html').send(renderShare(share.fields));
});

export default router;
