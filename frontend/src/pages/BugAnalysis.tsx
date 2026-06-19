import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { analysisAPI, statsAPI } from '../api';
import { toast } from 'react-toastify';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  Bug, AlertCircle, AlertTriangle, CheckCircle, XCircle,
  Filter, ArrowRight, Eye, RefreshCw, TrendingDown
} from 'lucide-react';
import Layout from '../components/Layout';
import { CodeAnalysisSummary, EnhancedStats } from '../types';

const SEVERITY_CONFIG: Record<string, { color: string; bg: string; darkBg: string; icon: React.ReactNode }> = {
  critical: {
    color: '#ef4444',
    bg: 'bg-red-50 border-red-200',
    darkBg: 'dark:bg-red-900/10 dark:border-red-800',
    icon: <XCircle size={18} className="text-red-500" />
  },
  high: {
    color: '#f97316',
    bg: 'bg-orange-50 border-orange-200',
    darkBg: 'dark:bg-orange-900/10 dark:border-orange-800',
    icon: <AlertCircle size={18} className="text-orange-500" />
  },
  medium: {
    color: '#f59e0b',
    bg: 'bg-yellow-50 border-yellow-200',
    darkBg: 'dark:bg-yellow-900/10 dark:border-yellow-800',
    icon: <AlertTriangle size={18} className="text-yellow-500" />
  },
  low: {
    color: '#10b981',
    bg: 'bg-green-50 border-green-200',
    darkBg: 'dark:bg-green-900/10 dark:border-green-800',
    icon: <CheckCircle size={18} className="text-green-500" />
  },
};

const BugAnalysis: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<EnhancedStats | null>(null);
  const [analyses, setAnalyses] = useState<CodeAnalysisSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [enhancedStats, analysesData] = await Promise.all([
        statsAPI.getEnhanced(),
        analysisAPI.listAnalyses(0, 50)
      ]);
      setStats(enhancedStats);
      setAnalyses(analysesData);
    } catch {
      toast.error('Failed to load bug data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  const severityData = stats?.bug_severity_breakdown.map(s => ({
    name: s.severity.charAt(0).toUpperCase() + s.severity.slice(1),
    value: s.count,
    color: SEVERITY_CONFIG[s.severity]?.color || '#94a3b8'
  })) || [];

  const bugsByLanguage = analyses.reduce<Record<string, number>>((acc, a) => {
    const lang = a.language || 'unknown';
    acc[lang] = (acc[lang] || 0) + a.bug_count;
    return acc;
  }, {});

  const langBugData = Object.entries(bugsByLanguage)
    .map(([language, bugs]) => ({ language: language.charAt(0).toUpperCase() + language.slice(1), bugs }))
    .sort((a, b) => b.bugs - a.bugs)
    .slice(0, 8);

  const topBugFiles = [...analyses]
    .filter(a => a.bug_count > 0)
    .sort((a, b) => b.bug_count - a.bug_count)
    .slice(0, 10);

  const totalBugs = stats?.total_bugs_found || 0;
  const criticalBugs = stats?.critical_bugs || 0;
  const criticalPercent = totalBugs > 0 ? Math.round((criticalBugs / totalBugs) * 100) : 0;

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bug Analysis</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              Comprehensive view of all detected bugs and vulnerabilities
            </p>
          </div>
          <button
            onClick={loadData}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(SEVERITY_CONFIG).map(([severity, config]) => {
            const count = stats?.bug_severity_breakdown.find(s => s.severity === severity)?.count || 0;
            return (
              <div
                key={severity}
                onClick={() => setSeverityFilter(severityFilter === severity ? 'all' : severity)}
                className={`bg-white dark:bg-gray-800 rounded-xl border p-4 cursor-pointer transition-all hover:shadow-md ${
                  severityFilter === severity ? 'ring-2 ring-offset-1 ring-primary-500' : ''
                } ${config.bg} ${config.darkBg}`}
              >
                <div className="flex items-center justify-between mb-2">
                  {config.icon}
                  {count > 0 && (
                    <span className="text-xs font-semibold px-1.5 py-0.5 rounded" style={{ color: config.color, backgroundColor: `${config.color}20` }}>
                      {totalBugs > 0 ? Math.round(count / totalBugs * 100) : 0}%
                    </span>
                  )}
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{count}</p>
                <p className="text-sm capitalize text-gray-600 dark:text-gray-400">{severity} Bugs</p>
              </div>
            );
          })}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Severity Distribution */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Severity Distribution</h3>
            {severityData.length > 0 ? (
              <div className="flex items-center gap-6">
                <ResponsiveContainer width="50%" height={200}>
                  <PieChart>
                    <Pie
                      data={severityData}
                      cx="50%" cy="50%"
                      innerRadius={50} outerRadius={80}
                      dataKey="value"
                    >
                      {severityData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-3 flex-1">
                  {severityData.map((item) => (
                    <div key={item.name}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-700 dark:text-gray-300 flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: item.color }} />
                          {item.name}
                        </span>
                        <span className="font-semibold text-gray-900 dark:text-white">{item.value}</span>
                      </div>
                      <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
                        <div
                          className="h-1.5 rounded-full"
                          style={{
                            width: `${totalBugs > 0 ? (item.value / totalBugs) * 100 : 0}%`,
                            backgroundColor: item.color
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-gray-400">
                <Bug size={40} className="mb-2 opacity-50" />
                <p className="text-sm">No bugs detected</p>
              </div>
            )}
          </div>

          {/* Bugs by Language */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Bugs by Language</h3>
            {langBugData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={langBugData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="language" tick={{ fontSize: 11 }} width={80} />
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="bugs" fill="#ef4444" radius={[0, 4, 4, 0]} name="Bugs" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-gray-400">
                <Bug size={40} className="mb-2 opacity-50" />
                <p className="text-sm">No bug data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Critical Alert */}
        {criticalBugs > 0 && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <XCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-800 dark:text-red-300">
                  Critical Bugs Require Attention
                </p>
                <p className="text-sm text-red-700 dark:text-red-400 mt-0.5">
                  You have {criticalBugs} critical bug{criticalBugs > 1 ? 's' : ''} ({criticalPercent}% of total) across your analyses.
                  These should be addressed immediately to prevent security vulnerabilities and crashes.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Top Buggy Files */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Files with Most Bugs
            </h3>
            <span className="text-xs text-gray-400">Click a file to view detailed results</span>
          </div>

          {topBugFiles.length === 0 ? (
            <div className="text-center py-12">
              <TrendingDown size={40} className="mx-auto mb-3 text-green-400" />
              <p className="text-gray-500 dark:text-gray-400">No bugs found! Great code quality.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {topBugFiles.map((analysis, idx) => (
                <div
                  key={analysis.id}
                  className="px-5 py-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
                  onClick={() => navigate(`/analysis/${analysis.id}`)}
                >
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    idx === 0 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                    idx === 1 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                    'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                  }`}>
                    {idx + 1}
                  </span>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {analysis.file_name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-400 capitalize">{analysis.language}</span>
                      <span className="text-xs text-gray-300 dark:text-gray-600">•</span>
                      <span className="text-xs text-gray-400">
                        {new Date(analysis.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-base font-bold text-red-600">{analysis.bug_count}</p>
                      <p className="text-xs text-gray-400">bugs</p>
                    </div>
                    <div className="w-24 bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-red-500"
                        style={{ width: `${Math.min(100, (analysis.bug_count / (topBugFiles[0]?.bug_count || 1)) * 100)}%` }}
                      />
                    </div>
                    <Eye size={16} className="text-primary-600 flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default BugAnalysis;
