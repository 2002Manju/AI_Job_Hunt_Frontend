"use client";

import { useState } from 'react';
import Link from 'next/link';
import { 
  Smartphone, 
  Sparkles, 
  ExternalLink, 
  LayoutDashboard, 
  FileText, 
  Briefcase, 
  Sliders, 
  CheckSquare, 
  Settings, 
  Send, 
  Menu, 
  Bell, 
  User, 
  Search,
  CheckCircle2,
  RefreshCw,
  Building2,
  ArrowUpRight
} from 'lucide-react';

export default function MobilePreviewPage() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'resume' | 'jobs' | 'applications' | 'preferences'>('dashboard');
  const [selectedDevice, setSelectedDevice] = useState<'iphone' | 'pixel' | 'compact'>('iphone');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedPortal, setSelectedPortal] = useState('all');
  const [selectedMode, setSelectedMode] = useState('all');

  const deviceWidths = {
    iphone: 'w-[390px] h-[800px]',
    pixel: 'w-[412px] h-[830px]',
    compact: 'w-[360px] h-[760px]',
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 flex flex-col items-center">
      {/* Top Banner */}
      <div className="text-center max-w-2xl mb-8">
        <div className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-400/30 text-sky-400 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          Interactive Mobile Studio
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">
          Mobile Responsive Design Preview
        </h1>
        <p className="text-sm text-slate-400">
          Switch between tabs inside the mobile frame below, or launch any page in a full browser tab.
        </p>
      </div>

      {/* Browser Tab Launchers */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8 max-w-4xl">
        {[
          { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
          { name: 'Job Matches', href: '/jobs', icon: Briefcase },
          { name: 'Resume Studio', href: '/resume', icon: FileText },
          { name: 'Preferences', href: '/preferences', icon: Sliders },
          { name: 'Applications', href: '/applications', icon: CheckSquare },
          { name: 'Settings', href: '/settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.name}
              href={tab.href}
              target="_blank"
              className="inline-flex items-center gap-1.5 bg-slate-900/90 hover:bg-sky-600 border border-slate-800 hover:border-sky-500 text-slate-300 hover:text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shadow-xs"
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.name}</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </Link>
          );
        })}
      </div>

      {/* Device Controls Bar */}
      <div className="flex flex-wrap items-center justify-center gap-3 bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-2xl mb-8 backdrop-blur-md">
        <button
          onClick={() => setSelectedDevice('iphone')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            selectedDevice === 'iphone'
              ? 'bg-sky-500/20 text-sky-400 border border-sky-400/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          iPhone 16 Pro (390px)
        </button>
        <button
          onClick={() => setSelectedDevice('pixel')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            selectedDevice === 'pixel'
              ? 'bg-sky-500/20 text-sky-400 border border-sky-400/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Pixel 8 (412px)
        </button>
        <button
          onClick={() => setSelectedDevice('compact')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            selectedDevice === 'compact'
              ? 'bg-sky-500/20 text-sky-400 border border-sky-400/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Compact (360px)
        </button>
        <div className="w-px h-5 bg-slate-800" />
        <button
          onClick={() => setIsDrawerOpen(!isDrawerOpen)}
          className="text-xs font-semibold text-slate-300 hover:text-sky-400 px-2 py-1"
        >
          Toggle Drawer
        </button>
      </div>

      {/* Phone Mockup Frame */}
      <div className={`relative ${deviceWidths[selectedDevice]} bg-black rounded-[52px] p-3 shadow-2xl ring-4 ring-slate-800 border-2 border-slate-700/60 transition-all duration-300 flex flex-col`}>
        {/* Inner Phone Screen */}
        <div className="w-full h-full bg-slate-950 rounded-[42px] overflow-hidden flex flex-col relative border border-slate-800/80">
          
          {/* Dynamic Island */}
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-full z-50 flex items-center justify-between px-2.5">
            <div className="w-2 h-2 rounded-full bg-slate-900" />
            <div className="w-2.5 h-2.5 rounded-full bg-slate-950 border border-slate-800" />
          </div>

          {/* Status Bar */}
          <div className="h-11 px-6 pt-2.5 flex items-center justify-between text-[11px] font-bold text-slate-300 z-40">
            <span>9:41</span>
            <div className="flex items-center gap-1.5">
              <span>5G</span>
              <span>100%</span>
            </div>
          </div>

          {/* Mobile Header */}
          <div className="h-13 px-4 flex items-center justify-between border-b border-slate-900 bg-slate-950/90 backdrop-blur-md z-30">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-sky-500 flex items-center justify-center text-white text-xs font-bold">
                AI
              </div>
              <div>
                <span className="font-bold text-xs text-white block leading-none">Job Hunt Copilot</span>
                <span className="text-[9px] text-sky-400 font-medium">● Autonomous Mode</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setIsDrawerOpen(true)} className="p-1.5 text-slate-400 hover:text-white">
                <Menu className="w-4 h-4" />
              </button>
              <div className="p-1.5 text-slate-400 relative">
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-rose-500 rounded-full" />
              </div>
              <div className="w-7 h-7 rounded-full bg-sky-600 text-white flex items-center justify-center text-xs font-bold">
                AJ
              </div>
            </div>
          </div>

          {/* Mobile Screen Content */}
          <div className="flex-1 overflow-y-auto p-3.5 pb-20 no-scrollbar space-y-4">
            
            {/* TAB: DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="space-y-3.5 animate-in fade-in duration-200">
                <div>
                  <h2 className="text-lg font-bold text-white leading-tight">Hey, Alex! 👋</h2>
                  <p className="text-[11px] text-slate-400">14 new high-compatibility listings today</p>
                </div>

                {/* 2x2 KPI Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Live Jobs</p>
                    <p className="text-xl font-extrabold text-white">1,420</p>
                    <span className="text-[10px] text-emerald-400 font-semibold">↑ +14 new</span>
                  </div>
                  <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Match Quality</p>
                    <p className="text-xl font-extrabold text-white">94%</p>
                    <span className="text-[10px] text-emerald-400 font-semibold">8 &ge; 85%</span>
                  </div>
                  <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Resumes</p>
                    <p className="text-xl font-extrabold text-white">2 CVs</p>
                    <span className="text-[10px] text-sky-400 font-semibold">Active: Lead.pdf</span>
                  </div>
                  <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
                    <p className="text-[10px] font-bold uppercase text-slate-500">API Calls</p>
                    <p className="text-xl font-extrabold text-white">186</p>
                    <span className="text-[10px] text-purple-400 font-semibold">Remaining</span>
                  </div>
                </div>

                {/* Telegram Instant Alert Card */}
                <div className="bg-gradient-to-r from-sky-950 via-slate-900 to-sky-900/50 border border-sky-800/60 p-3 rounded-2xl">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Send className="w-3.5 h-3.5 text-sky-400" />
                    <span className="text-[10px] font-bold text-sky-300">Telegram Instant Bot</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-tight">
                    Receive instant push notifications for &ge;80% matching jobs.
                  </p>
                  <a
                    href="https://t.me/jobsignal_ai_bot"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs py-1.5 rounded-xl transition-all"
                  >
                    <span>Connect @jobsignal_ai_bot</span>
                  </a>
                </div>

                {/* Featured Match Card */}
                <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        NAUKRI
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1">Senior Full Stack AI Engineer</h4>
                      <p className="text-[10px] text-slate-400">TechCorp • Bangalore (Hybrid)</p>
                    </div>
                    <div className="bg-emerald-500 text-slate-950 font-extrabold text-xs px-2 py-1 rounded-xl">
                      96%
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 text-[9px] text-slate-300">
                    <span className="bg-slate-800 px-1.5 py-0.5 rounded">React</span>
                    <span className="bg-slate-800 px-1.5 py-0.5 rounded">FastAPI</span>
                    <span className="bg-slate-800 px-1.5 py-0.5 rounded">PostgreSQL</span>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button className="flex-1 bg-sky-500 text-slate-950 font-bold text-[11px] py-1.5 rounded-xl">
                      1-Click Quick Apply
                    </button>
                    <button className="bg-slate-800 text-slate-300 font-semibold text-[11px] px-3 py-1.5 rounded-xl">
                      Save
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: JOB MATCHES */}
            {activeTab === 'jobs' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">AI Job Feed</h3>
                  <button className="text-[10px] text-sky-400 font-bold flex items-center gap-1">
                    <RefreshCw className="w-3 h-3" /> Sync
                  </button>
                </div>

                {/* Horizontal Scrollable Portal Badges */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {['All Portals (142)', 'Naukri (64)', 'LinkedIn (42)', 'Indeed (24)', 'Foundit (12)'].map((p, idx) => (
                    <button
                      key={p}
                      onClick={() => setSelectedPortal(p)}
                      className={`whitespace-nowrap px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                        (selectedPortal === p || (selectedPortal === 'all' && idx === 0))
                          ? 'bg-sky-500 text-slate-950'
                          : 'bg-slate-900 text-slate-400 border border-slate-800'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search roles or skills..."
                    className="w-full bg-slate-900 border border-slate-800 text-white text-xs pl-8 pr-3 py-1.5 rounded-xl outline-none focus:border-sky-500"
                  />
                </div>

                {/* Job Cards */}
                {[
                  { title: 'Staff AI Architect', comp: 'Quantum Dynamics', loc: 'Remote', score: 96, portal: 'LinkedIn' },
                  { title: 'Lead Full Stack Engineer', comp: 'ScaleAI Labs', loc: 'Bangalore', score: 92, portal: 'Naukri' },
                  { title: 'Senior ML Engineer', comp: 'Datastream Inc', loc: 'Hyderabad', score: 88, portal: 'Indeed' },
                ].map((job) => (
                  <div key={job.title} className="bg-slate-900/80 border border-slate-800 p-3 rounded-2xl space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] font-bold text-sky-400">{job.portal}</span>
                        <h4 className="text-xs font-bold text-white">{job.title}</h4>
                        <p className="text-[10px] text-slate-400">{job.comp} • {job.loc}</p>
                      </div>
                      <span className="bg-emerald-500 text-slate-950 font-extrabold text-[11px] px-2 py-0.5 rounded-lg">
                        {job.score}%
                      </span>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button className="flex-1 bg-sky-500 text-slate-950 font-bold text-[11px] py-1.5 rounded-xl">
                        Quick Apply
                      </button>
                      <button className="bg-slate-800 text-slate-300 font-semibold text-[11px] px-2.5 py-1.5 rounded-xl">
                        Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB: RESUME */}
            {activeTab === 'resume' && (
              <div className="space-y-3.5 animate-in fade-in duration-200">
                <h3 className="text-sm font-bold text-white">Resume Studio</h3>
                <div className="border-2 border-dashed border-sky-500/30 bg-sky-500/5 rounded-2xl p-5 text-center">
                  <FileText className="w-8 h-8 text-sky-400 mx-auto mb-1.5" />
                  <p className="text-xs font-bold text-white">Tap to Upload Resume</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">PDF or DOCX up to 10MB</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-white">FullStack_Lead_2026.pdf</span>
                    <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">Active</span>
                  </div>
                  <p className="text-[10px] text-slate-400">18 extracted skills • 5.5 years verified exp</p>
                  <div className="flex flex-wrap gap-1 text-[9px]">
                    <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300">Python</span>
                    <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300">FastAPI</span>
                    <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300">Next.js</span>
                    <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300">Docker</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: APPLICATIONS */}
            {activeTab === 'applications' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <h3 className="text-sm font-bold text-white">Application Pipeline</h3>
                <div className="flex gap-1 text-[10px] font-bold bg-slate-900 p-1 rounded-xl">
                  <span className="flex-1 text-center bg-sky-500 text-slate-950 py-1 rounded-lg">All (8)</span>
                  <span className="flex-1 text-center text-slate-400 py-1">Applied (5)</span>
                  <span className="flex-1 text-center text-slate-400 py-1">Interview (2)</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[9px] text-sky-400 font-bold">ROUND 2 INTERVIEW</span>
                    <span className="text-[9px] text-slate-400">Tomorrow</span>
                  </div>
                  <h4 className="text-xs font-bold text-white">Senior AI Systems Engineer</h4>
                  <p className="text-[10px] text-slate-400">Anthropic Ecosystem Partner</p>
                </div>
              </div>
            )}

            {/* TAB: PREFERENCES */}
            {activeTab === 'preferences' && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <h3 className="text-sm font-bold text-white">Job Search Rules</h3>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block mb-1">Target Roles</span>
                  <div className="flex flex-wrap gap-1 text-[10px]">
                    <span className="bg-sky-500/20 text-sky-300 border border-sky-500/40 px-2 py-0.5 rounded-lg">AI Engineer ✕</span>
                    <span className="bg-sky-500/20 text-sky-300 border border-sky-500/40 px-2 py-0.5 rounded-lg">Full Stack Lead ✕</span>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block mb-1">Minimum Match: 75%</span>
                  <input type="range" min="50" max="95" defaultValue="75" className="w-full accent-sky-500" />
                </div>
                <button className="w-full bg-sky-500 text-slate-950 font-bold text-xs py-2 rounded-xl">
                  Save Preferences
                </button>
              </div>
            )}

          </div>

          {/* Slide-over Drawer Overlay */}
          {isDrawerOpen && (
            <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-50 p-4 flex flex-col animate-in fade-in duration-150">
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">Candidate Portal</span>
                <button onClick={() => setIsDrawerOpen(false)} className="text-slate-400 hover:text-white text-sm">
                  ✕
                </button>
              </div>
              <div className="space-y-2 flex-1">
                <button onClick={() => { setActiveTab('dashboard'); setIsDrawerOpen(false); }} className="w-full text-left p-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-900">
                  🏠 Dashboard
                </button>
                <button onClick={() => { setActiveTab('resume'); setIsDrawerOpen(false); }} className="w-full text-left p-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-900">
                  📄 Resume Studio
                </button>
                <button onClick={() => { setActiveTab('jobs'); setIsDrawerOpen(false); }} className="w-full text-left p-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-900">
                  💼 Job Match Feed
                </button>
                <button onClick={() => { setActiveTab('applications'); setIsDrawerOpen(false); }} className="w-full text-left p-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-900">
                  📋 Application Pipeline
                </button>
                <button onClick={() => { setActiveTab('preferences'); setIsDrawerOpen(false); }} className="w-full text-left p-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-900">
                  🎯 Search Preferences
                </button>
              </div>
            </div>
          )}

          {/* Bottom Floating Navigation Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-slate-950/95 backdrop-blur-md border-t border-slate-900 flex items-center justify-around px-2 z-40">
            {[
              { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
              { id: 'resume', label: 'Resume', icon: FileText },
              { id: 'jobs', label: 'Jobs', icon: Briefcase },
              { id: 'applications', label: 'Tracker', icon: CheckSquare },
              { id: 'preferences', label: 'Rules', icon: Sliders },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex flex-col items-center justify-center p-1 rounded-xl transition-all ${
                    isActive ? 'text-sky-400 font-bold' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[9px] mt-0.5">{tab.label}</span>
                </button>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}
