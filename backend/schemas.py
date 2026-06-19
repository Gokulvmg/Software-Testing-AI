from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime

# User Schemas
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    is_active: bool
    is_admin: bool = False
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Code Analysis Schemas
class CodeAnalysisCreate(BaseModel):
    file_name: str
    code_content: str
    language: Optional[str] = None  # Auto-detect if not provided
    analysis_type: str = "full"  # full, quick, specific

class BugReportResponse(BaseModel):
    id: int
    bug_type: str
    severity: str
    line_number: Optional[int]
    description: str
    suggestion: Optional[str]
    confidence_score: float
    detected_by: str
    
    class Config:
        from_attributes = True

class QualityMetricResponse(BaseModel):
    id: int
    metric_name: str
    metric_value: float
    metric_rank: Optional[str]
    function_name: Optional[str]
    details: Optional[Dict[str, Any]]
    
    class Config:
        from_attributes = True

class TestCaseResponse(BaseModel):
    id: int
    test_name: str
    test_type: str
    function_tested: Optional[str]
    test_code: str
    input_params: Optional[Dict[str, Any]]
    expected_output: Optional[str]
    generation_method: str
    
    class Config:
        from_attributes = True

class InsightResponse(BaseModel):
    id: int
    insight_type: str
    title: str
    description: str
    priority: str
    category: str
    actionable_steps: Optional[List[str]]
    impact_score: float
    
    class Config:
        from_attributes = True

class CodeAnalysisResponse(BaseModel):
    id: int
    file_name: str
    language: str
    analysis_type: str
    status: str
    created_at: datetime
    completed_at: Optional[datetime]
    ai_insights: Optional[str]
    bug_reports: List[BugReportResponse] = []
    quality_metrics: List[QualityMetricResponse] = []
    test_cases: List[TestCaseResponse] = []
    insights: List[InsightResponse] = []
    
    class Config:
        from_attributes = True

class CodeAnalysisSummary(BaseModel):
    id: int
    file_name: str
    language: str
    status: str
    created_at: datetime
    bug_count: int
    quality_score: Optional[float]
    test_count: int
    
    class Config:
        from_attributes = True

# User Profile Schemas
class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None

class UserProfileResponse(BaseModel):
    id: int
    username: str
    email: str
    full_name: Optional[str]
    bio: Optional[str]
    avatar_url: Optional[str]
    is_active: bool
    last_login: Optional[datetime]
    created_at: datetime
    
    class Config:
        from_attributes = True

# User Settings Schemas
class UserSettingsUpdate(BaseModel):
    email_notifications: Optional[bool] = None
    analysis_complete_notification: Optional[bool] = None
    default_language: Optional[str] = None
    auto_analyze: Optional[bool] = None
    preferred_analysis_type: Optional[str] = None
    theme: Optional[str] = None
    sidebar_collapsed: Optional[bool] = None
    results_per_page: Optional[int] = None
    share_analytics: Optional[bool] = None
    public_profile: Optional[bool] = None

class UserSettingsResponse(BaseModel):
    id: int
    user_id: int
    email_notifications: bool
    analysis_complete_notification: bool
    default_language: str
    auto_analyze: bool
    preferred_analysis_type: str
    theme: str
    sidebar_collapsed: bool
    results_per_page: int
    share_analytics: bool
    public_profile: bool
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# User Activity Log Schemas
class UserActivityResponse(BaseModel):
    id: int
    activity_type: str
    description: str
    ip_address: Optional[str]
    user_agent: Optional[str]
    extra_data: Optional[Dict[str, Any]]
    created_at: datetime
    
    class Config:
        from_attributes = True

class UserActivityListResponse(BaseModel):
    activities: List[UserActivityResponse]
    total: int
    page: int
    page_size: int
    
    class Config:
        from_attributes = True


# Enhanced Stats Schemas
class WeeklyStatPoint(BaseModel):
    date: str
    analyses: int
    bugs: int
    tests: int

class LanguageBreakdown(BaseModel):
    language: str
    count: int
    percentage: float

class BugSeverityBreakdown(BaseModel):
    severity: str
    count: int

class EnhancedStatsResponse(BaseModel):
    total_analyses: int
    total_bugs_found: int
    critical_bugs: int
    total_tests_generated: int
    avg_quality_score: float
    weekly_trend: List[WeeklyStatPoint]
    language_breakdown: List[LanguageBreakdown]
    bug_severity_breakdown: List[BugSeverityBreakdown]
    analyses_this_week: int
    bugs_this_week: int

# Admin Schemas
class AdminUserResponse(BaseModel):
    id: int
    username: str
    email: str
    full_name: Optional[str]
    is_active: bool
    is_admin: bool
    created_at: datetime
    last_login: Optional[datetime]
    total_analyses: int
    total_bugs: int
    
    class Config:
        from_attributes = True

class AdminUserUpdate(BaseModel):
    is_active: Optional[bool] = None
    is_admin: Optional[bool] = None

class AdminStatsResponse(BaseModel):
    total_users: int
    active_users: int
    total_analyses: int
    total_bugs: int
    total_tests: int
    recent_registrations: int

# Folder Upload Schemas
class FolderAnalysisResult(BaseModel):
    file_name: str
    status: str
    analysis_id: Optional[int]
    bug_count: int
    error: Optional[str]

class FolderUploadResponse(BaseModel):
    total_files: int
    processed: int
    failed: int
    results: List[FolderAnalysisResult]

# Export Schemas
class ExportFormat(BaseModel):
    format: str  # json, csv, txt

# Analysis list with search/filter
class AnalysisListParams(BaseModel):
    skip: int = 0
    limit: int = 20
    search: Optional[str] = None
    language: Optional[str] = None
    status: Optional[str] = None
    severity_filter: Optional[str] = None
