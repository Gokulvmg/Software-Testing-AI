import React, { useState, useEffect } from 'react';
import { adminAPI } from '../api';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Users, Shield, UserCheck, UserX, Trash2, Search,
  RefreshCw, AlertTriangle, Bug, FileCode, Crown
} from 'lucide-react';
import Layout from '../components/Layout';
import { AdminUser, AdminStats } from '../types';

const UserManagement: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuthStore();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<number | null>(null);
  const [updating, setUpdating] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'stats'>('users');

  useEffect(() => {
    if (!isAdmin()) {
      navigate('/dashboard');
      return;
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersData, statsData] = await Promise.all([
        adminAPI.getUsers(0, 50, search || undefined),
        adminAPI.getStats()
      ]);
      setUsers(usersData);
      setStats(statsData);
    } catch (error: any) {
      if (error.response?.status === 403) {
        toast.error('Admin access required');
        navigate('/dashboard');
      } else {
        toast.error('Failed to load admin data');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  const handleToggleActive = async (user: AdminUser) => {
    try {
      setUpdating(user.id);
      await adminAPI.updateUser(user.id, { is_active: !user.is_active });
      toast.success(`User ${user.username} ${!user.is_active ? 'activated' : 'deactivated'}`);
      loadData();
    } catch {
      toast.error('Failed to update user');
    } finally {
      setUpdating(null);
    }
  };

  const handleToggleAdmin = async (user: AdminUser) => {
    try {
      setUpdating(user.id);
      await adminAPI.updateUser(user.id, { is_admin: !user.is_admin });
      toast.success(`${user.username} admin status updated`);
      loadData();
    } catch {
      toast.error('Failed to update admin status');
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (user: AdminUser) => {
    if (!window.confirm(`Delete user "${user.username}"? This will delete ALL their data permanently.`)) return;
    try {
      setDeleting(user.id);
      await adminAPI.deleteUser(user.id);
      toast.success(`User ${user.username} deleted`);
      loadData();
    } catch {
      toast.error('Failed to delete user');
    } finally {
      setDeleting(null);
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

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
              <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-semibold rounded-full flex items-center gap-1">
                <Shield size={11} /> Admin
              </span>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              Manage all users and monitor platform usage
            </p>
          </div>
          <button
            onClick={loadData}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {(['users', 'stats'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors capitalize ${
                activeTab === tab
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {tab === 'users' ? <span className="flex items-center gap-1"><Users size={14} /> Users ({users.length})</span> : <span className="flex items-center gap-1"><FileCode size={14} /> Platform Stats</span>}
            </button>
          ))}
        </div>

        {activeTab === 'stats' && stats && (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Total Users', value: stats.total_users, icon: <Users size={20} className="text-primary-600" />, bg: 'bg-primary-50 dark:bg-primary-900/20' },
              { label: 'Active Users', value: stats.active_users, icon: <UserCheck size={20} className="text-green-600" />, bg: 'bg-green-50 dark:bg-green-900/20' },
              { label: 'New This Week', value: stats.recent_registrations, icon: <Crown size={20} className="text-yellow-600" />, bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
              { label: 'Total Analyses', value: stats.total_analyses, icon: <FileCode size={20} className="text-blue-600" />, bg: 'bg-blue-50 dark:bg-blue-900/20' },
              { label: 'Total Bugs', value: stats.total_bugs, icon: <Bug size={20} className="text-red-600" />, bg: 'bg-red-50 dark:bg-red-900/20' },
              { label: 'Total Tests', value: stats.total_tests, icon: <Shield size={20} className="text-purple-600" />, bg: 'bg-purple-50 dark:bg-purple-900/20' },
            ].map((item) => (
              <div key={item.label} className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-5`}>
                <div className={`w-10 h-10 rounded-lg ${item.bg} flex items-center justify-center mb-3`}>
                  {item.icon}
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{item.value}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{item.label}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'users' && (
          <>
            {/* Search */}
            <form onSubmit={handleSearch} className="flex gap-3">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by username or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <button type="submit" className="btn-primary text-sm px-4">Search</button>
            </form>

            {/* Users Table */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">User</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Analyses</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Bugs</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Joined</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Last Login</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-gray-400">
                        <Users size={40} className="mx-auto mb-2 opacity-50" />
                        No users found
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {user.username.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">{user.username}</p>
                                {user.is_admin && (
                                  <Crown size={12} className="text-yellow-500" />
                                )}
                              </div>
                              <p className="text-xs text-gray-400">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full font-medium ${
                            user.is_active
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${user.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
                            {user.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-700 dark:text-gray-300">{user.total_analyses}</td>
                        <td className="px-5 py-3.5 text-sm text-gray-700 dark:text-gray-300">{user.total_bugs}</td>
                        <td className="px-5 py-3.5 text-sm text-gray-500 dark:text-gray-400">
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-500 dark:text-gray-400">
                          {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleToggleActive(user)}
                              disabled={updating === user.id}
                              title={user.is_active ? 'Deactivate user' : 'Activate user'}
                              className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                                user.is_active
                                  ? 'text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
                                  : 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                              }`}
                            >
                              {user.is_active ? <UserX size={15} /> : <UserCheck size={15} />}
                            </button>
                            <button
                              onClick={() => handleToggleAdmin(user)}
                              disabled={updating === user.id}
                              title={user.is_admin ? 'Remove admin' : 'Make admin'}
                              className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                                user.is_admin
                                  ? 'text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20'
                                  : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                              }`}
                            >
                              <Crown size={15} />
                            </button>
                            <button
                              onClick={() => handleDelete(user)}
                              disabled={deleting === user.id}
                              title="Delete user"
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default UserManagement;
