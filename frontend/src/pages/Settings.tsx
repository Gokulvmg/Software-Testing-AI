import React, { useState, useEffect } from 'react';
import { userAPI } from '../api';
import { useThemeStore } from '../store/themeStore';
import { toast } from 'react-toastify';
import { Save, Bell, Code, Monitor, Eye, RefreshCw, Sun, Moon } from 'lucide-react';
import Layout from '../components/Layout';
import { UserSettings as UserSettingsType } from '../types';

const LANGUAGES = ['python', 'java', 'c', 'cpp', 'javascript', 'typescript', 'go', 'rust', 'php', 'ruby'];

const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }> = ({
  checked, onChange, disabled
}) => (
  <button
    onClick={() => !disabled && onChange(!checked)}
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
      checked ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
  >
    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
      checked ? 'translate-x-6' : 'translate-x-1'
    }`} />
  </button>
);

const SettingRow: React.FC<{ label: string; description?: string; children: React.ReactNode }> = ({
  label, description, children
}) => (
  <div className="flex items-center justify-between py-4 border-b border-gray-100 dark:border-gray-700 last:border-0">
    <div className="flex-1 mr-4">
      <p className="text-sm font-medium text-gray-900 dark:text-white">{label}</p>
      {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>}
    </div>
    {children}
  </div>
);

const ThemeSelector: React.FC = () => {
  const { theme, setTheme } = useThemeStore();
  return (
    <SettingRow label="Theme" description="Choose your preferred color theme">
      <div className="flex gap-2">
        <button
          onClick={() => setTheme('light')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all ${
            theme === 'light'
              ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
          }`}
        >
          <Sun size={18} /> Light
        </button>
        <button
          onClick={() => setTheme('dark')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all ${
            theme === 'dark'
              ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
          }`}
        >
          <Moon size={18} /> Dark
        </button>
      </div>
    </SettingRow>
  );
};

const Settings: React.FC = () => {
  const [settings, setSettings] = useState<UserSettingsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changed, setChanged] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await userAPI.getSettings();
      setSettings(data);
    } catch {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = <K extends keyof UserSettingsType>(key: K, value: UserSettingsType[K]) => {
    if (!settings) return;
    setSettings({ ...settings, [key]: value });
    setChanged(true);
  };

  const handleSave = async () => {
    if (!settings) return;
    try {
      setSaving(true);
      await userAPI.updateSettings(settings);
      setChanged(false);
      toast.success('Settings saved successfully');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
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

  if (!settings) return null;

  return (
    <Layout>
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
              Customize your STA experience
            </p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving || !changed}
            className="btn-primary text-sm flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {/* Notifications */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Bell size={18} className="text-primary-600" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
          </div>
          <SettingRow
            label="Email Notifications"
            description="Receive email updates about your analyses"
          >
            <Toggle
              checked={settings.email_notifications}
              onChange={(v) => updateSetting('email_notifications', v)}
            />
          </SettingRow>
          <SettingRow
            label="Testing Complete Notification"
            description="Get notified when testing finishes"
          >
            <Toggle
              checked={settings.analysis_complete_notification}
              onChange={(v) => updateSetting('analysis_complete_notification', v)}
            />
          </SettingRow>
        </div>

        {/* Testing Preferences */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Code size={18} className="text-primary-600" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Testing Preferences</h3>
          </div>
          <SettingRow label="Default Language" description="Automatically select this language for new tests">
            <select
              value={settings.default_language}
              onChange={(e) => updateSetting('default_language', e.target.value)}
              className="text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
            >
              {LANGUAGES.map(l => (
                <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
              ))}
            </select>
          </SettingRow>
          <SettingRow label="Default Testing Type" description="Type of testing to run by default">
            <select
              value={settings.preferred_analysis_type}
              onChange={(e) => updateSetting('preferred_analysis_type', e.target.value)}
              className="text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="full">Full Testing</option>
              <option value="quick">Quick Testing</option>
              <option value="specific">Specific Testing</option>
            </select>
          </SettingRow>
          <SettingRow label="Auto Test" description="Automatically start testing on file upload">
            <Toggle
              checked={settings.auto_analyze}
              onChange={(v) => updateSetting('auto_analyze', v)}
            />
          </SettingRow>
        </div>

        {/* UI Preferences */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Monitor size={18} className="text-primary-600" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Interface</h3>
          </div>
          <ThemeSelector />
          <SettingRow label="Sidebar Collapsed" description="Start with the sidebar collapsed">
            <Toggle
              checked={settings.sidebar_collapsed}
              onChange={(v) => updateSetting('sidebar_collapsed', v)}
            />
          </SettingRow>
          <SettingRow label="Results Per Page" description="Number of test results shown per page">
            <select
              value={settings.results_per_page}
              onChange={(e) => updateSetting('results_per_page', parseInt(e.target.value))}
              className="text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
            >
              {[5, 10, 20, 50].map(n => (
                <option key={n} value={n}>{n} per page</option>
              ))}
            </select>
          </SettingRow>
        </div>

        {/* Privacy */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Eye size={18} className="text-primary-600" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Privacy</h3>
          </div>
          <SettingRow label="Share Analytics" description="Contribute anonymized usage data to improve STA">
            <Toggle
              checked={settings.share_analytics}
              onChange={(v) => updateSetting('share_analytics', v)}
            />
          </SettingRow>
          <SettingRow label="Public Profile" description="Make your profile visible to other users">
            <Toggle
              checked={settings.public_profile}
              onChange={(v) => updateSetting('public_profile', v)}
            />
          </SettingRow>
        </div>

        {/* Reset */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Reset to Defaults</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Restore all settings to their default values</p>
            </div>
            <button
              onClick={loadSettings}
              className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <RefreshCw size={14} /> Reset
            </button>
          </div>
        </div>

        {/* Save button at bottom */}
        {changed && (
          <div className="fixed bottom-6 right-6">
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary shadow-lg flex items-center gap-2"
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Settings;
