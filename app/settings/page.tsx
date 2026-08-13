import { Settings, Cpu, Send } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>
        <p className="text-sm text-slate-500">Configure AI Providers, Telegram notifications, and environment options</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm">
        <div className="flex items-center space-x-3 pb-4 border-b border-slate-200">
          <Cpu className="w-5 h-5 text-sky-600" />
          <h2 className="text-base font-semibold text-slate-800">Pluggable AI Provider Configuration</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Primary AI Provider</label>
            <select className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white">
              <option value="gemini">Google Gemini (Recommended)</option>
              <option value="groq">Groq LLaMA 3</option>
              <option value="openrouter">OpenRouter Free Models</option>
              <option value="ollama">Ollama (Local Offline Model)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Fallback AI Provider</label>
            <select className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white">
              <option value="openrouter">OpenRouter Free Models</option>
              <option value="groq">Groq LLaMA 3</option>
              <option value="ollama">Ollama (Local Offline Model)</option>
              <option value="gemini">Google Gemini</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-sm">
        <div className="flex items-center space-x-3 pb-4 border-b border-slate-200">
          <Send className="w-5 h-5 text-sky-600" />
          <h2 className="text-base font-semibold text-slate-800">Telegram Notification Settings</h2>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Telegram Bot Token</label>
            <input
              type="password"
              placeholder="••••••••••••••••••••••••••••••••"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none font-mono"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Telegram Chat ID</label>
            <input
              type="text"
              placeholder="e.g. 123456789"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
