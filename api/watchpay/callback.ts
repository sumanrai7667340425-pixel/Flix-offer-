import crypto from 'node:crypto';

interface ApiRequest {
  method?: string;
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

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const apiKey = process.env.WATCHPAY_API_KEY?.trim();
  const body: Record<string, unknown> =
    typeof req.body === 'string'
      ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
      : req.body ?? {};

  const merchantOrderNo =
    typeof body.merchant_order_no === 'string' ? body.merchant_order_no.trim() : '';
  const incomingSig =
    typeof body.signature === 'string' ? body.signature.trim().toLowerCase() : '';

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

  return res.status(200).json({ success: true });
}
