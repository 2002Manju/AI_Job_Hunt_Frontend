"use client";

import { useState, useEffect } from 'react';
import { Cpu, Send, CheckCircle2, AlertCircle, RefreshCw, Bot, ExternalLink, Link2, Unlink, KeyRound, Eye, EyeOff, ShieldCheck, BarChart3 } from 'lucide-react';

export default function SettingsPage() {
  const [testing, setTesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [chatIdInput, setChatIdInput] = useState('');
  const [connectedChatId, setConnectedChatId] = useState<string | null>(null);
  const [linking, setLinking] = useState(false);

  // RapidAPI Key State
  const [rapidApiKeyInput, setRapidApiKeyInput] = useState('');
  const [showRapidApiKey, setShowRapidApiKey] = useState(false);
  const [rapidApiStatus, setRapidApiStatus] = useState<{ configured: boolean; masked_key: string | null } | null>(null);
  const [savingRapidApiKey, setSavingRapidApiKey] = useState(false);
  const [deletingRapidApiKey, setDeletingRapidApiKey] = useState(false);
  const [rapidApiMessage, setRapidApiMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Live 3-Portal Health Check Diagnostic State
  const [portalResults, setPortalResults] = useState<{
    jsearch?: { status: string; message: string; portal_name: string; subscribe_url: string; free_quota: string; code: number };
    naukri?: { status: string; message: string; portal_name: string; subscribe_url: string; free_quota: string; code: number };
    linkedin?: { status: string; message: string; portal_name: string; subscribe_url: string; free_quota: string; code: number };
  } | null>(null);
  const [checkingPortals, setCheckingPortals] = useState(false);

  // Per-Portal Request Usage & Trigger Analytics State
  const [portalUsage, setPortalUsage] = useState<{
    portals?: Record<string, { name: string; used: number; limit: number; free_quota: string }>;
    totals?: { jobs_scanned: number; high_matches: number; telegram_alerts_sent: number; applications_saved: number };
  } | null>(null);

  useEffect(() => {
    fetchTelegramStatus();
    fetchRapidApiStatus();
    fetchPortalUsage();
  }, []);

  const fetchPortalUsage = async () => {
    try {
      const activeUserId = typeof window !== 'undefined' ? localStorage.getItem('active_user_id') : null;
      const url = activeUserId
        ? `http://localhost:8000/api/v1/auth/portal-usage?user_id=${activeUserId}`
        : 'http://localhost:8000/api/v1/auth/portal-usage';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setPortalUsage(data);
      }
    } catch (e) {
      console.error("Failed to load portal usage:", e);
    }
  };

  const handleCheckPortals = async () => {
    setCheckingPortals(true);
    setRapidApiMessage(null);
    try {
      const activeUserId = typeof window !== 'undefined' ? localStorage.getItem('active_user_id') : null;
      const keyToTest = rapidApiKeyInput.trim() || undefined;
      const res = await fetch('http://localhost:8000/api/v1/auth/rapidapi-key/test-portals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: activeUserId, rapidapi_key: keyToTest })
      });
      const data = await res.json();
      if (res.ok && data.portals) {
        setPortalResults(data.portals);
        setRapidApiMessage({ type: 'success', text: 'Health check completed across all 3 portals!' });
      } else {
        setRapidApiMessage({ type: 'error', text: data.detail || 'Could not test portals. Please ensure a valid key is provided.' });
      }
    } catch (e) {
      setRapidApiMessage({ type: 'error', text: 'Error connecting to live test service.' });
    } finally {
      setCheckingPortals(false);
    }
  };

  const fetchRapidApiStatus = async () => {
    try {
      const activeUserId = typeof window !== 'undefined' ? localStorage.getItem('active_user_id') : null;
      const url = activeUserId
        ? `http://localhost:8000/api/v1/auth/rapidapi-key?user_id=${activeUserId}`
        : 'http://localhost:8000/api/v1/auth/rapidapi-key';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setRapidApiStatus(data);
      }
    } catch (e) {
      console.error("Failed to load RapidAPI key status:", e);
    }
  };

  const handleSaveRapidApiKey = async () => {
    if (!rapidApiKeyInput.trim()) return;
    setSavingRapidApiKey(true);
    setRapidApiMessage(null);
    try {
      const activeUserId = typeof window !== 'undefined' ? localStorage.getItem('active_user_id') : null;
      const res = await fetch('http://localhost:8000/api/v1/auth/rapidapi-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: activeUserId,
          rapidapi_key: rapidApiKeyInput.trim()
        })
      });
      const data = await res.json();
      if (res.ok) {
        setRapidApiStatus({ configured: true, masked_key: data.masked_key });
        setRapidApiKeyInput('');
        setRapidApiMessage({ type: 'success', text: data.message || 'RapidAPI key saved successfully!' });
      } else {
        setRapidApiMessage({ type: 'error', text: data.detail || 'Failed to save RapidAPI key. Please check key validity.' });
      }
    } catch (e) {
      setRapidApiMessage({ type: 'error', text: 'Error connecting to backend server.' });
    } finally {
      setSavingRapidApiKey(false);
    }
  };

  const handleDeleteRapidApiKey = async () => {
    setDeletingRapidApiKey(true);
    setRapidApiMessage(null);
    try {
      const activeUserId = typeof window !== 'undefined' ? localStorage.getItem('active_user_id') : null;
      const url = activeUserId
        ? `http://localhost:8000/api/v1/auth/rapidapi-key?user_id=${activeUserId}`
        : 'http://localhost:8000/api/v1/auth/rapidapi-key';
      const res = await fetch(url, { method: 'DELETE' });
      if (res.ok) {
        setRapidApiStatus({ configured: false, masked_key: null });
        setRapidApiMessage({ type: 'success', text: 'Reverted to system default RapidAPI key.' });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDeletingRapidApiKey(false);
    }
  };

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

      {/* Per-Portal Request Usage & Trigger Analytics Card */}
      {portalUsage && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div className="flex items-center space-x-3">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              <div>
                <h2 className="text-base font-semibold text-slate-800">Per-Portal API Request Usage & Trigger Analytics</h2>
                <p className="text-xs text-slate-500">Live tracker for monthly free API requests used across connected portals</p>
              </div>
            </div>
            <button
              onClick={fetchPortalUsage}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              title="Refresh Usage"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* 4 Portal Quota Progress Bars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* JSearch */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  🌐 <span>JSearch API (Google / Indeed)</span>
                </span>
                <span className="font-mono font-bold text-indigo-600">
                  {portalUsage.portals?.jsearch?.used ?? 0} / 200 calls
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, ((portalUsage.portals?.jsearch?.used ?? 0) / 200) * 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Free Tier Plan: 200 requests/month</span>
                <span className="font-bold text-emerald-700">
                  {Math.max(0, 200 - (portalUsage.portals?.jsearch?.used ?? 0))} remaining
                </span>
              </div>
            </div>

            {/* Naukri */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  🇮🇳 <span>Naukri Jobs Scraper API</span>
                </span>
                <span className="font-mono font-bold text-sky-600">
                  {portalUsage.portals?.naukri?.used ?? 0} / 50 calls
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-sky-600 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, ((portalUsage.portals?.naukri?.used ?? 0) / 50) * 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Free Tier Plan: 50 requests/month</span>
                <span className="font-bold text-emerald-700">
                  {Math.max(0, 50 - (portalUsage.portals?.naukri?.used ?? 0))} remaining
                </span>
              </div>
            </div>

            {/* LinkedIn */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  💼 <span>LinkedIn Job Search API</span>
                </span>
                <span className="font-mono font-bold text-purple-600">
                  {portalUsage.portals?.linkedin?.used ?? 0} / 20 calls
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-purple-600 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, ((portalUsage.portals?.linkedin?.used ?? 0) / 20) * 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Free Tier Plan: 20 requests/month</span>
                <span className="font-bold text-emerald-700">
                  {Math.max(0, 20 - (portalUsage.portals?.linkedin?.used ?? 0))} remaining
                </span>
              </div>
            </div>

            {/* Wellfound */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  🚀 <span>Wellfound & Company Career Pages</span>
                </span>
                <span className="font-mono font-bold text-emerald-600">
                  {portalUsage.portals?.wellfound?.used ?? 0} calls
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full w-full opacity-60"></div>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Direct Web Collector</span>
                <span className="font-bold text-emerald-700">Unlimited Free</span>
              </div>
            </div>
          </div>

          {/* Trigger Stats Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-100 text-center">
            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Jobs Scanned</span>
              <span className="text-xl font-black text-slate-900 mt-1 block">
                {portalUsage.totals?.jobs_scanned ?? 0}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">High Fit Matches</span>
              <span className="text-xl font-black text-indigo-600 mt-1 block">
                {portalUsage.totals?.high_matches ?? 0}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Telegram Alerts</span>
              <span className="text-xl font-black text-sky-600 mt-1 block">
                {portalUsage.totals?.telegram_alerts_sent ?? 0}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Saved Applications</span>
              <span className="text-xl font-black text-emerald-600 mt-1 block">
                {portalUsage.totals?.applications_saved ?? 0}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* RapidAPI Personal Key Integration Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <KeyRound className="w-5 h-5 text-indigo-600" />
            <div>
              <h2 className="text-base font-semibold text-slate-800">RapidAPI Key Integration (Personal Search Quota)</h2>
              <p className="text-xs text-slate-500">One key unlocks Naukri, LinkedIn, and JSearch using your personal free quota</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCheckPortals}
              disabled={checkingPortals}
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingPortals ? 'animate-spin text-indigo-600' : 'text-slate-500'}`} />
              <span>{checkingPortals ? 'Testing 3 Portals...' : 'Test 3 Portals Status'}</span>
            </button>
            {rapidApiStatus?.configured ? (
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Personal Key Active
              </span>
            ) : (
              <span className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                Using System Shared Key
              </span>
            )}
          </div>
        </div>

        {rapidApiMessage && (
          <div className={`p-4 rounded-xl text-sm flex items-start space-x-3 ${
            rapidApiMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}>
            {rapidApiMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-semibold">{rapidApiMessage.type === 'success' ? 'Status' : 'Notice'}</p>
              <p className="text-xs mt-0.5">{rapidApiMessage.text}</p>
            </div>
          </div>
        )}

        {/* STEP 1: Required Portals Checklist with 1-Click Subscribe Links */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
              Step 1: Subscribe to the 3 Free Job APIs on RapidAPI (Using Your Account)
            </span>
            <span className="text-[11px] text-slate-400">All 3 use the same single key below</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Portal 1: JSearch */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">1. JSearch API</span>
                {portalResults?.jsearch ? (
                  portalResults.jsearch.status === 'active' ? (
                    <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">🟢 Active</span>
                  ) : portalResults.jsearch.status === 'quota_exceeded' ? (
                    <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">🟡 Subscribed (Quota Full)</span>
                  ) : portalResults.jsearch.status === 'not_subscribed' ? (
                    <span className="bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded text-[10px]">🔴 Not Subscribed</span>
                  ) : (
                    <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px]">{portalResults.jsearch.status}</span>
                  )
                ) : (
                  <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-[10px]">200 free/mo</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">Collects from Indeed, Google Jobs, Glassdoor & LinkedIn.</p>
              {portalResults?.jsearch?.message && (
                <p className="text-[10px] font-mono text-slate-600 italic bg-white p-1 rounded border border-slate-200">
                  {portalResults.jsearch.message}
                </p>
              )}
              <a
                href="https://rapidapi.com/letscrape-6bRBa3qguO5/api/jsearch/pricing"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 underline pt-1"
              >
                <span>1-Click Subscribe Free ($0/mo)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Portal 2: Naukri Scraper */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">2. Naukri Jobs API</span>
                {portalResults?.naukri ? (
                  portalResults.naukri.status === 'active' ? (
                    <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">🟢 Active</span>
                  ) : portalResults.naukri.status === 'quota_exceeded' ? (
                    <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">🟡 Subscribed (Quota Full)</span>
                  ) : portalResults.naukri.status === 'not_subscribed' ? (
                    <span className="bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded text-[10px]">🔴 Not Subscribed</span>
                  ) : (
                    <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px]">{portalResults.naukri.status}</span>
                  )
                ) : (
                  <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-[10px]">50 free/mo</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">Pulls real-time Indian job postings directly from Naukri.com.</p>
              {portalResults?.naukri?.message && (
                <p className="text-[10px] font-mono text-slate-600 italic bg-white p-1 rounded border border-slate-200">
                  {portalResults.naukri.message}
                </p>
              )}
              <a
                href="https://rapidapi.com/mholdb/api/naukri-jobs-scraper-api/pricing"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 underline pt-1"
              >
                <span>1-Click Subscribe Free ($0/mo)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Portal 3: LinkedIn Job Search */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">3. LinkedIn Jobs API</span>
                {portalResults?.linkedin ? (
                  portalResults.linkedin.status === 'active' ? (
                    <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">🟢 Active</span>
                  ) : portalResults.linkedin.status === 'quota_exceeded' ? (
                    <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">🟡 Subscribed (Quota Full)</span>
                  ) : portalResults.linkedin.status === 'not_subscribed' ? (
                    <span className="bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded text-[10px]">🔴 Not Subscribed</span>
                  ) : (
                    <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px]">{portalResults.linkedin.status}</span>
                  )
                ) : (
                  <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-[10px]">20 free/mo</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">Pulls direct LinkedIn Indian engineering and tech roles.</p>
              {portalResults?.linkedin?.message && (
                <p className="text-[10px] font-mono text-slate-600 italic bg-white p-1 rounded border border-slate-200">
                  {portalResults.linkedin.message}
                </p>
              )}
              <a
                href="https://rapidapi.com/openwebninja/api/linkedin-job-search-api/pricing"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 underline pt-1"
              >
                <span>1-Click Subscribe Free ($0/mo)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* STEP 2: Key Input & Save */}
        <div className="space-y-4 pt-2">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <span className="text-xs font-bold text-slate-800 block">
              Step 2: Copy Your Account's RapidAPI Key & Paste Below:
            </span>
            <p className="text-xs text-slate-600 leading-relaxed">
              Find your <span className="font-mono font-bold text-slate-800">X-RapidAPI-Key</span> on any of the subscribed API pages above (under "Header Parameters") or in your RapidAPI Developer Dashboard, paste it here, and click <b>Verify & Save Key</b>.
            </p>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type={showRapidApiKey ? "text" : "password"}
                  value={rapidApiKeyInput}
                  onChange={(e) => setRapidApiKeyInput(e.target.value)}
                  placeholder={rapidApiStatus?.configured && rapidApiStatus?.masked_key ? `Saved Key: ${rapidApiStatus.masked_key}` : "Paste your X-RapidAPI-Key (e.g. 7da0b7be5dmsh3b...)"}
                  className="w-full px-3.5 py-2 pr-10 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 font-mono text-slate-800 bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowRapidApiKey(!showRapidApiKey)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showRapidApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                onClick={handleSaveRapidApiKey}
                disabled={savingRapidApiKey || !rapidApiKeyInput.trim()}
                className="inline-flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors disabled:opacity-50 shadow-xs"
              >
                {savingRapidApiKey ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verify & Save Key</span>
                  </>
                )}
              </button>
            </div>

            {rapidApiStatus?.configured && (
              <div className="pt-2 flex justify-between items-center border-t border-slate-200/80">
                <span className="text-xs text-slate-500">
                  Active Custom Key: <span className="font-mono font-bold text-slate-800">{rapidApiStatus.masked_key}</span>
                </span>
                <button
                  onClick={handleDeleteRapidApiKey}
                  disabled={deletingRapidApiKey}
                  className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 disabled:opacity-50"
                >
                  <Unlink className="w-3.5 h-3.5" />
                  {deletingRapidApiKey ? 'Reverting...' : 'Revert to System Default'}
                </button>
              </div>
            )}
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
