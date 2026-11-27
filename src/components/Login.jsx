import React, { useState } from 'react';
import { User, Lock } from 'lucide-react';

// --- HARDCODED USERS FROM SPREADSHEET ---
const AUTHORIZED_USERS = [
  { name: 'John Nwosu', email: 'Jnwosu@gmail.com', password: 'Password@1', authCode: '800800800', accountNumber: '9876234532' },
  { name: 'Adeola Adekola', email: 'Adeola.adekola@gmail.com', password: 'Password@1', authCode: '800800800', accountNumber: '0576341265' },
  { name: 'Mohammed Ibrahim', email: 'Mibrahim@gmail.com', password: 'Password@1', authCode: '800800800', accountNumber: '0241238765' }
];

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    
    const user = AUTHORIZED_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (user) {
      onLogin(user);
    } else {
      setError('Invalid email or password. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          {/* UPDATED: Access Bank Icon */}
          <img src="/access-icon.png" alt="Access Bank Icon" className="h-14 w-auto object-contain" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-[#002D64]">
          Sign in to your account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          {/* UPDATED: Portal Text */}
          Access Bank Customer Portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-100">
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email address</label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  // UPDATED: Focus ring is now Access Orange
                  className="appearance-none block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#FF6600] focus:border-[#FF6600] sm:text-sm"
                  placeholder="Enter your registered email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  // UPDATED: Focus ring is now Access Orange
                  className="appearance-none block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#FF6600] focus:border-[#FF6600] sm:text-sm"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            {error && (
              <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-100 text-center">
                {error}
              </div>
            )}

            <div>
              <button
                type="submit"
                // UPDATED: Button background and hover states are now Access Orange
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#FF6600] hover:bg-[#E65C00] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FF6600]"
              >
                Sign in
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;