"use client";

import { useState, useEffect } from 'react';
import { Cpu, Send, CheckCircle2, AlertCircle, RefreshCw, Bot, ExternalLink, Link2, Unlink } from 'lucide-react';

export default function SettingsPage() {
  const [testing, setTesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [chatIdInput, setChatIdInput] = useState('');
  const [connectedChatId, setConnectedChatId] = useState<string | null>(null);
  const [linking, setLinking] = useState(false);

  useEffect(() => {
    fetchTelegramStatus();
  }, []);

  const fetchTelegramStatus = async () => {
    try {
      const activeUserId = typeof window !== 'undefined' ? localStorage.getItem('active_user_id') : null;
      if (!activeUserId) return;
      const res = await fetch(`http://localhost:8000/api/v1/notifications/telegram/status?user_id=${activeUserId}`);
      const data = await res.json();
      if (data.chat_id) {
        setConnectedChatId(data.chat_id);
      }
    } catch (e) {
      console.error("Failed to load Telegram status:", e);
    }
  };

  const handleLinkChatId = async () => {
    const activeUserId = typeof window !== 'undefined' ? localStorage.getItem('active_user_id') : null;
    if (!activeUserId || !chatIdInput.trim()) return;
    setLinking(true);
    try {
      const res = await fetch('http://localhost:8000/api/v1/notifications/telegram/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: activeUserId, chat_id: chatIdInput.trim() })
      });
      const data = await res.json();
      if (res.ok) {
        setConnectedChatId(chatIdInput.trim());
        setChatIdInput('');
        setStatusMessage({ type: 'success', text: `Telegram connected successfully to Chat ID ${data.chat_id}!` });
      } else {
        setStatusMessage({ type: 'error', text: data.detail || 'Failed to link Telegram account.' });
      }
    } catch (e) {
      setStatusMessage({ type: 'error', text: 'Error connecting to server.' });
    } finally {
      setLinking(false);
    }
  };

  const handleUnlinkChatId = async () => {
    const activeUserId = typeof window !== 'undefined' ? localStorage.getItem('active_user_id') : null;
    if (!activeUserId) return;
    try {
      const res = await fetch('http://localhost:8000/api/v1/notifications/telegram/unlink', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: activeUserId })
      });
      if (res.ok) {
        setConnectedChatId(null);
        setStatusMessage({ type: 'success', text: 'Telegram account unlinked.' });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTestNotification = async () => {
    setTesting(true);
    setStatusMessage(null);
    try {
      const res = await fetch('http://localhost:8000/api/v1/notifications/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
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
    <div className="space-y-6 max-w-4xl mx-auto font-sans">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account & System Settings</h1>
        <p className="text-sm text-slate-500">Manage AI Model Providers and 1-Click Telegram Bot Notifications</p>
      </div>

      {/* AI Provider Config */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
        <div className="flex items-center space-x-3 pb-4 border-b border-slate-200">
          <Cpu className="w-5 h-5 text-sky-600" />
          <h2 className="text-base font-semibold text-slate-800">Pluggable AI Provider Configuration</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Primary AI Provider</label>
            <select className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white font-medium text-slate-800">
              <option value="gemini">Google Gemini 3.6 Flash (Primary)</option>
              <option value="groq">Groq LLaMA 3.3 70B</option>
              <option value="openrouter">OpenRouter Free Models</option>
              <option value="ollama">Ollama (Local Offline Model)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Fallback AI Provider Chain</label>
            <select className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white font-medium text-slate-800">
              <option value="openrouter">OpenRouter Free Models (Fallback)</option>
              <option value="gemini">Google Gemini 3.6 Flash</option>
              <option value="groq">Groq LLaMA 3.3 70B</option>
              <option value="ollama">Ollama (Local Offline Model)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Simplified Telegram Bot Section */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <Send className="w-5 h-5 text-sky-600" />
            <div>
              <h2 className="text-base font-semibold text-slate-800">Telegram Bot Notifications</h2>
              <p className="text-xs text-slate-500">Official Bot Handle: <span className="font-bold text-sky-600">@jobsignal_ai_bot</span></p>
            </div>
          </div>
          {connectedChatId ? (
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Connected (ID: {connectedChatId})
            </span>
          ) : (
            <span className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
              Not Connected
            </span>
          )}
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
              <p className="font-semibold">{statusMessage.type === 'success' ? 'Success!' : 'Notice'}</p>
              <p className="text-xs mt-0.5">{statusMessage.text}</p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <span className="text-xs font-bold text-slate-800 block">Step 1: Open Telegram Bot</span>
            <p className="text-xs text-slate-600">Click the button below to join the official central Telegram Bot on your phone or desktop:</p>
            <a
              href="https://t.me/jobsignal_ai_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Join @AI_JobHunt_Agent_Bot on Telegram</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <span className="text-xs font-bold text-slate-800 block">Step 2: Connect Your Chat ID to Account</span>
            <p className="text-xs text-slate-600">Enter your Telegram Chat ID (get it instantly from <span className="font-bold text-slate-900">@userinfobot</span> on Telegram):</p>
            
            <div className="flex gap-2">
              <input
                type="text"
                value={chatIdInput}
                onChange={(e) => setChatIdInput(e.target.value)}
                placeholder="Paste your Chat ID (e.g. 123456789)..."
                className="flex-1 px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 font-mono text-slate-800 bg-white"
              />
              <button
                onClick={handleLinkChatId}
                disabled={linking || !chatIdInput.trim()}
                className="inline-flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>{linking ? 'Linking...' : 'Connect Account'}</span>
              </button>
            </div>

            {connectedChatId && (
              <div className="pt-2 flex justify-between items-center">
                <span className="text-xs text-slate-500">Currently receiving alerts at Chat ID: <span className="font-mono font-bold text-slate-800">{connectedChatId}</span></span>
                <button
                  onClick={handleUnlinkChatId}
                  className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1"
                >
                  <Unlink className="w-3.5 h-3.5" />
                  Disconnect
                </button>
              </div>
            )}
          </div>

          <div className="pt-2">
            <button
              onClick={handleTestNotification}
              disabled={testing}
              className="inline-flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {testing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5 text-sky-600" />}
              <span>{testing ? 'Sending...' : 'Send Test Notification to Connected Chat'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
