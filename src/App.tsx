import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/Auth/LoginPage';
import Dashboard from './components/Dashboard/Dashboard';
import Layout from './components/Shared/Layout';

const App: React.FC = () => {
  const [username, setUsername] = useState<string | null>(localStorage.getItem('username'));
  const [userType, setUserType] = useState<string | null>(localStorage.getItem('userType'));
  const [shouldRedirect, setShouldRedirect] = useState(false);

  // keep state in sync with localStorage across tabs/windows
  useEffect(() => {
    const handleStorageChange = () => {
      setUsername(localStorage.getItem('username'));
      setUserType(localStorage.getItem('userType'));
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Accept optional token param so LoginPage can pass it through
  // When called, update state/localStorage and trigger redirect to dashboard
  const handleLogin = (name: string, type: string, token?: string) => {
    localStorage.setItem('username', name);
    localStorage.setItem('userType', type);
    if (token) localStorage.setItem('token', token);

    setUsername(name);
    setUserType(type);

    // trigger redirect in App so Router sees the updated state
    setShouldRedirect(true);
  };

  const handleLogout = () => {
    // Clear only auth keys (safer than clearing everything)
    localStorage.removeItem('username');
    localStorage.removeItem('userType');
    localStorage.removeItem('token');

    setUsername(null);
    setUserType(null);
    setShouldRedirect(false);
  };

  return (
    <Router>
      {/* When login happens, App will render a Navigate to /dashboard.
          The extra username/userType checks ensure we only redirect when auth is set. */}
      {shouldRedirect && username && userType && <Navigate to="/dashboard" replace />}

      <Routes>
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route
          path="/dashboard"
          element={
            username && userType ? (
              <Layout user={{ name: username, role: userType.toLowerCase() as any }} onLogout={handleLogout}>
                <Dashboard userType={userType} />
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/" element={<Navigate to={username && userType ? '/dashboard' : '/login'} replace />} />
        <Route path="*" element={<Navigate to={username && userType ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </Router>
  );
};

export default App;
