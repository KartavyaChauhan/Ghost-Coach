import { useEffect, useRef, useState } from 'react';
import { api } from '../utils/api';
import { MessageCircle, Send, Loader2, Bot } from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'coach';
  text: string;
}

type ChatWidgetProps = Readonly<{
  sessionId: number;
}>;

export default function ChatWidget({ sessionId }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isTyping]);

  const handleSend = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!message.trim()) return;

    // Add user message to UI immediately
    const userMsg = message;
    setChatHistory((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setMessage('');
    setIsTyping(true);

    try {
      const response = await api.post('/coach/chat', {
        session_id: sessionId,
        message: userMsg,
      });

      setChatHistory((prev) => [...prev, { sender: 'coach', text: response.data.reply }]);
    } catch {
      setChatHistory((prev) => [...prev, { sender: 'coach', text: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="mt-4 border-t pt-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 font-medium text-emerald-600 transition hover:text-emerald-700"
      >
        <MessageCircle size={18} />
        {isOpen ? 'Close Coach Chat' : 'Ask a follow-up question'}
      </button>

      {isOpen && (
        <div className="mt-4 flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
          {/* Chat History Area */}
          <div className="flex h-64 flex-col space-y-4 overflow-y-auto p-4">
            {chatHistory.length === 0 ? (
              <div className="m-auto flex flex-col items-center text-center text-gray-500">
                <Bot size={32} className="mb-2 opacity-50" />
                <p className="text-sm">Ask me how to execute these drills or fix these flaws.</p>
              </div>
            ) : (
              chatHistory.map((msg, idx) => (
                <div
                  key={`${msg.sender}-${idx}`}
                  className={`max-w-[85%] rounded-lg p-3 text-sm ${
                    msg.sender === 'user'
                      ? 'self-end rounded-br-none bg-emerald-600 text-white'
                      : 'self-start rounded-bl-none border border-gray-200 bg-white text-gray-800 shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
              ))
            )}
            {isTyping && (
              <div className="flex self-start items-center gap-2 rounded-lg rounded-bl-none border border-gray-200 bg-white p-3 text-sm text-gray-500 shadow-sm">
                <Loader2 size={14} className="animate-spin" /> Coach is typing...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} className="flex gap-2 border-t bg-white p-3">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="E.g. How do I keep my head still?"
              className="flex-1 rounded-lg border-transparent bg-gray-100 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-200"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={isTyping || !message.trim()}
              className="flex items-center justify-center rounded-lg bg-emerald-600 p-2 text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}