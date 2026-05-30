import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Calendar, CheckCircle, AlertTriangle, Target, Zap, Loader2 } from 'lucide-react';
import ChatWidget from '../components/ChatWidget';

function getScoreClass(overallScore: number) {
  if (overallScore >= 7) {
    return 'text-emerald-500';
  }

  if (overallScore >= 4) {
    return 'text-yellow-500';
  }

  return 'text-red-500';
}

export default function HistoryPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/coach/history');
        setSessions(response.data);
      } catch (error) {
        console.error("Failed to fetch history", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-emerald-500 w-8 h-8" /></div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Session History</h2>

      {sessions.length === 0 ? (
        <div className="bg-white p-8 text-center rounded-xl border text-gray-500">
          No coaching sessions found. Upload a photo on the Dashboard to get started!
        </div>
      ) : (
        sessions.map((session) => {
          const strengths = typeof session.strengths === 'string' ? JSON.parse(session.strengths) : session.strengths;
          const flaws = typeof session.flaws === 'string' ? JSON.parse(session.flaws) : session.flaws;
          const scoreClass = getScoreClass(session.overall_score);

          return (
            <div key={session.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              
              {/* Header with Photo and Score */}
              <div className="flex justify-between items-start mb-6 border-b pb-6">
                <div className="flex gap-4">
                  <img 
                    src={`http://localhost:5000${session.image_url}`} 
                    alt="Stance Snapshot" 
                    className="w-24 h-24 object-cover rounded-lg border border-gray-200 shadow-sm"
                  />
                  <div className="flex flex-col justify-center">
                    <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                      <Calendar size={16} />
                      {new Date(session.created_at).toLocaleDateString()} at {new Date(session.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                    <div className="font-bold text-gray-800 text-lg">Coaching Analysis</div>
                  </div>
                </div>
                <div className="text-right flex flex-col justify-center">
                  <span className="text-sm text-gray-400 font-medium uppercase tracking-wider">Score</span>
                  <div className={`text-3xl font-black ${scoreClass}`}>
                    {session.overall_score}/10
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="flex items-center gap-1 font-semibold text-emerald-700 text-sm mb-1"><CheckCircle size={14}/> Strengths</h4>
                    <ul className="list-disc pl-5 text-sm text-gray-600 space-y-1">
                      {strengths.map((s: string) => <li key={s}>{s}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="flex items-center gap-1 font-semibold text-red-600 text-sm mb-1"><AlertTriangle size={14}/> Fixes</h4>
                    <ul className="list-disc pl-5 text-sm text-gray-600 space-y-1">
                      {flaws.map((f: string) => <li key={f}>{f}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
                  <h4 className="flex items-center gap-1 font-semibold text-amber-800 text-sm mb-1"><Target size={14}/> Priority Fix</h4>
                  <p className="text-sm text-amber-900">{session.priority_fix}</p>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                  <h4 className="flex items-center gap-1 font-semibold text-blue-800 text-sm mb-1"><Zap size={14}/> Drill</h4>
                  <p className="text-sm text-blue-900">{session.drill_suggestion}</p>
                </div>
                
                <ChatWidget sessionId={session.id} />
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}