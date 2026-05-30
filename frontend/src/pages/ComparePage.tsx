import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { Calendar, Loader2, GitCompare } from 'lucide-react';

function getScoreClass(score: number) {
  if (score >= 7) {
    return 'text-emerald-500';
  }

  if (score >= 4) {
    return 'text-yellow-500';
  }

  return 'text-red-500';
}

export default function ComparePage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [comparisonText, setComparisonText] = useState<string | null>(null);
  const [isComparing, setIsComparing] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/coach/history');
        setSessions(response.data);
      } catch (error) {
        console.error('Failed to fetch history', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const toggleSelection = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((sessionId) => sessionId !== id));
    } else if (selectedIds.length < 2) {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleCompare = async () => {
    if (selectedIds.length !== 2) return;
    setIsComparing(true);
    setComparisonText(null);

    try {
      const response = await api.post('/coach/compare', {
        session_id_1: selectedIds[0],
        session_id_2: selectedIds[1],
      });
      setComparisonText(response.data.comparison);
    } catch (error) {
      console.error('Comparison failed', error);
      setComparisonText('Failed to generate comparison. Please try again.');
    } finally {
      setIsComparing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-gray-800">Compare Progress</h2>
        <p className="mt-2 text-gray-500">Select exactly two sessions below to generate an AI progress report.</p>
      </div>

      {comparisonText && (
        <div className="mb-8 rounded-xl border-2 border-indigo-200 bg-indigo-50 p-6 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-indigo-900">
            <GitCompare size={24} /> AI Progress Report
          </h3>
          <p className="whitespace-pre-wrap leading-relaxed text-indigo-950">{comparisonText}</p>
        </div>
      )}

      <div className="sticky top-4 z-10 flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="font-medium text-gray-600">{selectedIds.length}/2 Sessions Selected</div>
        <button
          onClick={handleCompare}
          disabled={selectedIds.length !== 2 || isComparing}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {isComparing ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitCompare size={18} />}
          {isComparing ? 'Analyzing...' : 'Analyze Progress'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {sessions.map((session) => {
          const isSelected = selectedIds.includes(session.id);
          const scoreClass = getScoreClass(session.overall_score);

          return (
            <button
              key={session.id}
              onClick={() => toggleSelection(session.id)}
              type="button"
              aria-pressed={isSelected}
              className={`overflow-hidden rounded-xl border-2 text-left transition-all duration-200 ${isSelected ? 'border-indigo-500 shadow-md ring-4 ring-indigo-100' : 'border-gray-200 hover:border-indigo-300'}`}
            >
              <img
                src={`http://localhost:5000${session.image_url}`}
                alt="Stance"
                className="h-40 w-full bg-gray-100 object-cover"
              />
              <div className="bg-white p-4">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs font-medium text-gray-500">
                    <Calendar size={14} />
                    {new Date(session.created_at).toLocaleDateString()}
                  </div>
                  <div className={`font-bold ${scoreClass}`}>
                    {session.overall_score}/10
                  </div>
                </div>
                <div className="truncate text-xs text-gray-500">Score: {session.overall_score}/10 Analysis</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}