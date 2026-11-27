const axios = require('axios');
const https = require('https');

const BASE = 'https://38.242.218.46:50012/iToken/api';
const api = axios.create({
  httpsAgent: new https.Agent({ rejectUnauthorized: false }), // dev only
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

const USER = 'jnwosu@gmail.com';
const CODE = '800800800';

const variants = {
  'original':              { user_id: USER, auth_code: CODE, cronto_type: 'Activation' },
  'with fingerprint':      { user_id: USER, auth_code: CODE, cronto_type: 'Activation', fingerprint: 'test111111111111' },
  'lowercase type':        { user_id: USER, auth_code: CODE, cronto_type: 'activation' },
  'auth_code as number':   { user_id: USER, auth_code: Number(CODE), cronto_type: 'Activation' },
  'with empty datafields': { user_id: USER, auth_code: CODE, cronto_type: 'Activation', datafields: [] },
  'fingerprint + fields':  { user_id: USER, auth_code: CODE, cronto_type: 'Activation', fingerprint: 'test111111111111', datafields: [] },
};

(async () => {
  const auth = await api.post(`${BASE}/Clients/clientAuthentication`, {
    secret_key: '2222222222222222',
    password: 'password1',
  });
  const token = auth.data.respMsg;
  console.log('Token OK\n');

  for (const [label, body] of Object.entries(variants)) {
    try {
      const r = await api.post(`${BASE}/digipass/getCrontoCode`, body, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const preview = JSON.stringify(r.data).slice(0, 150);
      console.log(`✅ ${label}: ${r.status} ${preview}`);
    } catch (e) {
      const d = e.response?.data;
      console.log(`❌ ${label}: ${e.response?.status || e.code} ${typeof d === 'string' ? d : JSON.stringify(d)}`);
    }
  }
})();