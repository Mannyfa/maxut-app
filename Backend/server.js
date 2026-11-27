const express = require('express');
const cors = require('cors');
const axios = require('axios');
const https = require('https');
require('dotenv').config();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// ==========================================
// 1. CONFIGURATION
// ==========================================

const AUTH_URL = 'https://38.242.218.46:50012/iToken/api/Clients/clientAuthentication';
const API_ENDPOINT = 'https://38.242.218.46:50012/iToken/api/digipass/getCrontoCode';
const VALIDATE_ENDPOINT = 'https://38.242.218.46:50012/iToken/api/digipass/signatureValidator';

const AUTH_PAYLOAD = {
  secret_key: "2222222222222222",
  password: "password1"
};

// DEV ONLY – accepts the iToken server's self-signed certificate.
// For production, use: new https.Agent({ ca: fs.readFileSync('ca.pem') })
const httpsAgent = new https.Agent({ rejectUnauthorized: false });

const api = axios.create({
  httpsAgent,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' }
});

const transactionStore = new Map();

// ==========================================
// 2. HELPER: GET TOKEN
// ==========================================

async function getAuthToken() {
  try {
    console.log("1. Authenticating...");
    const response = await api.post(AUTH_URL, AUTH_PAYLOAD);

    const data = response.data;
    console.log("Auth response:", JSON.stringify(data));

    if (String(data.respCode) !== "0") {
      throw new Error(`Auth failed: ${data.respMsg || data.msgType || 'Unknown error'}`);
    }
    return data.respMsg;

  } catch (error) {
    console.error("Auth Error:", error.response ? error.response.data : (error.code || error.message));
    throw error; // keep the original error so handleError can report it
  }
}

// ==========================================
// 3. ROUTES
// ==========================================

// --- ROUTE A: ACTIVATION ---
app.post('/api/activate', async (req, res) => {
  try {
    const { user_id, auth_code } = req.body;

    if (!user_id || !auth_code) {
      return res.status(400).json({
        ret_code: -1,
        ret_msg: `Missing ${!user_id ? 'user_id' : 'auth_code'}`
      });
    }

    const token = await getAuthToken();

    const payload = {
      user_id: user_id.trim().toLowerCase(),
      auth_code: String(auth_code).trim(),
      cronto_type: "Activation"
    };

    console.log("\n================================================");
    console.log("📲 EXACT ACTIVATION PAYLOAD LEAVING NODE.JS:");
    console.log("================================================");
    console.log(JSON.stringify(payload, null, 2));
    console.log("================================================\n");

    const response = await api.post(API_ENDPOINT, payload, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log("> Activation API Response:", JSON.stringify(response.data));
    res.json(response.data);

  } catch (error) {
    handleError(res, error);
  }
});

// --- ROUTE B: TRANSACTION SIGNING (GENERATION) ---
app.post('/api/sign', async (req, res) => {
  try {
    const { user_id, origin, beneficiary, name, amount } = req.body;

    if (!user_id || !origin || !beneficiary || !name || !amount) {
      return res.status(400).json({ ret_code: -1, ret_msg: "Missing required fields" });
    }

    const token = await getAuthToken();

    const dataArray = [
      String(beneficiary),
      String(origin),
      String(name),
      String(amount)
    ];

    transactionStore.set(user_id, dataArray);

    const transactionPayload = {
      user_id,
      datafields: dataArray,
      cronto_type: "Transaction",
      fingerprint: "test111111111111"
    };

    console.log("\n================================================");
    console.log("🚀 TRANSACTION PAYLOAD:");
    console.log(JSON.stringify(transactionPayload, null, 2));
    console.log("================================================\n");

    const response = await api.post(API_ENDPOINT, transactionPayload, {
      headers: { Authorization: `Bearer ${token}` }
    });

    res.json({
      ...response.data,
      datafield: dataArray
    });

  } catch (error) {
    handleError(res, error);
  }
});

// --- ROUTE C: SIGNATURE VALIDATION ---
app.post('/api/validate-signature', async (req, res) => {
  try {
    const { user_id, signature } = req.body;

    const storedDatafield = transactionStore.get(user_id);

    if (!storedDatafield) {
      return res.status(400).json({
        ret_code: -1,
        ret_msg: "No transaction data found. Sign first."
      });
    }

    const token = await getAuthToken();

    const validationPayload = {
      user_id,
      signature,
      datafield: storedDatafield // check iToken docs: may need to be "datafields"
    };

    console.log("\n================================================");
    console.log("🛡️ VALIDATION PAYLOAD:");
    console.log(JSON.stringify(validationPayload, null, 2));
    console.log("================================================\n");

    const response = await api.post(VALIDATE_ENDPOINT, validationPayload, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log("Validation API Response:", response.data);

    transactionStore.delete(user_id);

    res.json(response.data);

  } catch (error) {
    handleError(res, error);
  }
});

// ==========================================
// 4. UTILS & SERVER
// ==========================================

function handleError(res, error) {
  console.log("--- ERROR ---");

  let detail;
  if (error.response) {
    // The iToken server replied with an error status
    console.log("Status:", error.response.status);
    console.log("Data:", JSON.stringify(error.response.data, null, 2));
    detail = `Upstream ${error.response.status}: ${typeof error.response.data === 'string'
        ? error.response.data
        : JSON.stringify(error.response.data)
      }`;
  } else {
    // No reply: SSL, network, timeout, or a thrown Error
    console.log("Code:", error.code);
    console.log("Message:", error.message);
    detail = error.code ? `${error.code}: ${error.message}` : error.message;
  }

  res.status(500).json({ ret_code: -1, ret_msg: detail });
}

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});