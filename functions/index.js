const functions = require('firebase-functions');
const https = require('https');

// SMSGate Cloud API credentials (from Cloud server tab in app)
const SMSGATE_USERNAME = 'FUAYI9';
const SMSGATE_PASSWORD = 'urdxbsbebg8tzq';

exports.sendSMS = functions.https.onRequest((req, res) => {
  // CORS headers
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).send('');
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { phone, message } = req.body;

  if (!phone || !message) {
    return res.status(400).json({ error: 'phone and message are required' });
  }

  const postData = JSON.stringify({
    message: message,
    phoneNumbers: [phone]
  });

  const auth = Buffer.from(`${SMSGATE_USERNAME}:${SMSGATE_PASSWORD}`).toString('base64');

  const options = {
    hostname: 'api.sms-gate.app',
    port: 443,
    path: '/3rdparty/v1/message',
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  return new Promise((resolve) => {
    const apiReq = https.request(options, (apiRes) => {
      let data = '';
      apiRes.on('data', (chunk) => { data += chunk; });
      apiRes.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          res.status(apiRes.statusCode).json({ success: true, data: parsed });
        } catch {
          res.status(500).json({ success: false, error: 'Failed to parse response' });
        }
        resolve();
      });
    });

    apiReq.on('error', (err) => {
      res.status(500).json({ success: false, error: err.message });
      resolve();
    });

    apiReq.write(postData);
    apiReq.end();
  });
});
