// API Types
export interface User {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  full_name?: string;
  bio?: string;
  avatar_url?: string;
  is_active: boolean;
  is_admin?: boolean;
  last_login?: string;
  created_at: string;
}

export interface UserSettings {
  id: number;
  user_id: number;
  email_notifications: boolean;
  analysis_complete_notification: boolean;
  default_language: string;
  auto_analyze: boolean;
  preferred_analysis_type: string;
  theme: string;
  sidebar_collapsed: boolean;
  results_per_page: number;
  share_analytics: boolean;
  public_profile: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserActivity {
  id: number;
  activity_type: string;
  description: string;
  ip_address?: string;
  user_agent?: string;
  extra_data?: any;
  created_at: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface CodeAnalysisRequest {
  file_name: string;
  code_content: string;
  language?: string;
  analysis_type: 'full' | 'quick' | 'specific';
}

export interface BugReport {
  id: number;
  bug_type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  line_number?: number;
  description: string;
  suggestion?: string;
  confidence_score: number;
  detected_by: string;
}

export interface QualityMetric {
  id: number;
  metric_name: string;
  metric_value: number;
  metric_rank?: string;
  function_name?: string;
  details?: any;
}

export interface TestCase {
  id: number;
  test_name: string;
  test_type: string;
  function_tested?: string;
  test_code: string;
  input_params?: any;
  expected_output?: string;
  generation_method: string;
}

export interface Insight {
  id: number;
  insight_type: string;
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  actionable_steps?: string[];
  impact_score: number;
}

export interface CodeAnalysis {
  id: number;
  file_name: string;
  language: string;
  analysis_type: string;
  status: 'processing' | 'completed' | 'failed';
  created_at: string;
  completed_at?: string;
  ai_insights?: string;
  bug_reports: BugReport[];
  quality_metrics: QualityMetric[];
  test_cases: TestCase[];
  insights: Insight[];
}

export interface CodeAnalysisSummary {
  id: number;
  file_name: string;
  language: string;
  status: string;
  created_at: string;
  bug_count: number;
  quality_score?: number;
  test_count: number;
}

export interface StatsResponse {
  total_analyses: number;
  total_bugs_found: number;
  critical_bugs: number;
  total_tests_generated: number;
}

export interface WeeklyStatPoint {
  date: string;
  analyses: number;
  bugs: number;
  tests: number;
}

export interface LanguageBreakdown {
  language: string;
  count: number;
  percentage: number;
}

export interface BugSeverityBreakdown {
  severity: string;
  count: number;
}

export interface EnhancedStats {
  total_analyses: number;
  total_bugs_found: number;
  critical_bugs: number;
  total_tests_generated: number;
  avg_quality_score: number;
  weekly_trend: WeeklyStatPoint[];
  language_breakdown: LanguageBreakdown[];
  bug_severity_breakdown: BugSeverityBreakdown[];
  analyses_this_week: number;
  bugs_this_week: number;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  full_name?: string;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
  last_login?: string;
  total_analyses: number;
  total_bugs: number;
}

export interface AdminStats {
  total_users: number;
  active_users: number;
  total_analyses: number;
  total_bugs: number;
  total_tests: number;
  recent_registrations: number;
}

export interface FolderAnalysisResult {
  file_name: string;
  status: string;
  analysis_id?: number;
  bug_count: number;
  error?: string;
}

export interface FolderUploadResponse {
  total_files: number;
  processed: number;
  failed: number;
  results: FolderAnalysisResult[];
}
