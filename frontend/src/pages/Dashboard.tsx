import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { statsAPI, analysisAPI } from '../api';
import { useAuthStore } from '../store/authStore';
import { toast } from 'react-toastify';
import {
  BarChart, Bar, PieChart, Pie, LineChart, Line, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, RadialBarChart, RadialBar
} from 'recharts';
import {
  Bug, FileCode, TestTube, TrendingUp, Upload, AlertTriangle,
  CheckCircle, Activity, FolderOpen, History, ArrowRight,
  Star, Zap, Code2, RefreshCw, ChevronRight
} from 'lucide-react';
import Layout from '../components/Layout';
import { EnhancedStats, CodeAnalysisSummary } from '../types';

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#f59e0b',
  low: '#10b981',
};

const LANGUAGE_COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#f97316'];

const StatCard: React.FC<{
  title: string; value: string | number; subtitle?: string;
  icon: React.ReactNode; color: string; trend?: number;
}> = ({ title, value, subtitle, icon, color, trend }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between mb-3">
      <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
        {icon}
      </div>
      {trend !== undefined && (
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
          trend >= 0 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                     : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
        }`}>
          {trend >= 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
    <p className="text-2xl font-bold text-gray-900 dark:text-white mb-0.5">{value}</p>
    <p className="text-sm text-gray-600 dark:text-gray-400">{title}</p>
    {subtitle && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{subtitle}</p>}
  </div>
);

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [stats, setStats] = useState<EnhancedStats | null>(null);
  const [recentAnalyses, setRecentAnalyses] = useState<CodeAnalysisSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const [enhancedStats, analysesData] = await Promise.all([
        statsAPI.getEnhanced(),
        analysisAPI.listAnalyses(0, 8)
      ]);
      setStats(enhancedStats);
      setRecentAnalyses(analysesData);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">Loading dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  const bugSeverityData = stats?.bug_severity_breakdown.map(s => ({
    name: s.severity.charAt(0).toUpperCase() + s.severity.slice(1),
    value: s.count,
    color: SEVERITY_COLORS[s.severity] || '#94a3b8'
  })) || [];

  const qualityGaugeValue = stats?.avg_quality_score || 0;
  const qualityColor = qualityGaugeValue >= 70 ? '#10b981' : qualityGaugeValue >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Welcome back, {user?.username}!
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              Here's what's happening with your codebase
            </p>
          </div>
          <button
            onClick={() => loadDashboardData(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/analyze')}
            className="flex items-center gap-4 p-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-colors shadow-sm"
          >
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Upload size={20} />
            </div>
            <div className="text-left">
              <p className="font-semibold">Start Testing</p>
              <p className="text-primary-100 text-xs">Test a single file</p>
            </div>
            <ChevronRight size={18} className="ml-auto opacity-70" />
          </button>

          <button
            onClick={() => navigate('/folder-upload')}
            className="flex items-center gap-4 p-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors shadow-sm"
          >
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <FolderOpen size={20} />
            </div>
            <div className="text-left">
              <p className="font-semibold">Folder Upload</p>
              <p className="text-purple-100 text-xs">Upload ZIP archive</p>
            </div>
            <ChevronRight size={18} className="ml-auto opacity-70" />
          </button>

          <button
            onClick={() => navigate('/history')}
            className="flex items-center gap-4 p-4 bg-gray-700 hover:bg-gray-800 text-white rounded-xl transition-colors shadow-sm"
          >
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <History size={20} />
            </div>
            <div className="text-left">
              <p className="font-semibold">View History</p>
              <p className="text-gray-300 text-xs">All past tests</p>
            </div>
            <ChevronRight size={18} className="ml-auto opacity-70" />
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Tests"
            value={stats?.total_analyses || 0}
            subtitle={`+${stats?.analyses_this_week || 0} this week`}
            icon={<FileCode size={20} className="text-primary-600" />}
            color="bg-primary-50 dark:bg-primary-900/30"
          />
          <StatCard
            title="Bugs Found"
            value={stats?.total_bugs_found || 0}
            subtitle={`+${stats?.bugs_this_week || 0} this week`}
            icon={<Bug size={20} className="text-red-600" />}
            color="bg-red-50 dark:bg-red-900/30"
          />
          <StatCard
            title="Critical Bugs"
            value={stats?.critical_bugs || 0}
            subtitle="Needs immediate attention"
            icon={<AlertTriangle size={20} className="text-orange-600" />}
            color="bg-orange-50 dark:bg-orange-900/30"
          />
          <StatCard
            title="Tests Generated"
            value={stats?.total_tests_generated || 0}
            subtitle={`Avg quality: ${stats?.avg_quality_score?.toFixed(1) || 0}/100`}
            icon={<TestTube size={20} className="text-green-600" />}
            color="bg-green-50 dark:bg-green-900/30"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Weekly Trend */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
              7-Day Activity Trend
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={stats?.weekly_trend || []}>
                <defs>
                  <linearGradient id="colorAnalyses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorBugs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                <Legend />
                <Area type="monotone" dataKey="analyses" stroke="#8b5cf6" fill="url(#colorAnalyses)" name="Analyses" strokeWidth={2} />
                <Area type="monotone" dataKey="bugs" stroke="#ef4444" fill="url(#colorBugs)" name="Bugs" strokeWidth={2} />
                <Area type="monotone" dataKey="tests" stroke="#10b981" name="Tests" strokeWidth={2} fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Bug Severity */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
              Bug Severity
            </h3>
            {bugSeverityData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie
                      data={bugSeverityData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      dataKey="value"
                    >
                      {bugSeverityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-1.5 mt-2">
                  {bugSeverityData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-gray-600 dark:text-gray-400">{item.name}</span>
                      </div>
                      <span className="font-semibold text-gray-900 dark:text-white">{item.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-gray-400">
                <Bug size={32} className="mb-2 opacity-50" />
                <p className="text-sm">No bugs detected yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Language Breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
              Language Breakdown
            </h3>
            {(stats?.language_breakdown || []).length > 0 ? (
              <div className="space-y-3">
                {(stats?.language_breakdown || []).map((lang, i) => (
                  <div key={lang.language}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700 dark:text-gray-300 capitalize font-medium">{lang.language}</span>
                      <span className="text-gray-500 dark:text-gray-400">{lang.count} ({lang.percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="h-2 rounded-full"
                        style={{
                          width: `${lang.percentage}%`,
                          backgroundColor: LANGUAGE_COLORS[i % LANGUAGE_COLORS.length]
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-gray-400">
                <Code2 size={32} className="mb-2 opacity-50" />
                <p className="text-sm">No analyses yet</p>
              </div>
            )}
          </div>

          {/* Quality Score Gauge */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">
              Avg Quality Score
            </h3>
            <div className="flex flex-col items-center justify-center h-48">
              <div className="relative w-32 h-32">
                <svg viewBox="0 0 36 36" className="w-32 h-32 -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke={qualityColor} strokeWidth="3"
                    strokeDasharray={`${qualityGaugeValue} 100`}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">
                    {qualityGaugeValue.toFixed(0)}
                  </span>
                  <span className="text-xs text-gray-400">/ 100</span>
                </div>
              </div>
              <p className="mt-3 text-sm font-medium" style={{ color: qualityColor }}>
                {qualityGaugeValue >= 70 ? 'Good' : qualityGaugeValue >= 40 ? 'Fair' : 'Needs Work'}
              </p>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">Quick Stats</h3>
            </div>
            <div className="space-y-3">
              {[
                {
                  label: 'This Week Analyses',
                  value: stats?.analyses_this_week || 0,
                  icon: <Activity size={16} className="text-primary-600" />,
                  bg: 'bg-primary-50 dark:bg-primary-900/20'
                },
                {
                  label: 'This Week Bugs',
                  value: stats?.bugs_this_week || 0,
                  icon: <Bug size={16} className="text-red-600" />,
                  bg: 'bg-red-50 dark:bg-red-900/20'
                },
                {
                  label: 'Languages Used',
                  value: stats?.language_breakdown?.length || 0,
                  icon: <Code2 size={16} className="text-purple-600" />,
                  bg: 'bg-purple-50 dark:bg-purple-900/20'
                },
                {
                  label: 'Severity Types',
                  value: stats?.bug_severity_breakdown?.length || 0,
                  icon: <Zap size={16} className="text-yellow-600" />,
                  bg: 'bg-yellow-50 dark:bg-yellow-900/20'
                },
              ].map((item) => (
                <div key={item.label} className={`flex items-center gap-3 p-3 rounded-lg ${item.bg}`}>
                  {item.icon}
                  <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{item.label}</span>
                  <span className="font-bold text-gray-900 dark:text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Tests Table */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-700">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">Recent Tests</h3>
            <button
              onClick={() => navigate('/history')}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              View all <ArrowRight size={14} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">File</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Language</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Bugs</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Quality</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {recentAnalyses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <FileCode size={40} className="mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                      <p className="text-gray-500 dark:text-gray-400">No tests yet. Upload code to get started!</p>
                      <button
                        onClick={() => navigate('/analyze')}
                        className="mt-3 btn-primary text-sm inline-flex items-center gap-2"
                      >
                        <Upload size={14} /> Start First Test
                      </button>
                    </td>
                  </tr>
                ) : (
                  recentAnalyses.map((analysis) => (
                    <tr key={analysis.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="px-5 py-3.5 text-sm font-medium text-gray-900 dark:text-white max-w-[180px] truncate">
                        {analysis.file_name}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs rounded-md capitalize font-medium">
                          {analysis.language || 'python'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                          analysis.status === 'completed'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : analysis.status === 'processing'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {analysis.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-900 dark:text-white">
                        <span className={analysis.bug_count > 0 ? 'text-red-600 font-semibold' : 'text-green-600'}>
                          {analysis.bug_count}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-900 dark:text-white">
                        {analysis.quality_score !== undefined && analysis.quality_score !== null ? (
                          <span className={`font-medium ${
                            analysis.quality_score >= 70 ? 'text-green-600' :
                            analysis.quality_score >= 40 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {analysis.quality_score.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-500 dark:text-gray-400">
                        {new Date(analysis.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          onClick={() => navigate(`/analysis/${analysis.id}`)}
                          className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1"
                        >
                          View <ArrowRight size={12} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
