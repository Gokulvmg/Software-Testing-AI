import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { analysisAPI } from '../api';
import { CodeAnalysis } from '../types';
import { toast } from 'react-toastify';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
  Bug, TrendingUp, TestTube, Lightbulb, AlertCircle,
  CheckCircle, XCircle, AlertTriangle, ArrowLeft, Download,
  ChevronDown, Copy, FileText
} from 'lucide-react';
import Layout from '../components/Layout';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip
} from 'recharts';

const AnalysisDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<CodeAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'bugs' | 'quality' | 'tests' | 'insights' | 'ai'>('bugs');
  const [expandedBug, setExpandedBug] = useState<number | null>(null);
  const [severityFilter, setSeverityFilter] = useState('all');

  useEffect(() => {
    if (id) loadAnalysis(parseInt(id));
  }, [id]);

  const loadAnalysis = async (analysisId: number) => {
    try {
      setLoading(true);
      const data = await analysisAPI.getAnalysis(analysisId);
      setAnalysis(data);
    } catch {
      toast.error('Failed to load test results');
      navigate('/history');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('Copied to clipboard!');
  };

  const handleDownloadTests = (format: 'txt' | 'json' | 'csv') => {
    if (!id) return;
    const token = localStorage.getItem('token');
    const url = analysisAPI.exportTests(parseInt(id), format);
    // Create an anchor with auth header workaround using fetch
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.blob())
      .then(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `tests_${analysis?.file_name}.${format}`;
        a.click();
        URL.revokeObjectURL(a.href);
        toast.success('Tests downloaded!');
      })
      .catch(() => toast.error('Download failed'));
  };

  const handleDownloadReport = () => {
    if (!id) return;
    const token = localStorage.getItem('token');
    const url = analysisAPI.exportReport(parseInt(id));
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.blob())
      .then(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `report_${analysis?.file_name}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
        toast.success('Report downloaded!');
      })
      .catch(() => toast.error('Download failed'));
  };

  if (loading || !analysis) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  const getSeverityColor = (severity: string) => {
    const map: Record<string, string> = {
      critical: 'text-red-700 bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-800 dark:text-red-400',
      high: 'text-orange-700 bg-orange-50 border-orange-200 dark:bg-orange-900/10 dark:border-orange-800 dark:text-orange-400',
      medium: 'text-yellow-700 bg-yellow-50 border-yellow-200 dark:bg-yellow-900/10 dark:border-yellow-800 dark:text-yellow-400',
      low: 'text-green-700 bg-green-50 border-green-200 dark:bg-green-900/10 dark:border-green-800 dark:text-green-400',
    };
    return map[severity] || 'text-gray-700 bg-gray-50 border-gray-200 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300';
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <XCircle size={16} />;
      case 'high': return <AlertCircle size={16} />;
      case 'medium': return <AlertTriangle size={16} />;
      default: return <CheckCircle size={16} />;
    }
  };

  const filteredBugs = analysis.bug_reports.filter(
    b => severityFilter === 'all' || b.severity === severityFilter
  );

  const qualityScore = analysis.quality_metrics.find(m => m.metric_name === 'overall_quality');
  const qs = qualityScore?.metric_value || 0;

  const TABS = [
    { id: 'bugs', label: `Bugs (${analysis.bug_reports.length})`, icon: <Bug size={15} /> },
    { id: 'quality', label: `Quality (${analysis.quality_metrics.length})`, icon: <TrendingUp size={15} /> },
    { id: 'tests', label: `Tests (${analysis.test_cases.length})`, icon: <TestTube size={15} /> },
    { id: 'insights', label: `Insights (${analysis.insights.length})`, icon: <Lightbulb size={15} /> },
    ...(analysis.ai_insights ? [{ id: 'ai', label: 'AI Analysis', icon: <span className="text-xs">✨</span> }] : []),
  ] as const;

  return (
    <Layout>
      <div className="p-6 space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div>
          <button
            onClick={() => navigate('/history')}
            className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 mb-3"
          >
            <ArrowLeft size={15} /> Back to History
          </button>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{analysis.file_name}</h1>
              <div className="flex items-center gap-3 mt-1.5">
                <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs rounded-md capitalize font-medium">
                  {analysis.language}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {new Date(analysis.created_at).toLocaleString()}
                </span>
                <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                  analysis.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                  analysis.status === 'processing' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                }`}>
                  {analysis.status}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="relative group">
                <button className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <Download size={15} /> Tests <ChevronDown size={12} />
                </button>
                <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 z-10 hidden group-hover:block">
                  {(['txt', 'json', 'csv'] as const).map(fmt => (
                    <button
                      key={fmt}
                      onClick={() => handleDownloadTests(fmt)}
                      className="w-full text-left px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 uppercase"
                    >
                      .{fmt}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={handleDownloadReport}
                className="flex items-center gap-1.5 px-3 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                <FileText size={15} /> Report
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4">
            <div className="flex items-center gap-2 mb-1">
              <Bug size={18} className="text-red-500" />
              <span className="text-sm text-gray-500 dark:text-gray-400">Bugs</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{analysis.bug_reports.length}</p>
            <p className="text-xs text-red-600 mt-0.5">
              {analysis.bug_reports.filter(b => b.severity === 'critical').length} critical
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp size={18} className="text-primary-500" />
              <span className="text-sm text-gray-500 dark:text-gray-400">Quality</span>
            </div>
            <p className={`text-2xl font-bold ${qs >= 70 ? 'text-green-600' : qs >= 40 ? 'text-yellow-600' : 'text-red-600'}`}>
              {qs.toFixed(1)} <span className="text-sm text-gray-400 font-normal">/ 100</span>
            </p>
            <p className="text-xs text-gray-400 mt-0.5">{qualityScore?.metric_rank || 'N/A'} grade</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4">
            <div className="flex items-center gap-2 mb-1">
              <TestTube size={18} className="text-green-500" />
              <span className="text-sm text-gray-500 dark:text-gray-400">Tests</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{analysis.test_cases.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">auto-generated</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4">
            <div className="flex items-center gap-2 mb-1">
              <Lightbulb size={18} className="text-yellow-500" />
              <span className="text-sm text-gray-500 dark:text-gray-400">Insights</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{analysis.insights.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">recommendations</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex gap-1 p-2 border-b border-gray-100 dark:border-gray-700 flex-wrap">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          <div className="p-5">
            {/* Bugs Tab */}
            {activeTab === 'bugs' && (
              <div>
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Filter:</span>
                  {['all', 'critical', 'high', 'medium', 'low'].map(s => (
                    <button
                      key={s}
                      onClick={() => setSeverityFilter(s)}
                      className={`px-3 py-1 text-xs rounded-full font-medium transition-colors capitalize ${
                        severityFilter === s
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      {s} {s !== 'all' && `(${analysis.bug_reports.filter(b => b.severity === s).length})`}
                    </button>
                  ))}
                </div>

                {filteredBugs.length === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle size={40} className="mx-auto mb-2 text-green-400" />
                    <p className="text-gray-500 dark:text-gray-400">
                      {severityFilter === 'all' ? 'No bugs detected!' : `No ${severityFilter} bugs found`}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredBugs.map((bug) => (
                      <div key={bug.id} className={`rounded-xl border p-4 ${getSeverityColor(bug.severity)}`}>
                        <div
                          className="flex items-start gap-3 cursor-pointer"
                          onClick={() => setExpandedBug(expandedBug === bug.id ? null : bug.id)}
                        >
                          <span className="flex-shrink-0 mt-0.5">{getSeverityIcon(bug.severity)}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold capitalize text-sm">{bug.severity}</span>
                              <span className="text-xs opacity-70">•</span>
                              <span className="text-xs opacity-80">{bug.bug_type.replace(/_/g, ' ')}</span>
                              {bug.line_number && (
                                <>
                                  <span className="text-xs opacity-70">•</span>
                                  <span className="text-xs opacity-80">Line {bug.line_number}</span>
                                </>
                              )}
                              <span className="ml-auto text-xs opacity-60">
                                {(bug.confidence_score * 100).toFixed(0)}% confidence
                              </span>
                            </div>
                            <p className="text-sm mt-1">{bug.description}</p>
                          </div>
                          <ChevronDown size={16} className={`flex-shrink-0 transition-transform ${expandedBug === bug.id ? 'rotate-180' : ''}`} />
                        </div>

                        {expandedBug === bug.id && bug.suggestion && (
                          <div className="mt-3 ml-7 p-3 bg-white/60 dark:bg-gray-800/60 rounded-lg">
                            <p className="text-xs font-semibold mb-1">Suggestion:</p>
                            <p className="text-sm">{bug.suggestion}</p>
                            <p className="text-xs mt-2 opacity-60">Detected by: {bug.detected_by}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Quality Tab */}
            {activeTab === 'quality' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {analysis.quality_metrics.map((metric) => (
                    <div key={metric.id} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-medium text-gray-900 dark:text-white capitalize text-sm">
                          {metric.metric_name.replace(/_/g, ' ')}
                        </span>
                        {metric.metric_rank && (
                          <span className={`px-2 py-0.5 rounded font-bold text-sm ${
                            metric.metric_rank === 'A' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                            metric.metric_rank === 'B' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                            metric.metric_rank === 'C' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                          }`}>
                            {metric.metric_rank}
                          </span>
                        )}
                      </div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {metric.metric_value.toFixed(2)}
                      </p>
                      {metric.function_name && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">fn: {metric.function_name}</p>
                      )}
                      <div className="mt-2 w-full bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${
                            metric.metric_rank === 'A' || metric.metric_rank === 'B' ? 'bg-green-500' :
                            metric.metric_rank === 'C' ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(100, metric.metric_value)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tests Tab */}
            {activeTab === 'tests' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {analysis.test_cases.length} test cases auto-generated
                  </p>
                  <div className="relative group">
                    <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <Download size={14} /> Download <ChevronDown size={12} />
                    </button>
                    <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 z-10 hidden group-hover:block">
                      {(['txt', 'json', 'csv'] as const).map(fmt => (
                        <button
                          key={fmt}
                          onClick={() => handleDownloadTests(fmt)}
                          className="w-full text-left px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 uppercase"
                        >
                          .{fmt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {analysis.test_cases.length === 0 ? (
                  <div className="text-center py-12">
                    <TestTube size={40} className="mx-auto mb-2 text-gray-300 dark:text-gray-600" />
                    <p className="text-gray-500">No test cases generated</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {analysis.test_cases.map((test) => (
                      <div key={test.id} className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                        <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 flex items-center justify-between">
                          <div>
                            <span className="font-medium text-gray-900 dark:text-white text-sm">{test.test_name}</span>
                            <div className="flex gap-2 mt-1">
                              <span className="text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded">
                                {test.test_type}
                              </span>
                              {test.function_tested && (
                                <span className="text-xs bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded">
                                  fn: {test.function_tested}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => handleCopyCode(test.test_code)}
                            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            title="Copy code"
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                        <SyntaxHighlighter
                          language={analysis.language === 'python' ? 'python' : analysis.language === 'javascript' ? 'javascript' : 'java'}
                          style={vscDarkPlus}
                          customStyle={{ margin: 0, borderRadius: 0, fontSize: '12px' }}
                        >
                          {test.test_code}
                        </SyntaxHighlighter>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Insights Tab */}
            {activeTab === 'insights' && (
              <div className="space-y-3">
                {analysis.insights.length === 0 ? (
                  <div className="text-center py-12">
                    <Lightbulb size={40} className="mx-auto mb-2 text-gray-300 dark:text-gray-600" />
                    <p className="text-gray-500">No insights available</p>
                  </div>
                ) : (
                  [...analysis.insights]
                    .sort((a, b) => b.impact_score - a.impact_score)
                    .map((insight) => (
                      <div key={insight.id} className={`p-4 rounded-xl border-l-4 ${
                        insight.priority === 'critical' ? 'border-red-500 bg-red-50 dark:bg-red-900/10' :
                        insight.priority === 'high' ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10' :
                        insight.priority === 'medium' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10' :
                        'border-blue-500 bg-blue-50 dark:bg-blue-900/10'
                      }`}>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{insight.title}</h3>
                          <div className="flex gap-1.5 flex-shrink-0">
                            <span className={`px-2 py-0.5 rounded text-xs font-semibold capitalize ${
                              insight.priority === 'critical' ? 'bg-red-200 text-red-900 dark:bg-red-900/30 dark:text-red-400' :
                              insight.priority === 'high' ? 'bg-orange-200 text-orange-900 dark:bg-orange-900/30 dark:text-orange-400' :
                              insight.priority === 'medium' ? 'bg-yellow-200 text-yellow-900 dark:bg-yellow-900/30 dark:text-yellow-400' :
                              'bg-blue-200 text-blue-900 dark:bg-blue-900/30 dark:text-blue-400'
                            }`}>
                              {insight.priority}
                            </span>
                            <span className="px-2 py-0.5 rounded text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                              Impact: {insight.impact_score.toFixed(1)}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{insight.description}</p>
                        {insight.actionable_steps && insight.actionable_steps.length > 0 && (
                          <div className="mt-3 p-3 bg-white/60 dark:bg-gray-800/60 rounded-lg">
                            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Action Steps:</p>
                            <ul className="space-y-1">
                              {insight.actionable_steps.map((step, i) => (
                                <li key={i} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-1.5">
                                  <span className="text-primary-600 flex-shrink-0">{i + 1}.</span> {step}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))
                )}
              </div>
            )}

            {/* AI Analysis Tab */}
            {activeTab === 'ai' && analysis.ai_insights && (
              <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl border border-purple-100 dark:border-purple-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">✨</span>
                  <h3 className="font-semibold text-gray-900 dark:text-white">AI-Powered Testing</h3>
                </div>
                <div className="prose dark:prose-invert max-w-none text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {analysis.ai_insights}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AnalysisDetails;
