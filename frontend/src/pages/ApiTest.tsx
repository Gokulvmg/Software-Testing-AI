import React, { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/client';

const ApiTest: React.FC = () => {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testDirectConnection = async () => {
    setLoading(true);
    setResult('Testing...');
    try {
      console.log('[TEST] Testing direct connection to http://localhost:8000/api/health');
      const response = await fetch('http://localhost:8000/api/health');
      const data = await response.json();
      console.log('[TEST] Direct connection response:', data);
      setResult('Direct connection: SUCCESS\n' + JSON.stringify(data, null, 2));
      toast.success('Direct connection works!');
    } catch (error: any) {
      console.error('[TEST] Direct connection error:', error);
      setResult('Direct connection: FAILED\n' + error.message);
      toast.error('Direct connection failed');
    } finally {
      setLoading(false);
    }
  };

  const testProxyConnection = async () => {
    setLoading(true);
    setResult('Testing...');
    try {
      console.log('[TEST] Testing proxy connection via /api/health');
      const response = await api.get('/api/health');
      console.log('[TEST] Proxy connection response:', response.data);
      setResult('Proxy connection: SUCCESS\n' + JSON.stringify(response.data, null, 2));
      toast.success('Proxy connection works!');
    } catch (error: any) {
      console.error('[TEST] Proxy connection error:', error);
      setResult('Proxy connection: FAILED\n' + (error.message || JSON.stringify(error)));
      toast.error('Proxy connection failed');
    } finally {
      setLoading(false);
    }
  };

  const testLogin = async () => {
    setLoading(true);
    setResult('Testing...');
    try {
      const formData = new FormData();
      formData.append('username', 'testuser');
      formData.append('password', 'testpass123');
      console.log('[TEST] Testing login with dummy credentials');
      const response = await api.post('/api/auth/login', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      console.log('[TEST] Login response:', response);
      setResult('Login API: REACHED BACKEND\n' + JSON.stringify(response.data, null, 2));
      toast.info('Login API reached backend (credentials invalid as expected)');
    } catch (error: any) {
      console.error('[TEST] Login error:', error);
      if (error.response) {
        setResult(`Login API: REACHED BACKEND (got ${error.response.status} response)\n` + JSON.stringify(error.response.data, null, 2));
        toast.info('Login API reached backend!');
      } else {
        setResult('Login API: FAILED TO REACH BACKEND\n' + error.message);
        toast.error('Cannot reach backend');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
          API Connection Test
        </h1>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <button
              onClick={testDirectConnection}
              disabled={loading}
              className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
            >
              Test Direct
            </button>
            <button
              onClick={testProxyConnection}
              disabled={loading}
              className="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium"
            >
              Test Proxy
            </button>
            <button
              onClick={testLogin}
              disabled={loading}
              className="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-medium"
            >
              Test Login API
            </button>
          </div>

          {result && (
            <div className="mt-6">
              <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Result:</h3>
              <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-sm overflow-auto max-h-96">
                {result}
              </pre>
            </div>
          )}

          <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <p className="text-sm text-yellow-800 dark:text-yellow-300">
              <strong>Instructions:</strong><br/>
              1. Make sure backend is running on port 8000<br/>
              2. Click "Test Direct" to bypass proxy<br/>
              3. Click "Test Proxy" to test Vite proxy<br/>
              4. Click "Test Login API" to test authentication endpoint<br/>
              5. Check browser console (F12) for detailed logs
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiTest;
