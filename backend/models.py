from sqlalchemy import Column, Integer, String, DateTime, Float, Text, JSON, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)
    
    # Profile fields
    full_name = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True)
    bio = Column(Text, nullable=True)
    
    # Relationships
    analyses = relationship("CodeAnalysis", back_populates="user", cascade="all, delete-orphan")
    settings = relationship("UserSettings", back_populates="user", uselist=False, cascade="all, delete-orphan")
    activity_logs = relationship("UserActivityLog", back_populates="user", cascade="all, delete-orphan")

class CodeAnalysis(Base):
    __tablename__ = "code_analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    file_name = Column(String, nullable=False)
    code_content = Column(Text, nullable=False)
    language = Column(String, default="python")  # Programming language
    analysis_type = Column(String)  # full, quick, specific
    status = Column(String, default="processing")  # processing, completed, failed
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    # AI-powered analysis results
    ai_insights = Column(Text, nullable=True)  # LLM-generated insights
    
    # Relationships
    user = relationship("User", back_populates="analyses")
    bug_reports = relationship("BugReport", back_populates="analysis", cascade="all, delete-orphan")
    quality_metrics = relationship("QualityMetric", back_populates="analysis", cascade="all, delete-orphan")
    test_cases = relationship("TestCase", back_populates="analysis", cascade="all, delete-orphan")
    insights = relationship("Insight", back_populates="analysis", cascade="all, delete-orphan")

class BugReport(Base):
    __tablename__ = "bug_reports"
    
    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("code_analyses.id"))
    bug_type = Column(String)  # syntax, logical, runtime, vulnerability
    severity = Column(String)  # critical, high, medium, low
    line_number = Column(Integer, nullable=True)
    description = Column(Text)
    suggestion = Column(Text, nullable=True)
    confidence_score = Column(Float, default=0.0)
    detected_by = Column(String)  # pylint, ml_model, pattern_matching
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    analysis = relationship("CodeAnalysis", back_populates="bug_reports")

class QualityMetric(Base):
    __tablename__ = "quality_metrics"
    
    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("code_analyses.id"))
    metric_name = Column(String)  # cyclomatic_complexity, maintainability_index, etc.
    metric_value = Column(Float)
    metric_rank = Column(String, nullable=True)  # A, B, C, D, E, F
    function_name = Column(String, nullable=True)
    details = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    analysis = relationship("CodeAnalysis", back_populates="quality_metrics")

class TestCase(Base):
    __tablename__ = "test_cases"
    
    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("code_analyses.id"))
    test_name = Column(String)
    test_type = Column(String)  # unit, boundary, edge_case, integration
    function_tested = Column(String, nullable=True)
    test_code = Column(Text)
    input_params = Column(JSON, nullable=True)
    expected_output = Column(String, nullable=True)
    generation_method = Column(String)  # cfg_analysis, boundary_analysis, ai_generated
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    analysis = relationship("CodeAnalysis", back_populates="test_cases")

class Insight(Base):
    __tablename__ = "insights"
    
    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, ForeignKey("code_analyses.id"))
    insight_type = Column(String)  # recommendation, pattern, trend, priority
    title = Column(String)
    description = Column(Text)
    priority = Column(String)  # critical, high, medium, low
    category = Column(String)  # performance, security, maintainability, reliability
    actionable_steps = Column(JSON, nullable=True)
    impact_score = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    analysis = relationship("CodeAnalysis", back_populates="insights")

class UserSettings(Base):
    __tablename__ = "user_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    
    # Notification preferences
    email_notifications = Column(Boolean, default=True)
    analysis_complete_notification = Column(Boolean, default=True)
    
    # Analysis preferences
    default_language = Column(String, default="python")
    auto_analyze = Column(Boolean, default=False)
    preferred_analysis_type = Column(String, default="full")  # full, quick, specific
    
    # UI preferences
    theme = Column(String, default="dark")  # dark, light
    sidebar_collapsed = Column(Boolean, default=False)
    results_per_page = Column(Integer, default=10)
    
    # Privacy settings
    share_analytics = Column(Boolean, default=False)
    public_profile = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="settings")

class UserActivityLog(Base):
    __tablename__ = "user_activity_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    
    # Activity details
    activity_type = Column(String)  # login, logout, analysis_created, analysis_viewed, analysis_deleted, profile_updated, settings_changed
    description = Column(String)
    ip_address = Column(String, nullable=True)
    user_agent = Column(String, nullable=True)
    
    # Additional data (JSON for flexibility)
    extra_data = Column(JSON, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="activity_logs")

