import React, { useState, useEffect } from 'react';
import { Shield, User, CreditCard, Lock, CheckCircle, ArrowRight, FileText, Activity, Info, Building, X } from 'lucide-react';
import Login from './components/Login';
// --- API helpers ---

const API_BASE = 'http://localhost:5000';


const readJson = async (response) => {
  try {
    return await response.json();
  } catch {
    return {};
  }
};

// The iToken API replies with respCode; our backend errors use ret_code
const isSuccess = (data) => String(data.respCode ?? data.ret_code) === "0";

const getErrorMessage = (data, fallback) =>
  data.ret_msg || data.respMsg || data.error || fallback;

// --- Header Component ---
const Header = ({ activePage, setActivePage, currentUser, onLogout }) => {
  const navItems = ['Integrator', 'Home', 'Admin', 'Audit Logs'];

  return (
    <header className="bg-[#002D64] text-white py-3 px-6 flex items-center justify-between shadow-md w-full relative z-20 border-b-4 border-[#FF6600]">
      <div className="flex items-center gap-3">
        <img src="/access-icon.png" alt="Access Bank Logo" className="h-8 w-auto object-contain drop-shadow-sm" />
        <span className="font-bold text-xl tracking-wide text-white border-l border-white/20 pl-3 ml-1">Security Portal</span>
      </div>

      <nav className="flex gap-1">
        {navItems.map((item) => (
          <button
            key={item}
            onClick={() => setActivePage(item)}
            className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${
              activePage === item
                ? 'bg-[#FF6600] text-white'
                : 'text-gray-200 hover:bg-[#004395]'
            }`}
          >
            {item}
          </button>
        ))}
      </nav>

      <div className="text-sm text-gray-200 flex items-center gap-4">
        <div className="flex items-center gap-2 font-medium">
          <User className="w-4 h-4" />
          {currentUser.name}
        </div>
        <button
          onClick={onLogout}
          className="bg-[#FF6600] hover:bg-[#E65C00] px-4 py-1.5 rounded transition-colors text-xs font-bold uppercase tracking-wider text-white shadow-sm"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

// --- Footer Component ---
const Footer = () => (
  <footer className="mt-12 mb-6 text-center text-xs text-gray-400 space-y-1">
    <p>© 2026 Access Bank Plc. All rights reserved.</p>
    <p>Encrypted Connection • Version 2.4.1</p>
  </footer>
);

// --- TAB 1: Device Activation ---
const DeviceActivation = ({ currentUser }) => {
  const [userId, setUserId] = useState(currentUser.email);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    let timer;
    if (generatedImage && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [generatedImage, timeLeft]);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    setTimeLeft(30);
    try {
      if (!currentUser.authCode) {
        throw new Error("No authorization code found for this user. Please log in again.");
      }

      const response = await fetch(`${API_BASE}/api/activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          auth_code: currentUser.authCode
        }),
      });

      const data = await readJson(response);
      console.log("Activation response:", data);

      if (!response.ok || !isSuccess(data)) {
        throw new Error(getErrorMessage(data, `Activation failed (HTTP ${response.status})`));
      }

      const image = data.cronto_image || data.respMsg;
      if (!image) {
        throw new Error("No activation image returned from API");
      }

      setGeneratedImage(image);

    } catch (err) {
      console.error(err);
      setError(
        err.message === 'Failed to fetch'
          ? "Cannot reach the backend. Is the server running on port 5000?"
          : (err.message || "Network Error")
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setUserId(currentUser.email);
    setGeneratedImage(null);
    setError(null);
    setTimeLeft(30);
  };

  return (
    <div className="flex flex-col md:flex-row gap-12 pt-4 w-full">
      <div className="flex-1 space-y-6 pr-6">

        <div>
          <h2 className="text-xl font-bold text-[#002D64]">Device Activation</h2>
        </div>

        <div className="space-y-4 mt-6">
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">User ID (Email)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                value={userId}
                disabled
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-gray-500 bg-gray-100 cursor-not-allowed focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-6 flex flex-col items-center gap-4">
            <button
              onClick={handleGenerate}
              disabled={isLoading || !userId}
              className={`w-full text-white font-bold py-3 rounded-lg shadow-md transition-all duration-200 transform ${
                isLoading || !userId
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-[#FF6600] hover:bg-[#E65C00] hover:-translate-y-0.5 hover:shadow-lg'
              }`}
            >
              {isLoading ? "Processing Request..." : "Generate Activation Code"}
            </button>

            {error && <div className="text-red-600 text-xs bg-red-50 p-3 rounded-lg w-full border border-red-100 text-center font-medium flex items-center justify-center gap-2 break-all"><Lock className="w-3 h-3 flex-shrink-0"/> {error}</div>}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
        {!generatedImage ? (
          <div className="w-full h-full border-2 border-dashed border-gray-200 bg-slate-50/50 rounded-2xl flex flex-col items-center justify-center text-gray-400 relative overflow-hidden group">
            <img src="/access-icon.png" className="w-16 h-16 mb-4 opacity-40 group-hover:scale-110 group-hover:opacity-80 transition-all duration-500" alt="Access Symbol" />
            <span className="text-sm font-medium tracking-wide">Awaiting Generation</span>
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-[#FF6600]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          </div>
        ) : (
          <div className="flex flex-col items-center w-full animate-in zoom-in-95 duration-500">
            <div className={`p-4 bg-white border border-gray-100 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-1000 ${timeLeft === 0 ? 'opacity-30 grayscale' : 'opacity-100'}`}>
              <img
                src={
                  generatedImage.startsWith("data:image")
                    ? generatedImage
                    : `data:image/png;base64,${generatedImage}`
                }
                className="w-56 h-56 object-contain"
                alt="Activation Token"
              />
            </div>
            <p className="mt-6 text-sm font-bold text-[#002D64]">Scan with Access More App</p>

            <div className="w-48 h-1.5 bg-gray-100 rounded-full mt-4 overflow-hidden shadow-inner">
              <div
                className={`h-full transition-all duration-1000 ease-linear ${timeLeft <= 5 ? 'bg-red-500' : 'bg-[#FF6600]'}`}
                style={{ width: `${(timeLeft / 30) * 100}%` }}
              />
            </div>
            <div className="text-xs font-mono text-gray-500 mt-2 font-bold tracking-widest">
              00:{timeLeft.toString().padStart(2, '0')}
            </div>

            {timeLeft === 0 && (
               <p className="text-red-500 text-xs mt-3 font-bold uppercase tracking-tighter bg-red-50 px-3 py-1 rounded">Code Expired</p>
            )}

            <div className="mt-8 bg-[#002D64]/5 border border-[#002D64]/10 rounded-xl p-4 flex items-start gap-3 w-full max-w-sm text-left shadow-sm animate-in slide-in-from-bottom-4 duration-700">
              <Info className="w-5 h-5 text-[#FF6600] mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-[#002D64] text-sm">Welcome, {currentUser.name}</h3>
                <p className="text-gray-700 text-xs mt-1 leading-relaxed">
                  An email notification with your TDS authorization code has been sent to your bank registered email address. Download the Access More app to activate your eToken.
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

const BENEFICIARY_DB = [
  { bank: 'Access Bank', account: '0011223344', name: 'Jackson Idris' },
  { bank: 'GTBank', account: '0123456789', name: 'Emmanuel Adeleke' },
  { bank: 'Zenith Bank', account: '1122334455', name: 'David Ogbonna' }
];

// --- TAB 2: Transaction Signing ---
const TransactionSigning = ({ currentUser }) => {
  const [step, setStep] = useState('form');
  const [formData, setFormData] = useState({
    user_id: currentUser.email,
    origin: currentUser.accountNumber,
    bankName: '',
    beneficiary: '',
    name: '',
    amount: '0.00'
  });

  const [generatedImage, setGeneratedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [signatureCode, setSignatureCode] = useState("");
  const [validationResult, setValidationResult] = useState(null);

  useEffect(() => {
    const match = BENEFICIARY_DB.find(
      (record) => record.bank === formData.bankName && record.account === formData.beneficiary
    );

    if (match) {
      setFormData((prev) => ({ ...prev, name: match.name }));
    } else if (
      formData.name === 'Jackson Idris' ||
      formData.name === 'Emmanuel Adeleke' ||
      formData.name === 'David Ogbonna'
    ) {
      setFormData((prev) => ({ ...prev, name: '' }));
    }
  }, [formData.bankName, formData.beneficiary]);

  useEffect(() => {
    let timer;
    if (step === 'display' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, timeLeft]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const formatNumber = (val) => {
    if (!val) return '';
    const clean = val.toString().replace(/,/g, '');
    if (isNaN(clean)) return val;
    return clean.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const handleAmountChange = (e) => {
    const rawValue = e.target.value.replace(/,/g, '');
    if (/^\d*\.?\d*$/.test(rawValue)) {
      setFormData({ ...formData, amount: rawValue });
    }
  };

  const handleAmountFocus = (e) => {
    if (e.target.value === '0.00') {
      setFormData({ ...formData, amount: '' });
    }
  };

  const handleAmountBlur = (e) => {
    if (e.target.value === '') {
      setFormData({ ...formData, amount: '0.00' });
    }
  };

  const handleSignReal = async () => {
    if (isLoading) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const payload = {
        user_id: formData.user_id,
        origin: formData.origin,
        beneficiary: formData.beneficiary,
        name: formData.name,
        amount: formData.amount
      };

      const response = await fetch(`${API_BASE}/api/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await readJson(response);
      console.log("Sign response:", data);

      if (!response.ok) {
        throw new Error(getErrorMessage(data, `Server error: ${response.status}`));
      }

      if (data.respCode !== undefined && String(data.respCode) !== "0") {
        throw new Error(data.respMsg || "Signing failed");
      }

      if (!data.cronto_image) {
        throw new Error("No signature image returned from API");
      }

      setGeneratedImage(data.cronto_image);
      setTimeLeft(30);
      setStep('display');

    } catch (err) {
      console.error("❌ ERROR DETAILS:", err);
      setError(
        err.message === 'Failed to fetch'
          ? "Cannot reach the backend. Is the server running on port 5000?"
          : (err.message || "Connection to backend failed")
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleValidateSignature = async () => {
    setIsLoading(true);
    setError(null);
    setValidationResult(null);

    try {
      // The backend uses the datafields it stored during signing,
      // so only user_id and signature are needed here.
      const response = await fetch(`${API_BASE}/api/validate-signature`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: formData.user_id,
          signature: signatureCode
        }),
      });

      const data = await readJson(response);
      console.log("Validation response:", data);

      if (response.ok && isSuccess(data)) {
        setValidationResult('success');
      } else {
        setValidationResult('failed');
        setError(getErrorMessage(data, `Validation Failed (HTTP ${response.status})`));
      }
    } catch (err) {
      console.error(err);
      setError(
        err.message === 'Failed to fetch'
          ? "Cannot reach the backend. Is the server running on port 5000?"
          : "Connection to validation server failed"
      );
      setValidationResult('failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setFormData({
      user_id: currentUser.email,
      origin: currentUser.accountNumber,
      bankName: '',
      beneficiary: '',
      name: '',
      amount: '0.00'
    });
    setGeneratedImage(null);
    setError(null);
    setStep('form');
    setValidationResult(null);
    setSignatureCode("");
  };

  if (step === 'validate') {
    return (
      <div className="w-full max-w-lg mx-auto py-12 animate-in fade-in slide-in-from-right-8 duration-500 relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#002D64]/10 mb-4">
             <Activity className="w-8 h-8 text-[#002D64]" />
          </div>
          <h2 className="text-2xl font-bold text-[#002D64]">Signature Validation</h2>
          <p className="text-gray-500 text-sm mt-2">Enter the cryptogram response from the device</p>
        </div>

        <div className="space-y-6 bg-white p-8 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
          <div>
            <div className="flex gap-4">
              <input
                type="text"
                value={signatureCode}
                onChange={(e) => setSignatureCode(e.target.value.replace(/\D/g, ''))}
                placeholder="6-digit code"
                maxLength={6}
                className="flex-1 border border-gray-200 rounded-lg px-4 py-3 text-center text-xl tracking-[0.5em] font-mono text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20 focus:border-[#FF6600] bg-gray-50/50"
              />
              <button
                onClick={handleValidateSignature}
                disabled={isLoading || signatureCode.length < 6}
                className="bg-[#002D64] hover:bg-[#004395] text-white font-bold px-8 py-3 rounded-lg shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Verifying..." : "Validate"}
              </button>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <button onClick={handleClear} className="text-sm text-gray-400 hover:text-[#FF6600] transition-colors font-medium">Start New Transaction</button>
        </div>

        {/* Validation Pop-Up Modal */}
        {validationResult && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center animate-in zoom-in-95 duration-300">

              {validationResult === 'success' ? (
                <>
                  <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-50 border-4 border-green-100 mb-6">
                    <CheckCircle className="h-10 w-10 text-green-500" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Validation Successful</h3>
                  <p className="text-gray-500 mb-8 font-medium">Your transaction has been completed.</p>
                  <button
                    onClick={handleClear}
                    className="w-full bg-[#002D64] hover:bg-[#004395] text-white font-bold py-3.5 px-4 rounded-xl shadow-md transition-all hover:-translate-y-0.5"
                  >
                    Done
                  </button>
                </>
              ) : (
                <>
                  <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-red-50 border-4 border-red-100 mb-6">
                    <Lock className="h-10 w-10 text-red-500" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Validation Failed</h3>
                  <p className="text-gray-500 mb-8 font-medium break-all">{error || "The cryptogram response is invalid."}</p>
                  <button
                    onClick={() => {
                      setValidationResult(null);
                      setSignatureCode("");
                    }}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3.5 px-4 rounded-xl shadow-sm transition-all"
                  >
                    Try Again
                  </button>
                </>
              )}

            </div>
          </div>
        )}

      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row gap-12 pt-6 w-full">
      <div className="flex-1 space-y-6 pr-6">
        <div>
          <h2 className="text-xl font-bold text-[#002D64]">Transaction Signing</h2>
          <p className="text-gray-500 text-sm mt-1">Generate a secure visual signature for funds transfer.</p>
        </div>

        <div className="space-y-4 mt-6">

          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">User ID</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-4 w-4 text-gray-400" />
              </div>
              <input
                name="user_id"
                value={formData.user_id}
                disabled
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-gray-500 bg-gray-100 focus:outline-none cursor-not-allowed font-medium"
              />
            </div>
          </div>

          <hr className="border-gray-100 my-4" />

          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Customer Account Number</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <CreditCard className="h-4 w-4 text-gray-400" />
              </div>
              <input
                name="origin"
                value={formData.origin}
                disabled
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-gray-500 bg-gray-100 focus:outline-none cursor-not-allowed font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Destination Bank</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Building className="h-4 w-4 text-gray-400" />
              </div>
              <select
                name="bankName"
                value={formData.bankName}
                onChange={handleChange}
                disabled={step === 'display'}
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-gray-800 bg-gray-50/50 focus:bg-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20 focus:border-[#FF6600] disabled:opacity-60 appearance-none"
              >
                <option value="">Select a Bank...</option>
                <option value="Access Bank">Access Bank</option>
                <option value="GTBank">GTBank</option>
                <option value="Zenith Bank">Zenith Bank</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Recipient's Account Number</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-4 w-4 text-gray-400" />
              </div>
              <input
                name="beneficiary"
                value={formData.beneficiary}
                onChange={handleChange}
                placeholder="Enter Account Number"
                disabled={step === 'display'}
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-gray-800 bg-gray-50/50 focus:bg-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20 focus:border-[#FF6600] disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Beneficiary Name</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FileText className="h-4 w-4 text-gray-400" />
              </div>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Name Enquiry Result..."
                disabled={step === 'display' || formData.name !== ''}
                className={`w-full border rounded-lg pl-10 pr-4 py-2.5 text-gray-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20 focus:border-[#FF6600] disabled:opacity-80 ${
                  formData.name ? 'bg-green-50 border-green-200 font-bold text-[#002D64]' : 'bg-gray-50/50 border-gray-200'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Amount</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-400 font-bold text-base">₦</span>
              </div>
              <input
                name="amount"
                value={formatNumber(formData.amount)}
                onChange={handleAmountChange}
                onFocus={handleAmountFocus}
                onBlur={handleAmountBlur}
                disabled={step === 'display'}
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-gray-800 bg-gray-50/50 focus:bg-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20 focus:border-[#FF6600] disabled:opacity-60"
              />
            </div>
          </div>

          <div className="pt-4 flex gap-4">
             <button onClick={handleClear} className="px-6 bg-white border border-gray-200 text-gray-600 font-bold py-2.5 rounded-lg hover:bg-gray-50 transition-colors shadow-sm">Clear</button>
            <button
              onClick={handleSignReal}
              disabled={isLoading || step === 'display' || !formData.user_id || !formData.name}
              className={`flex-1 text-white font-bold py-2.5 rounded-lg shadow-md transition-all duration-200 transform ${
                isLoading || !formData.user_id || !formData.name
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-[#FF6600] hover:bg-[#E65C00] hover:-translate-y-0.5 hover:shadow-lg'
              }`}
            >
              {isLoading ? "Generating Data..." : "Generate Transaction Data"}
            </button>
          </div>
          {error && <div className="text-red-500 text-xs text-center font-medium mt-2 bg-red-50 py-2 px-3 rounded-lg border border-red-100 break-all">{error}</div>}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
        {step === 'form' ? (
          <div className="w-full h-full border-2 border-dashed border-gray-200 bg-slate-50/50 rounded-2xl flex flex-col items-center justify-center text-gray-400 relative overflow-hidden group">
            <img src="/access-icon.png" className="w-16 h-16 mb-4 opacity-40 group-hover:scale-110 group-hover:opacity-80 transition-all duration-500" alt="Access Symbol" />
            <span className="text-sm font-medium tracking-wide">Awaiting Data</span>
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-[#FF6600]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          </div>
        ) : (
          <div className="flex flex-col items-center w-full animate-in zoom-in-95 duration-500">
            <div className={`p-4 bg-white border border-gray-100 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-1000 ${timeLeft === 0 ? 'opacity-30 grayscale' : 'opacity-100'}`}>
              <img
                src={
                  generatedImage.startsWith("data:image")
                    ? generatedImage
                    : `data:image/png;base64,${generatedImage}`
                }
                className="w-56 h-56 object-contain"
                alt="Signature"
              />
            </div>

            <div className="w-48 h-1.5 bg-gray-100 rounded-full mt-6 overflow-hidden shadow-inner">
              <div
                className={`h-full transition-all duration-1000 ease-linear ${timeLeft <= 5 ? 'bg-red-500' : 'bg-[#FF6600]'}`}
                style={{ width: `${(timeLeft / 30) * 100}%` }}
              />
            </div>
            <div className="text-xs font-mono text-gray-500 mt-2 font-bold tracking-widest">
              00:{timeLeft.toString().padStart(2, '0')}
            </div>

            {timeLeft <= 1 && (
              <button
                onClick={() => setStep('validate')}
                className="mt-6 flex items-center gap-2 px-8 py-3 bg-[#002D64] hover:bg-[#004395] text-white rounded-lg font-bold shadow-md animate-in slide-in-from-bottom-4 duration-500 transform hover:-translate-y-1 transition-all"
              >
                Proceed to Validation <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main App Component ---
export default function App() {
  const [activePage, setActivePage] = useState('Integrator');
  const [activeTab, setActiveTab] = useState('activation');
  const [currentUser, setCurrentUser] = useState(null);

  if (!currentUser) {
    return <Login onLogin={setCurrentUser} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-gray-800">
      <Header
        activePage={activePage}
        setActivePage={setActivePage}
        currentUser={currentUser}
        onLogout={() => setCurrentUser(null)}
      />

      <main className="flex-grow container mx-auto flex flex-col items-center py-12 px-4 sm:px-6">
        <div className="text-center mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
          <h1 className="text-4xl font-extrabold text-[#002D64] mb-3 tracking-tight">Security Integrator Portal</h1>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">Secure device management and high-value transaction authorization platform.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 w-full max-w-5xl overflow-hidden min-h-[600px] flex flex-col relative z-10">
          <div className="flex border-b border-gray-100 bg-gray-50/80">
            <button
              onClick={() => setActiveTab('activation')}
              className={`flex-1 flex items-center justify-center gap-3 py-5 text-sm font-bold uppercase tracking-widest transition-all relative ${
                activeTab === 'activation' ? 'text-[#FF6600] bg-white' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              }`}
            >
              <User className={`w-4 h-4 ${activeTab === 'activation' ? 'text-[#FF6600]' : 'text-gray-400'}`} />
              Activation
              {activeTab === 'activation' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#FF6600] rounded-t-full" />}
            </button>
            <button
              onClick={() => setActiveTab('transaction')}
              className={`flex-1 flex items-center justify-center gap-3 py-5 text-sm font-bold uppercase tracking-widest transition-all relative ${
                activeTab === 'transaction' ? 'text-[#FF6600] bg-white' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              }`}
            >
              <CreditCard className={`w-4 h-4 ${activeTab === 'transaction' ? 'text-[#FF6600]' : 'text-gray-400'}`} />
              Transaction Data Signing
              {activeTab === 'transaction' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#FF6600] rounded-t-full" />}
            </button>
          </div>

          <div className="p-10 flex-grow bg-white">
            {activeTab === 'activation' ? <DeviceActivation currentUser={currentUser} /> : <TransactionSigning currentUser={currentUser} />}
          </div>
        </div>

        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[#002D64]/5 blur-3xl pointer-events-none z-0"></div>
        <div className="fixed bottom-[-10%] right-[-10%] w-[30%] h-[40%] rounded-full bg-[#FF6600]/5 blur-3xl pointer-events-none z-0"></div>

        <Footer />
      </main>
    </div>
  );
}
