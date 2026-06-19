import React, { useState, useEffect } from 'react';
import { userAPI, statsAPI } from '../api';
import { useAuthStore } from '../store/authStore';
import { toast } from 'react-toastify';
import { User, Mail, Calendar, Edit3, Save, X, Shield, Bug, FileCode, TestTube, Clock } from 'lucide-react';
import Layout from '../components/Layout';
import { UserProfile as UserProfileType, EnhancedStats, UserActivity } from '../types';

const Profile: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const [profile, setProfile] = useState<UserProfileType | null>(null);
  const [stats, setStats] = useState<EnhancedStats | null>(null);
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ full_name: '', bio: '' });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const [profileData, statsData, activityData] = await Promise.all([
        userAPI.getProfile(),
        statsAPI.getEnhanced(),
        userAPI.getActivity(1, 5)
      ]);
      setProfile(profileData);
      setStats(statsData);
      setActivities(activityData.activities);
      setForm({ full_name: profileData.full_name || '', bio: profileData.bio || '' });
    } catch {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updated = await userAPI.updateProfile(form);
      setProfile(updated);
      setEditing(false);
      toast.success('Profile updated successfully');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'login': return '🔐';
      case 'analysis_created': return '🔍';
      case 'analysis_deleted': return '🗑️';
      case 'profile_updated': return '✏️';
      case 'settings_changed': return '⚙️';
      default: return '📝';
    }
  };

  const userInitials = profile?.username?.slice(0, 2).toUpperCase() || 'U';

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
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
              {/* Avatar */}
              <div className="flex flex-col items-center mb-5">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold mb-3">
                  {userInitials}
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {profile?.full_name || profile?.username}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">@{profile?.username}</p>
                {profile?.is_admin && (
                  <span className="mt-2 flex items-center gap-1 px-2.5 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-semibold rounded-full">
                    <Shield size={11} /> Admin
                  </span>
                )}
              </div>

              {/* Profile Info */}
              {!editing ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 text-sm">
                    <Mail size={15} className="text-gray-400 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700 dark:text-gray-300 break-all">{profile?.email}</span>
                  </div>
                  {profile?.bio && (
                    <div className="flex items-start gap-2 text-sm">
                      <User size={15} className="text-gray-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700 dark:text-gray-300">{profile.bio}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar size={15} className="text-gray-400 flex-shrink-0" />
                    <span className="text-gray-500 dark:text-gray-400">
                      Joined {new Date(profile?.created_at || '').toLocaleDateString()}
                    </span>
                  </div>
                  {profile?.last_login && (
                    <div className="flex items-center gap-2 text-sm">
                      <Clock size={15} className="text-gray-400 flex-shrink-0" />
                      <span className="text-gray-500 dark:text-gray-400">
                        Last login {new Date(profile.last_login).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  <button
                    onClick={() => setEditing(true)}
                    className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
                  >
                    <Edit3 size={15} /> Edit Profile
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Full Name</label>
                    <input
                      type="text"
                      value={form.full_name}
                      onChange={(e) => setForm(f => ({ ...f, full_name: e.target.value }))}
                      placeholder="Your full name"
                      className="input-field text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Bio</label>
                    <textarea
                      value={form.bio}
                      onChange={(e) => setForm(f => ({ ...f, bio: e.target.value }))}
                      placeholder="Tell us about yourself..."
                      rows={3}
                      className="input-field text-sm resize-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex-1 btn-primary text-sm flex items-center justify-center gap-1"
                    >
                      <Save size={14} /> {saving ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      onClick={() => { setEditing(false); setForm({ full_name: profile?.full_name || '', bio: profile?.bio || '' }); }}
                      className="flex-1 btn-secondary text-sm flex items-center justify-center gap-1"
                    >
                      <X size={14} /> Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Stats & Activity */}
          <div className="lg:col-span-2 space-y-5">
            {/* Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Your Statistics</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Analyses', value: stats?.total_analyses || 0, icon: <FileCode size={18} className="text-primary-600" />, bg: 'bg-primary-50 dark:bg-primary-900/20' },
                  { label: 'Bugs Found', value: stats?.total_bugs_found || 0, icon: <Bug size={18} className="text-red-600" />, bg: 'bg-red-50 dark:bg-red-900/20' },
                  { label: 'Tests Made', value: stats?.total_tests_generated || 0, icon: <TestTube size={18} className="text-green-600" />, bg: 'bg-green-50 dark:bg-green-900/20' },
                  { label: 'Avg Quality', value: `${stats?.avg_quality_score?.toFixed(0) || 0}`, icon: <span className="text-yellow-600 font-bold text-sm">Q</span>, bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
                ].map((item) => (
                  <div key={item.label} className={`${item.bg} rounded-lg p-3 flex flex-col items-center text-center`}>
                    <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center mb-1.5 shadow-sm">
                      {item.icon}
                    </div>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{item.value}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* This Week */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">This Week</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{stats?.analyses_this_week || 0}</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400">Analyses performed</p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
                  <p className="text-2xl font-bold text-red-700 dark:text-red-300">{stats?.bugs_this_week || 0}</p>
                  <p className="text-xs text-red-600 dark:text-red-400">Bugs detected</p>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
              </div>
              {activities.length === 0 ? (
                <p className="text-center text-gray-400 py-6 text-sm">No recent activity</p>
              ) : (
                <div className="space-y-3">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <span className="text-lg flex-shrink-0">{getActivityIcon(activity.activity_type)}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-700 dark:text-gray-300 truncate">{activity.description}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(activity.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
