import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { analysisAPI } from '../api';
import { toast } from 'react-toastify';
import {
  Search, Filter, Trash2, Eye, Download, RefreshCw,
  Bug, FileCode, ChevronLeft, ChevronRight, X, SortDesc
} from 'lucide-react';
import Layout from '../components/Layout';
import { CodeAnalysisSummary } from '../types';

const LANGUAGES = ['python', 'java', 'c', 'cpp', 'javascript', 'typescript', 'go', 'rust', 'php', 'ruby'];

const AnalysisHistory: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [analyses, setAnalyses] = useState<CodeAnalysisSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [languageFilter, setLanguageFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalFetched, setTotalFetched] = useState(0);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const PAGE_SIZE = 15;

  const loadAnalyses = useCallback(async () => {
    try {
      setLoading(true);
      const skip = (currentPage - 1) * PAGE_SIZE;
      const data = await analysisAPI.listAnalyses(
        skip, PAGE_SIZE,
        search || undefined,
        languageFilter || undefined,
        statusFilter || undefined
      );
      setAnalyses(data);
      setTotalFetched(data.length);
    } catch (error) {
      toast.error('Failed to load analyses');
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, languageFilter, statusFilter]);

  useEffect(() => {
    loadAnalyses();
  }, [loadAnalyses]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    loadAnalyses();
  };

  const handleDelete = async (id: number, fileName: string) => {
    if (!window.confirm(`Delete test results for "${fileName}"?`)) return;
    try {
      setDeleting(id);
      await analysisAPI.deleteAnalysis(id);
      toast.success('Test results deleted');
      loadAnalyses();
    } catch {
      toast.error('Failed to delete test results');
    } finally {
      setDeleting(null);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setLanguageFilter('');
    setStatusFilter('');
    setCurrentPage(1);
  };

  const hasFilters = search || languageFilter || statusFilter;

  return (
    <Layout>
      <div className="p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Testing History</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              Browse and manage all your test results
            </p>
          </div>
          <button
            onClick={() => navigate('/analyze')}
            className="btn-primary text-sm flex items-center gap-2"
          >
            <FileCode size={16} /> Start Testing
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
          <form onSubmit={handleSearch} className="flex gap-3 items-center flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by file name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-3 py-2 text-sm border rounded-lg transition-colors ${
                showFilters || hasFilters
                  ? 'bg-primary-50 border-primary-300 text-primary-700 dark:bg-primary-900/30 dark:border-primary-700 dark:text-primary-300'
                  : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              <Filter size={15} />
              Filters
              {hasFilters && <span className="w-2 h-2 bg-primary-600 rounded-full" />}
            </button>

            <button type="submit" className="btn-primary text-sm px-4 py-2">
              Search
            </button>

            <button
              type="button"
              onClick={() => { loadAnalyses(); }}
              className="p-2 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <RefreshCw size={16} />
            </button>
          </form>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 flex gap-3 flex-wrap items-center">
              <select
                value={languageFilter}
                onChange={(e) => { setLanguageFilter(e.target.value); setCurrentPage(1); }}
                className="text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">All Languages</option>
                {LANGUAGES.map(l => (
                  <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                className="text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="processing">Processing</option>
                <option value="failed">Failed</option>
              </select>

              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
                >
                  <X size={14} /> Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : analyses.length === 0 ? (
            <div className="text-center py-16">
              <FileCode size={48} className="mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p className="text-gray-500 dark:text-gray-400 mb-2">
                {hasFilters ? 'No tests match your filters' : 'No tests yet'}
              </p>
              {hasFilters ? (
                <button onClick={clearFilters} className="text-sm text-primary-600 hover:underline">
                  Clear filters
                </button>
              ) : (
                <button onClick={() => navigate('/analyze')} className="btn-primary text-sm mt-2">
                  Start First Test
                </button>
              )}
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    <div className="flex items-center gap-1">File Name <SortDesc size={12} /></div>
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Language</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Bugs</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tests</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Quality</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {analyses.map((analysis) => (
                  <tr key={analysis.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <FileCode size={16} className="text-gray-400 flex-shrink-0" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white max-w-[180px] truncate" title={analysis.file_name}>
                          {analysis.file_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs rounded-md capitalize font-medium">
                        {analysis.language || 'python'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full font-medium ${
                        analysis.status === 'completed'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : analysis.status === 'processing'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          analysis.status === 'completed' ? 'bg-green-500' :
                          analysis.status === 'processing' ? 'bg-blue-500 animate-pulse' : 'bg-red-500'
                        }`} />
                        {analysis.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-sm font-semibold ${analysis.bug_count > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {analysis.bug_count}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-700 dark:text-gray-300">
                      {analysis.test_count}
                    </td>
                    <td className="px-5 py-3.5">
                      {analysis.quality_score != null ? (
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full ${
                                analysis.quality_score >= 70 ? 'bg-green-500' :
                                analysis.quality_score >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${Math.min(100, analysis.quality_score)}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">
                            {analysis.quality_score.toFixed(0)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">N/A</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {new Date(analysis.created_at).toLocaleDateString()}<br />
                      <span className="text-xs">{new Date(analysis.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/analysis/${analysis.id}`)}
                          className="p-1.5 rounded-lg text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                          title="View details"
                        >
                          <Eye size={16} />
                        </button>
                        <a
                          href={`/api/analysis/${analysis.id}/export/report`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
                          title="Download report"
                        >
                          <Download size={16} />
                        </a>
                        <button
                          onClick={() => handleDelete(analysis.id, analysis.file_name)}
                          disabled={deleting === analysis.id}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                          title="Delete analysis"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {!loading && analyses.length > 0 && (
          <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 px-5 py-3">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing {((currentPage - 1) * PAGE_SIZE) + 1}–{((currentPage - 1) * PAGE_SIZE) + analyses.length} results
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-primary-50 dark:bg-primary-900/30 rounded-lg">
                {currentPage}
              </span>
              <button
                onClick={() => setCurrentPage(p => p + 1)}
                disabled={totalFetched < PAGE_SIZE}
                className="p-2 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AnalysisHistory;
