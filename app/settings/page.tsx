"use client";

import { useState } from 'react';
import { Cpu, Send, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export default function SettingsPage() {
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [testing, setTesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleTestNotification = async () => {
    setTesting(true);
    setStatusMessage(null);
    try {
      const res = await fetch('http://localhost:8000/api/v1/notifications/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bot_token: botToken || undefined,
          chat_id: chatId || undefined
        })
      });

      const data = await res.json();
      if (res.ok && data.status === 'success') {
        setStatusMessage({ type: 'success', text: data.message });
      } else {
        setStatusMessage({ type: 'error', text: data.message || 'Failed to dispatch Telegram notification.' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: 'Error connecting to backend notification service.' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>
        <p className="text-sm text-slate-500">Configure AI Providers, Telegram notifications, and environment options</p>
      </div>

      {/* AI Provider Config */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm">
        <div className="flex items-center space-x-3 pb-4 border-b border-slate-200">
          <Cpu className="w-5 h-5 text-sky-600" />
          <h2 className="text-base font-semibold text-slate-800">Pluggable AI Provider Configuration</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Primary AI Provider</label>
            <select className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white">
              <option value="groq">Groq LLaMA 3.3 70B (Primary)</option>
              <option value="gemini">Google Gemini 3.6 Flash</option>
              <option value="openrouter">OpenRouter Free Models</option>
              <option value="ollama">Ollama (Local Offline Model)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Fallback AI Provider Chain</label>
            <select className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white">
              <option value="gemini">Google Gemini 3.6 Flash</option>
              <option value="openrouter">OpenRouter Free Models</option>
              <option value="groq">Groq LLaMA 3.3 70B</option>
              <option value="ollama">Ollama (Local Offline Model)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Telegram Config */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <Send className="w-5 h-5 text-sky-600" />
            <h2 className="text-base font-semibold text-slate-800">Telegram Real-Time Alert Settings</h2>
          </div>
          <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            Active Channel
          </span>
        </div>

        {statusMessage && (
          <div className={`p-4 rounded-xl text-sm flex items-start space-x-3 ${
            statusMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}>
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-semibold">{statusMessage.type === 'success' ? 'Notification Sent!' : 'Delivery Failed'}</p>
              <p className="text-xs mt-0.5">{statusMessage.text}</p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Telegram Bot Token</label>
            <input
              type="text"
              value={botToken}
              onChange={(e) => setBotToken(e.target.value)}
              placeholder="e.g. 123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ (Optional override)"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none font-mono"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Telegram Chat ID</label>
            <input
              type="text"
              value={chatId}
              onChange={(e) => setChatId(e.target.value)}
              placeholder="e.g. 987654321 (Optional override)"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none font-mono"
            />
          </div>

          <div className="pt-2">
            <button
              onClick={handleTestNotification}
              disabled={testing}
              className="inline-flex items-center space-x-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm disabled:opacity-50"
            >
              {testing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{testing ? 'Dispatching Test Alert...' : 'Send Test Telegram Alert'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
