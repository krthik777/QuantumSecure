import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

type LoginPageProps = {
  onLogin: (name: string, type: string, token?: string) => void;
};

const displayToBackendRole: Record<string, string> = {
  Patient: 'patient', // if you don't have this role on backend change/remove
  Doctor: 'doctor',
  Reception: 'receptionist',
  'AI Scientist': 'ai_scientist',
  Admin: 'admin',
  Health_Department: 'health_department'
};

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('Patient');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    const trimmed = username.trim();
    if (!trimmed || !password) {
      setError('Please enter username and password');
      return;
    }

    const backendRole = displayToBackendRole[userType] || userType.toLowerCase().replace(' ', '_');

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: trimmed,
          password,
          usertype: backendRole
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Login failed');
        return;
      }

      // Persist token locally
      if (data.token) localStorage.setItem('token', data.token);

      // Persist username/usertype (keep display value for UI)
      localStorage.setItem('username', trimmed);
      localStorage.setItem('userType', userType);

      // Notify parent (App) so it updates state
      onLogin(trimmed, userType, data.token);

      // Wait one tick to allow App's setState to take effect before navigating.
      // This prevents React Router from evaluating the /dashboard route BEFORE
      // username/userType are set and redirecting back to /login.
      setTimeout(() => {
        navigate('/dashboard');
      }, 0);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Check server and try again.');
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-center text-gray-900">Login</h2>
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        <form
          className="space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
        >
          <div>
            <label htmlFor="username" className="text-sm font-medium text-gray-700">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="userType" className="text-sm font-medium text-gray-700">
              User Type
            </label>
            <select
              id="userType"
              name="userType"
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={userType}
              onChange={(e) => setUserType(e.target.value)}
            >
              <option>Patient</option>
              <option>Doctor</option>
              <option>Reception</option>
              <option>AI Scientist</option>
              <option>Admin</option>
              <option>Health_Department</option>
            </select>
          </div>

          <div>
            <button
              type="submit"
              className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
