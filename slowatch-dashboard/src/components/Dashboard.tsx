'use client';

import React, { useEffect, useState } from 'react';
import { MetricCard } from './MetricCard';
import { Activity, CheckCircle, AlertTriangle, XCircle, Clock, Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface SloData {
  windowMinutes: number;
  totalRequests: number;
  successRate: number;
  latencyP50Ms: number;
  latencyP90Ms: number;
  latencyP99Ms: number;
  errorBudgetTarget: number;
  errorBudgetUsed: number;
  status: 'HEALTHY' | 'BREACHING' | 'BREACHED';
}

const MOCK_DATA = {
    windowMinutes: 60,
    totalRequests: 0,
    successRate: 0,
    latencyP50Ms: 0,
    latencyP90Ms: 0,
    latencyP99Ms: 0,
    errorBudgetTarget: 0.999,
    errorBudgetUsed: 0,
    status: 'HEALTHY' as const
};

// Placeholder for graph data
const GRAPH_DATA = Array.from({ length: 20 }, (_, i) => ({
  time: `${i}:00`,
  latency: Math.floor(Math.random() * 200) + 50,
  success: 98 + Math.random() * 2,
}));

export default function Dashboard() {
  const [data, setData] = useState<SloData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_SLO_API_URL;
      
      if (!apiUrl) {
        throw new Error("NEXT_PUBLIC_SLO_API_URL is not defined in .env.local");
      }
      
      const res = await fetch(apiUrl);
      if (!res.ok) {
        throw new Error(`Failed to fetch: ${res.statusText}`);
      }
      const jsonData = await res.json();
      setData(jsonData);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Waiting for SLO API...");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Auto-refresh every 10 seconds? User said "Later you can polish UI + add refresh", 
    // but a basic on-load fetch is requested.
  }, []);

  const getStatusType = (status?: string) => {
    switch (status) {
      case 'HEALTHY': return 'healthy';
      case 'BREACHING': return 'breaching';
      case 'BREACHED': return 'breached';
      default: return 'unknown';
    }
  };

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center min-h-screen text-slate-400">
        <Activity className="w-8 h-8 animate-pulse mr-2" />
        <span>Loading SLO Metrics...</span>
      </div>
    );
  }

  // Use available data or Fallback 
  const displayData = data || MOCK_DATA;
  const statusType = getStatusType(displayData.status);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-slate-200 p-8 font-sans selection:bg-emerald-500/30">
      <header className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            SLOWatch
          </h1>
          <p className="text-slate-500">Service Level Objectives Dashboard</p>
        </div>
        <div className="flex items-center gap-2 text-sm bg-slate-900/50 px-4 py-2 rounded-full border border-slate-800">
             <div className={`w-2 h-2 rounded-full ${data ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
             {data ? 'Live Connected' : 'Offline / Mock Mode'}
        </div>
      </header>
      
      {error && (
         <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            <span>{error} - Make sure NEXT_PUBLIC_SLO_API_URL is set and reachable.</span>
         </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <MetricCard 
          title="Current Status" 
          value={displayData.status} 
          icon={displayData.status === 'HEALTHY' ? CheckCircle : displayData.status === 'BREACHED' ? XCircle : AlertTriangle}
          status={statusType}
        />
        <MetricCard 
          title="Success Rate" 
          value={`${(displayData.successRate * 100).toFixed(2)}%`} 
          subtext={`Target: 99.9%`}
          icon={Activity}
          status={displayData.successRate >= 0.999 ? 'healthy' : 'breaching'}
        />
         <MetricCard 
          title="Error Budget" 
          value={`${(displayData.errorBudgetUsed * 100).toFixed(1)}%`}
          subtext={`Used of 100%`} 
          icon={Zap}
          status={displayData.errorBudgetUsed < 1 ? 'healthy' : 'breached'}
        />
        <MetricCard 
          title="P99 Latency" 
          value={`${displayData.latencyP99Ms}ms`} 
          subtext="99th Percentile"
          icon={Clock}
          status={displayData.latencyP99Ms < 300 ? 'healthy' : 'breaching'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800/50 rounded-xl p-6 backdrop-blur-sm">
           <div className="flex items-center justify-between mb-6">
             <h3 className="text-lg font-semibold text-white">Latency Trend (Mock)</h3>
             <span className="text-xs text-slate-500">Last 1 Hour</span>
           </div>
           <div className="h-[300px] w-full">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={GRAPH_DATA}>
                 <defs>
                   <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                     <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                 <XAxis dataKey="time" stroke="#475569" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                 <YAxis stroke="#475569" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                 <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                    itemStyle={{ color: '#f8fafc' }}
                 />
                 <Area type="monotone" dataKey="latency" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorLatency)" />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/50 rounded-xl p-6 backdrop-blur-sm">
           <div className="flex items-center justify-between mb-6">
             <h3 className="text-lg font-semibold text-white">Success Rate</h3>
             <span className="text-xs text-slate-500">Real-time</span>
           </div>
           <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
               <LineChart data={GRAPH_DATA}>
                 <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                 <XAxis dataKey="time" stroke="#475569" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                 <YAxis domain={[95, 100]} stroke="#475569" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
                 <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                    itemStyle={{ color: '#f8fafc' }}
                 />
                 <Line type="step" dataKey="success" stroke="#10b981" strokeWidth={2} dot={false} />
               </LineChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
}
