import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import type { ReactElement } from 'react';
// We will create these pages next!
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import HistoryPage from './pages/HistoryPage';
import ComparePage from './pages/ComparePage';

// A simple wrapper to protect routes
const ProtectedRoute = ({ children }: { children: ReactElement }) => {
  const token = localStorage.getItem('ghost_coach_token');
  if (!token) return <Navigate to="/" />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">

        {/* Simple Global Header */}
        <header className="bg-slate-900 text-white p-4 shadow-md flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-wider">👻 Ghost Coach</h1>
          <nav className="space-x-4">
            {localStorage.getItem('ghost_coach_token') && (
              <>
                <a href="/dashboard" className="hover:text-emerald-400">Upload</a>
                <a href="/history" className="hover:text-emerald-400">History</a>
                <a href="/compare" className="hover:text-emerald-400">Compare</a>
                <button
                  onClick={() => { localStorage.clear(); globalThis.location.href = '/'; }}
                  className="text-red-400 hover:text-red-300"
                >
                  Logout
                </button>
              </>
            )}
          </nav>
        </header>

        {/* Main Content Area */}
        <main className="max-w-4xl mx-auto p-6">
          <Routes>
            <Route path="/" element={<AuthPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
            <Route path="/compare" element={<ProtectedRoute><ComparePage /></ProtectedRoute>} />
          </Routes>
        </main>

      </div>
    </BrowserRouter>
  );
}
