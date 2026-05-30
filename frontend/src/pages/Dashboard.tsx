import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { api } from '../utils/api';
import { Upload, Activity, CheckCircle, AlertTriangle, Target, Zap, Loader2 } from 'lucide-react';

interface CoachingReport {
  overall_score: number;
  strengths: string[];
  flaws: string[];
  priority_fix: string;
  drill_suggestion: string;
  confidence_level: string;
}

function parseArray(value: unknown) {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

export default function Dashboard() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<CoachingReport | null>(null);

  // Parse user context safely
  const userStr = localStorage.getItem('ghost_coach_user');
  let user = { full_name: 'Player', sport: 'Cricket', position: '', experience_level: '' };

  if (userStr) {
    try {
      user = JSON.parse(userStr);
    } catch {
      user = { full_name: 'Player', sport: 'Cricket', position: '', experience_level: '' };
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setReport(null); // Clear old report if they upload a new image
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('stance_image', selectedFile);

    try {
      // The JWT token is automatically added by our axios interceptor!
      const response = await api.post('/coach/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // Parse the strengths/flaws if they come back as stringified JSON from our backend
      const rawSession = response.data.session;
      setReport({
        overall_score: rawSession.overall_score,
        strengths: parseArray(rawSession.strengths),
        flaws: parseArray(rawSession.flaws),
        priority_fix: rawSession.priority_fix,
        drill_suggestion: rawSession.drill_suggestion,
        confidence_level: rawSession.confidence_level
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to analyze stance. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  let scoreClass = 'text-red-500';
  if (report) {
    if (report.overall_score >= 7) {
      scoreClass = 'text-emerald-500';
    } else if (report.overall_score >= 4) {
      scoreClass = 'text-yellow-500';
    }
  }

  const confidenceLabel = report?.confidence_level ? `Confidence: ${report.confidence_level}` : '';

  let resultsContent;
  if (loading) {
    resultsContent = (
      <div className="flex h-full flex-col items-center justify-center p-12 text-gray-400">
        <Loader2 className="mb-4 h-12 w-12 animate-spin text-emerald-500" />
        <p>Ghost Coach is analyzing your technique...</p>
      </div>
    );
  } else if (report) {
    resultsContent = (
      <div className="space-y-6 p-6">

        <div className="flex items-center justify-between border-b pb-4">
          <h3 className="text-xl font-bold text-gray-800">Coaching Report</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Score:</span>
            <span className={`text-2xl font-extrabold ${scoreClass}`}>
              {report.overall_score}/10
            </span>
          </div>
        </div>

        <div>
          <h4 className="mb-2 flex items-center gap-2 font-semibold text-emerald-700"><CheckCircle size={18} /> Strengths</h4>
          <ul className="list-disc space-y-1 pl-5 text-sm text-gray-600">
            {report.strengths.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>

        <div>
          <h4 className="mb-2 flex items-center gap-2 font-semibold text-red-600"><AlertTriangle size={18} /> Areas to Improve</h4>
          <ul className="list-disc space-y-1 pl-5 text-sm text-gray-600">
            {report.flaws.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>

        <div className="rounded-lg border border-amber-100 bg-amber-50 p-4">
          <h4 className="mb-1 flex items-center gap-2 font-semibold text-amber-800"><Target size={18} /> Priority Fix</h4>
          <p className="text-sm text-amber-900">{report.priority_fix}</p>
        </div>

        <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
          <h4 className="mb-1 flex items-center gap-2 font-semibold text-blue-800"><Zap size={18} /> Drill Suggestion</h4>
          <p className="text-sm text-blue-900">{report.drill_suggestion}</p>
        </div>

        {confidenceLabel && (
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{confidenceLabel}</p>
        )}

      </div>
    );
  } else {
    resultsContent = (
      <div className="flex h-full flex-col items-center justify-center p-12 text-center text-gray-400">
        <Activity className="mb-4 h-12 w-12 opacity-20" />
        <p>Upload a photo and click analyze to see your coaching report here.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Header Section */}
      <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Welcome, {user.full_name}</h2>
          <p className="text-gray-500">Ready for your next {user.sport} coaching session?</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2 font-semibold text-emerald-700">
          <Activity size={20} />
          {user.position || 'Player'} • {user.experience_level || 'Beginner'}
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Upload Section */}
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          {previewUrl ? (
            <div className="w-full space-y-4">
              <img src={previewUrl} alt="Stance Preview" className="h-64 w-full rounded-lg object-cover shadow" />
              <div className="flex gap-4">
                <label className="flex-1 cursor-pointer rounded-lg bg-gray-100 py-3 text-center font-medium text-gray-700 transition hover:bg-gray-200">
                  <span>Change Photo</span>
                  <input type="file" className="hidden" accept="image/jpeg, image/png" onChange={handleFileChange} />
                </label>
                <button
                  onClick={handleUpload}
                  disabled={loading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="animate-spin" size={20} /> : 'Analyze Stance'}
                </button>
              </div>
            </div>
          ) : (
            <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-12 transition hover:bg-gray-50">
              <Upload className="mb-4 h-12 w-12 text-gray-400" />
              <span className="font-medium text-gray-600">Click to upload stance photo</span>
              <span className="mt-2 text-sm text-gray-400">JPEG/PNG, max 5MB</span>
              <input type="file" className="hidden" accept="image/jpeg, image/png" onChange={handleFileChange} />
            </label>
          )}

          {error && (
            <div className="mt-4 w-full rounded-lg bg-red-50 p-3 text-center text-sm text-red-600">
              {error}
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="min-h-[400px] overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          {resultsContent}
        </div>
      </div>
    </div>
  );
}
