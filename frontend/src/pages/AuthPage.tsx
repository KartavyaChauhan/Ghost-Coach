import { useState } from 'react';
import type { ChangeEvent, SyntheticEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

export default function AuthPage() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    sport: 'Cricket', // Defaulting to the sport we chose
    position: '',
    experience_level: 'Beginner'
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin
        ? { email: formData.email, password: formData.password }
        : formData;

      const response = await api.post(endpoint, payload);

      // Save the token and user info
      localStorage.setItem('ghost_coach_token', response.data.token);
      localStorage.setItem('ghost_coach_user', JSON.stringify(response.data.user));

      // Redirect to the upload dashboard
      navigate('/dashboard');
      // Force a hard reload to update the App.tsx navigation bar state
      globalThis.location.reload();
    } catch (err: any) {
      setError(err.response?.data?.error || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  let submitText = 'Register';
  if (loading) {
    submitText = 'Processing...';
  } else if (isLogin) {
    submitText = 'Sign In';
  }

  return (
    <div className="mt-12 flex items-center justify-center">
      <div className="w-full max-w-md rounded-xl border border-gray-100 bg-white p-8 shadow-lg">

        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800">
            {isLogin ? 'Welcome Back' : 'Join Ghost Coach'}
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            {isLogin ? 'Enter your credentials to continue.' : 'Create an account to get AI coaching.'}
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded border-l-4 border-red-500 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* REGISTRATION ONLY FIELDS */}
          {!isLogin && (
            <>
              <div>
                <label htmlFor="full_name" className="mb-1 block text-sm font-medium text-gray-700">Full Name</label>
                <input id="full_name" required type="text" name="full_name" value={formData.full_name} onChange={handleChange}
                  className="w-full rounded border p-2 outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Virat Kohli" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="position" className="mb-1 block text-sm font-medium text-gray-700">Position</label>
                  <input id="position" required type="text" name="position" value={formData.position} onChange={handleChange}
                    className="w-full rounded border p-2 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. Opener" />
                </div>
                <div>
                  <label htmlFor="experience_level" className="mb-1 block text-sm font-medium text-gray-700">Level</label>
                  <select id="experience_level" name="experience_level" value={formData.experience_level} onChange={handleChange}
                    className="w-full rounded border p-2 outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {/* ALWAYS VISIBLE FIELDS */}
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">Email</label>
            <input id="email" required type="email" name="email" value={formData.email} onChange={handleChange}
              className="w-full rounded border p-2 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="player@example.com" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">Password</label>
            <input id="password" required type="password" name="password" value={formData.password} onChange={handleChange}
              className="w-full rounded border p-2 outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full rounded-lg bg-emerald-600 p-3 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {submitText}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <button
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="font-medium text-emerald-600 hover:underline"
          >
            {isLogin ? "Don't have an account? Register" : 'Already have an account? Sign in'}
          </button>
        </div>

      </div>
    </div>
  );
}
