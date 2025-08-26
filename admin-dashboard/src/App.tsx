import React, { useState, useEffect } from 'react';
import { api } from './services/api';

interface ServerStatus {
  message: string;
  status: string;
  version: string;
}

function App() {
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkServer = async () => {
      try {
        const status = await api.getStatus();
        setServerStatus(status);
        setLoading(false);
      } catch (err) {
        setError('Failed to connect to server');
        setLoading(false);
      }
    };

    checkServer();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-lg w-full mx-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-4 text-center">
          Digital Signage Admin
        </h1>
        
        {loading && (
          <div className="text-center text-gray-600">
            Connecting to server...
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {serverStatus && (
          <>
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
              <p className="text-sm">
                Connected to server: {serverStatus.message}
              </p>
              <p className="text-xs mt-1">
                Status: {serverStatus.status} | Version: {serverStatus.version}
              </p>
            </div>

            <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
              <p className="text-sm">
                Full-stack system is ready!
              </p>
              <p className="text-xs mt-1">
                Frontend and Backend communication working
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
