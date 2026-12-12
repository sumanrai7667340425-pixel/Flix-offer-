import crypto from 'node:crypto';

const BOX_PRICE_INR = 499;
const WATCHPAY_CREATE_ENDPOINT = 'https://api.watchpays.com/v1/create';

interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown> | string;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

function buildWatchPaySignature(
  params: Record<string, string | undefined | null>,
  apiKey: string
): string {
  const filteredEntries = Object.entries(params).filter(
    ([, val]) => val !== undefined && val !== null && String(val).trim() !== ''
  );
  filteredEntries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));

  let signStr = '';
  for (const [k, v] of filteredEntries) {
    signStr += `${k}=${String(v)}&`;
  }
  signStr += `key=${apiKey}`;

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

function resolveCallbackUrl(req: ApiRequest): string {
  const configuredAppUrl = process.env.APP_URL?.trim();
  if (configuredAppUrl && isSafeHttpsUrl(configuredAppUrl)) {
    return `${configuredAppUrl.replace(/\/+$/, '')}/api/watchpay/callback`;
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')}/api/watchpay/callback`;
  }
  const hostHeader = Array.isArray(req.headers['x-forwarded-host'])
    ? req.headers['x-forwarded-host'][0]
    : req.headers['x-forwarded-host'] || req.headers.host || '';
  const host = String(hostHeader).split(',')[0].trim();
  return `https://${host}/api/watchpay/callback`;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const merchantId = process.env.WATCHPAY_MERCHANT_ID?.trim();
    const apiKey = process.env.WATCHPAY_API_KEY?.trim();

    if (!merchantId || !apiKey) {
      return res.status(503).json({
        success: false,
        error:
          'WatchPay setup incomplete: Please add WATCHPAY_MERCHANT_ID and WATCHPAY_API_KEY in Environment Variables / Secrets, then redeploy.',
      });
    }

    const parsedBody: Record<string, unknown> =
      typeof req.body === 'string'
        ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
        : req.body ?? {};

    const customerName =
      typeof parsedBody.customerName === 'string' ? parsedBody.customerName.trim() : '';
    const customerPhone =
      typeof parsedBody.customerPhone === 'string' ? parsedBody.customerPhone.trim() : '';
    const customerPincode =
      typeof parsedBody.customerPincode === 'string' ? parsedBody.customerPincode.trim() : '';
    const customerAddress =
      typeof parsedBody.customerAddress === 'string' ? parsedBody.customerAddress.trim() : '';
    const rawBoxCount = Number(parsedBody.boxCount);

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

    const amount = BOX_PRICE_INR.toFixed(2);
    const uniqueSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const merchantOrderNo = `ORD${dateStamp}${uniqueSuffix}`;
    const callbackUrl = resolveCallbackUrl(req);
    const extra = `plix_${customerPhone}`;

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
      data = JSON.parse(rawText) as Record<string, unknown>;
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

    return res.status(200).json({
      success: true,
      merchant_order_no: merchantOrderNo,
      order_no: typeof data.order_no === 'string' ? data.order_no : undefined,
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
}
