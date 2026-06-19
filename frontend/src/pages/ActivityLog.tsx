import React, { useState, useEffect } from 'react';
import { userAPI } from '../api';
import { toast } from 'react-toastify';
import { Activity, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import Layout from '../components/Layout';
import { UserActivity } from '../types';

const ACTIVITY_CONFIG: Record<string, { label: string; icon: string; color: string }> = {
  login: { label: 'Login', icon: '🔐', color: 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400' },
  analysis_created: { label: 'Test Created', icon: '🔍', color: 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' },
  analysis_deleted: { label: 'Test Deleted', icon: '🗑️', color: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400' },
  analysis_viewed: { label: 'Test Viewed', icon: '👁️', color: 'bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400' },
  profile_updated: { label: 'Profile Updated', icon: '✏️', color: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400' },
  settings_changed: { label: 'Settings Changed', icon: '⚙️', color: 'bg-gray-50 text-gray-700 dark:bg-gray-700 dark:text-gray-300' },
};

const ActivityLog: React.FC = () => {
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const PAGE_SIZE = 20;

  useEffect(() => {
    loadActivities();
  }, [page]);

  const loadActivities = async () => {
    try {
      setLoading(true);
      const data = await userAPI.getActivity(page, PAGE_SIZE);
      setActivities(data.activities);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load activity log');
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <Layout>
      <div className="p-6 max-w-3xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Activity Log</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              Track all your actions in STA — {total} total events
            </p>
          </div>
          <button
            onClick={loadActivities}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {/* Activity List */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-16">
              <Activity size={48} className="mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p className="text-gray-500 dark:text-gray-400">No activity recorded yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {activities.map((activity) => {
                const config = ACTIVITY_CONFIG[activity.activity_type] || {
                  label: activity.activity_type,
                  icon: '📝',
                  color: 'bg-gray-50 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                };
                return (
                  <div key={activity.id} className="px-5 py-4 flex items-start gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${config.color}`}>
                      {config.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${config.color}`}>
                          {config.label}
                        </span>
                        <span className="text-xs text-gray-400 flex-shrink-0">
                          {new Date(activity.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{activity.description}</p>
                      {activity.extra_data && (
                        <div className="mt-1 flex gap-2 flex-wrap">
                          {activity.extra_data.language && (
                            <span className="text-xs bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 px-1.5 py-0.5 rounded">
                              {activity.extra_data.language}
                            </span>
                          )}
                          {activity.extra_data.file_name && (
                            <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded truncate max-w-xs">
                              {activity.extra_data.file_name}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 px-5 py-3">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Page {page} of {totalPages} ({total} total)
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-primary-50 dark:bg-primary-900/30 rounded-lg">
                {page}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-2 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 transition-colors"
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

export default ActivityLog;
