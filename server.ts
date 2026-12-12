import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const BOX_PRICE_INR = 499;
const WATCHPAY_CREATE_ENDPOINT = 'https://api.watchpays.com/v1/create';

interface WatchPayOrderRecord {
  merchantOrderNo: string;
  orderNo?: string;
  amount: string;
  status: string;
  customerName: string;
  customerPhone: string;
  customerPincode: string;
  createdAt: string;
}

const orderStore = new Map<string, WatchPayOrderRecord>();

function buildWatchPaySignature(
  params: Record<string, string | undefined | null>,
  apiKey: string
): string {
  // Step 2: Remove empty values
  const filteredEntries = Object.entries(params).filter(
    ([, val]) => val !== undefined && val !== null && String(val).trim() !== ''
  );

  // Step 3: Sort alphabetically by ASCII key order (matches PHP ksort)
  filteredEntries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));

  // Step 4 & 5: Build query string and append API key
  let signStr = '';
  for (const [k, v] of filteredEntries) {
    signStr += `${k}=${String(v)}&`;
  }
  signStr += `key=${apiKey}`;

  // Step 6: MD5 hash -> signature
  return crypto.createHash('md5').update(signStr, 'utf8').digest('hex');
}

function isSafeHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function resolveCallbackUrl(req: express.Request): string {
  const configuredAppUrl = process.env.APP_URL?.trim();
  if (configuredAppUrl && isSafeHttpsUrl(configuredAppUrl)) {
    return `${configuredAppUrl.replace(/\/+$/, '')}/api/watchpay/callback`;
  }
  const forwardedProto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000')
    .split(',')[0]
    .trim();
  const safeProto = forwardedProto === 'http' ? 'http' : 'https';
  return `${safeProto}://${host}/api/watchpay/callback`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: false, limit: '64kb' }));

  // Create WatchPay payment order (server-side secret signing)
  app.post('/api/watchpay/create', async (req, res) => {
    try {
      const merchantId = process.env.WATCHPAY_MERCHANT_ID?.trim();
      const apiKey = process.env.WATCHPAY_API_KEY?.trim();

      if (!merchantId || !apiKey) {
        return res.status(503).json({
          success: false,
          error:
            'WatchPay setup incomplete: Please add WATCHPAY_MERCHANT_ID and WATCHPAY_API_KEY in AI Studio Settings → Secrets, then try again.',
        });
      }

      const body = req.body ?? {};
      const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
      const customerPhone = typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
      const customerPincode =
        typeof body.customerPincode === 'string' ? body.customerPincode.trim() : '';
      const customerAddress =
        typeof body.customerAddress === 'string' ? body.customerAddress.trim() : '';
      const rawBoxCount = Number(body.boxCount);

      if (
        customerName.length < 2 ||
        customerName.length > 100 ||
        !/^\d{10}$/.test(customerPhone) ||
        !/^\d{6}$/.test(customerPincode) ||
        customerAddress.length < 4 ||
        customerAddress.length > 300 ||
        !Number.isInteger(rawBoxCount) ||
        rawBoxCount !== 1
      ) {
        return res.status(400).json({
          success: false,
          error: 'Please enter valid delivery details (10-digit mobile, 6-digit pincode, address).',
        });
      }

      // Compute authoritative amount strictly on the server (always fixed Rs. 499.00 for the 5-in-1 box)
      const amount = BOX_PRICE_INR.toFixed(2);
      const uniqueSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
      const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const merchantOrderNo = `ORD${dateStamp}${uniqueSuffix}`;
      const callbackUrl = resolveCallbackUrl(req);
      const extra = `plix_${customerPhone}`;

      // Step 1-6: Generate WatchPay MD5 signature
      const signature = buildWatchPaySignature(
        {
          merchant_id: merchantId,
          amount,
          merchant_order_no: merchantOrderNo,
          callback_url: callbackUrl,
        },
        apiKey
      );

      const payload = {
        merchant_id: merchantId,
        api_key: apiKey,
        amount,
        merchant_order_no: merchantOrderNo,
        callback_url: callbackUrl,
        extra,
        signature,
      };

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      let gatewayRes: Response;
      try {
        gatewayRes = await fetch(WATCHPAY_CREATE_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }

      const rawText = await gatewayRes.text();
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        return res.status(502).json({
          success: false,
          error: 'Payment gateway returned an unexpected response. Please try again.',
        });
      }

      const nested =
        data.data && typeof data.data === 'object' ? (data.data as Record<string, unknown>) : {};
      const candidateUrl =
        data.payment_url ??
        data.pay_url ??
        data.payUrl ??
        data.url ??
        nested.payment_url ??
        nested.pay_url ??
        nested.payUrl ??
        nested.url;
      const paymentUrl = typeof candidateUrl === 'string' ? candidateUrl.trim() : '';

      if (!gatewayRes.ok || data.success === false || !paymentUrl) {
        const gatewayError =
          (typeof data.message === 'string' && data.message) ||
          (typeof data.error === 'string' && data.error) ||
          (typeof data.msg === 'string' && data.msg) ||
          'Unable to create WatchPay payment link.';
        return res.status(400).json({
          success: false,
          error: gatewayError,
        });
      }

      if (!isSafeHttpsUrl(paymentUrl)) {
        return res.status(502).json({
          success: false,
          error: 'Invalid payment redirect URL received from gateway.',
        });
      }

      const orderNo = typeof data.order_no === 'string' ? data.order_no : undefined;
      orderStore.set(merchantOrderNo, {
        merchantOrderNo,
        orderNo,
        amount,
        status: typeof data.status === 'string' ? data.status : 'created',
        customerName,
        customerPhone,
        customerPincode,
        createdAt: new Date().toISOString(),
      });

      return res.json({
        success: true,
        merchant_order_no: merchantOrderNo,
        order_no: orderNo,
        amount,
        payment_url: paymentUrl,
        status: typeof data.status === 'string' ? data.status : 'created',
      });
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      return res.status(502).json({
        success: false,
        error: isTimeout
          ? 'WatchPay gateway timed out. Please try again.'
          : 'Failed to connect to WatchPay payment gateway.',
      });
    }
  });

  // WatchPay server-to-server payment callback webhook
  app.post('/api/watchpay/callback', (req, res) => {
    const apiKey = process.env.WATCHPAY_API_KEY?.trim();
    const body = req.body ?? {};
    const merchantOrderNo =
      typeof body.merchant_order_no === 'string' ? body.merchant_order_no.trim() : '';
    const incomingSig = typeof body.signature === 'string' ? body.signature.trim().toLowerCase() : '';

    if (!merchantOrderNo) {
      return res.status(400).json({ success: false, error: 'Missing merchant_order_no' });
    }

    if (apiKey && incomingSig) {
      const verifyParams: Record<string, string> = {};
      for (const [k, v] of Object.entries(body)) {
        if (k === 'signature' || k === 'api_key') continue;
        if (v !== undefined && v !== null && String(v).trim() !== '') {
          verifyParams[k] = String(v);
        }
      }
      const expectedSig = buildWatchPaySignature(verifyParams, apiKey).toLowerCase();
      const sigBufA = Buffer.from(incomingSig, 'utf8');
      const sigBufB = Buffer.from(expectedSig, 'utf8');
      if (sigBufA.length !== sigBufB.length || !crypto.timingSafeEqual(sigBufA, sigBufB)) {
        return res.status(401).json({ success: false, error: 'Invalid signature' });
      }
    }

    const existing = orderStore.get(merchantOrderNo);
    if (existing) {
      existing.status = typeof body.status === 'string' ? body.status : 'paid';
      orderStore.set(merchantOrderNo, existing);
    }

    return res.json({ success: true });
  });

  // Order lookup endpoint for Track Order modal
  app.get('/api/orders/:orderNo', (req, res) => {
    const key = String(req.params.orderNo || '').trim().toUpperCase();
    const record = orderStore.get(key);
    if (!record) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    return res.json({
      success: true,
      order: {
        merchantOrderNo: record.merchantOrderNo,
        orderNo: record.orderNo,
        amount: record.amount,
        status: record.status,
        createdAt: record.createdAt,
      },
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PLIX server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
