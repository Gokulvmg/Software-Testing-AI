"""
FastAPI Main Application
Complete REST API for AI-Based Automated Software Testing System
"""
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Query
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from datetime import timedelta, datetime, date, timedelta as td
from typing import List, Optional
import uvicorn
import zipfile
import io
import json
import csv

from database import get_db, init_db
from models import User, CodeAnalysis, BugReport, QualityMetric, TestCase, Insight, UserSettings, UserActivityLog
from schemas import (
    UserCreate, UserResponse, Token, CodeAnalysisCreate, 
    CodeAnalysisResponse, CodeAnalysisSummary
)
import schemas
from auth import (
    get_password_hash, authenticate_user, create_access_token,
    get_current_active_user, get_user_by_username, get_user_by_email
)
from config import settings

# Import analysis modules
from modules import (
    CodePreprocessor, BugDetector, QualityAnalyzer, 
    TestCaseGenerator, InsightGenerator
)

# Import language detection and LLM service
from language_detector import LanguageDetector, MultiLanguageAnalyzer, LANGUAGE_BUG_PATTERNS
from llm_service import llm_service
from multi_language_orchestrator import MultiLanguageOrchestrator

app = FastAPI(
    title="AI-Based Automated Software Testing & Code Quality System",
    description="Complete API for automated bug detection, code quality analysis, and test generation",
    version="2.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request logging middleware
@app.middleware("http")
async def log_requests(request, call_next):
    print(f"\n[REQUEST] {request.method} {request.url.path}")
    response = await call_next(request)
    print(f"[RESPONSE] {request.method} {request.url.path} - Status: {response.status_code}")
    return response

# Initialize database on startup
@app.on_event("startup")
def startup_event():
    init_db()
    print("[OK] Database initialized successfully")

# Health check endpoint
@app.get("/")
async def root():
    return {
        "message": "AI-Based Automated Software Testing System API",
        "version": "2.0.0",
        "status": "running"
    }

# Test endpoint to verify API connectivity
@app.get("/api/health")
async def health_check():
    """Public health check endpoint - no auth required"""
    print("[API HIT] /api/health - Health check called")
    return {
        "status": "ok",
        "message": "Backend API is reachable",
        "version": "2.0.0"
    }

# ============================================================================
# AUTHENTICATION ENDPOINTS
# ============================================================================

@app.post("/api/auth/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user: UserCreate, db: Session = Depends(get_db)):
    """Register a new user"""
    # Check if username exists
    if get_user_by_username(db, user.username):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    # Check if email exists
    if get_user_by_email(db, user.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    db_user = User(
        username=user.username,
        email=user.email,
        hashed_password=get_password_hash(user.password)
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    return db_user

@app.post("/api/auth/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Login and get access token"""
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Update last login time
    user.last_login = datetime.utcnow()
    db.commit()
    
    # Log activity
    activity = UserActivityLog(
        user_id=user.id,
        activity_type="login",
        description=f"User {user.username} logged in"
    )
    db.add(activity)
    db.commit()
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/auth/me", response_model=UserResponse)
async def read_users_me(current_user: User = Depends(get_current_active_user)):
    """Get current user information"""
    return current_user

# ============================================================================
# USER PROFILE & SETTINGS ENDPOINTS
# ============================================================================

@app.get("/api/users/profile", response_model=schemas.UserProfileResponse)
async def get_user_profile(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get current user's profile"""
    return current_user

@app.put("/api/users/profile", response_model=schemas.UserProfileResponse)
async def update_user_profile(
    profile_update: schemas.UserProfileUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update current user's profile"""
    # Update user fields
    if profile_update.full_name is not None:
        current_user.full_name = profile_update.full_name
    if profile_update.bio is not None:
        current_user.bio = profile_update.bio
    if profile_update.avatar_url is not None:
        current_user.avatar_url = profile_update.avatar_url
    
    db.commit()
    db.refresh(current_user)
    
    # Log activity
    activity = UserActivityLog(
        user_id=current_user.id,
        activity_type="profile_updated",
        description="User updated their profile"
    )
    db.add(activity)
    db.commit()
    
    return current_user

@app.get("/api/users/settings", response_model=schemas.UserSettingsResponse)
async def get_user_settings(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get current user's settings"""
    # Get or create settings
    settings = db.query(UserSettings).filter(UserSettings.user_id == current_user.id).first()
    if not settings:
        settings = UserSettings(user_id=current_user.id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings

@app.put("/api/users/settings", response_model=schemas.UserSettingsResponse)
async def update_user_settings(
    settings_update: schemas.UserSettingsUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update current user's settings"""
    # Get or create settings
    settings = db.query(UserSettings).filter(UserSettings.user_id == current_user.id).first()
    if not settings:
        settings = UserSettings(user_id=current_user.id)
        db.add(settings)
    
    # Update settings fields
    if settings_update.email_notifications is not None:
        settings.email_notifications = settings_update.email_notifications
    if settings_update.analysis_complete_notification is not None:
        settings.analysis_complete_notification = settings_update.analysis_complete_notification
    if settings_update.default_language is not None:
        settings.default_language = settings_update.default_language
    if settings_update.auto_analyze is not None:
        settings.auto_analyze = settings_update.auto_analyze
    if settings_update.preferred_analysis_type is not None:
        settings.preferred_analysis_type = settings_update.preferred_analysis_type
    if settings_update.theme is not None:
        settings.theme = settings_update.theme
    if settings_update.sidebar_collapsed is not None:
        settings.sidebar_collapsed = settings_update.sidebar_collapsed
    if settings_update.results_per_page is not None:
        settings.results_per_page = settings_update.results_per_page
    if settings_update.share_analytics is not None:
        settings.share_analytics = settings_update.share_analytics
    if settings_update.public_profile is not None:
        settings.public_profile = settings_update.public_profile
    
    settings.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(settings)
    
    # Log activity
    activity = UserActivityLog(
        user_id=current_user.id,
        activity_type="settings_changed",
        description="User updated their settings"
    )
    db.add(activity)
    db.commit()
    
    return settings

@app.get("/api/users/activity", response_model=schemas.UserActivityListResponse)
async def get_user_activity(
    page: int = 1,
    page_size: int = 20,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get current user's activity history"""
    # Calculate pagination
    skip = (page - 1) * page_size
    
    # Query activities
    activities = db.query(UserActivityLog).filter(
        UserActivityLog.user_id == current_user.id
    ).order_by(UserActivityLog.created_at.desc()).offset(skip).limit(page_size).all()
    
    # Get total count
    total = db.query(UserActivityLog).filter(
        UserActivityLog.user_id == current_user.id
    ).count()
    
    return schemas.UserActivityListResponse(
        activities=activities,
        total=total,
        page=page,
        page_size=page_size
    )

# ============================================================================
# CODE ANALYSIS ENDPOINTS
# ============================================================================

@app.post("/api/analysis/analyze", response_model=CodeAnalysisResponse, status_code=status.HTTP_201_CREATED)
async def analyze_code(
    analysis_request: CodeAnalysisCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Comprehensive code analysis
    - Preprocessing with AST parsing
    - Bug detection (static, ML, pattern-based, security)
    - Code quality analysis
    - Test case generation
    - Insights and recommendations
    """
    
    # Create analysis record
    db_analysis = CodeAnalysis(
        user_id=current_user.id,
        file_name=analysis_request.file_name,
        code_content=analysis_request.code_content,
        analysis_type=analysis_request.analysis_type,
        status="processing"
    )
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    
    try:
        code = analysis_request.code_content
        
        # MODULE 1: Preprocessing
        preprocessor = CodePreprocessor(code)
        preprocessed = preprocessor.preprocess()
        features = preprocessed['features']
        
        # MODULE 2: Bug Detection
        bug_detector = BugDetector()
        bug_analysis = bug_detector.analyze(code, features)
        
        # Store bug reports
        for bug in bug_analysis.get('all_bugs', []):
            db_bug = BugReport(
                analysis_id=db_analysis.id,
                bug_type=bug.get('bug_type', 'unknown'),
                severity=bug.get('severity', 'medium'),
                line_number=bug.get('line_number'),
                description=bug.get('message', bug.get('description', '')),
                suggestion=bug.get('suggestion'),
                confidence_score=bug.get('confidence_score', bug.get('confidence', 0.8)),
                detected_by=bug.get('detected_by', 'static_analysis')
            )
            db.add(db_bug)
        
        # MODULE 3: Quality Analysis
        quality_analyzer = QualityAnalyzer(code)
        quality_analysis = quality_analyzer.analyze()
        
        # Store quality metrics
        # Cyclomatic complexity
        for metric in quality_analysis.get('cyclomatic_complexity', []):
            if 'error' not in metric:
                db_metric = QualityMetric(
                    analysis_id=db_analysis.id,
                    metric_name='cyclomatic_complexity',
                    metric_value=float(metric.get('complexity', 0)),
                    metric_rank=metric.get('rank'),
                    function_name=metric.get('name'),
                    details=metric
                )
                db.add(db_metric)
        
        # Maintainability index
        mi_data = quality_analysis.get('maintainability_index', {})
        if not mi_data.get('error'):
            db_metric = QualityMetric(
                analysis_id=db_analysis.id,
                metric_name='maintainability_index',
                metric_value=float(mi_data.get('average_mi', 0)),
                metric_rank=mi_data.get('overall_rank'),
                details=mi_data
            )
            db.add(db_metric)
        
        # Overall quality score
        quality_score = quality_analysis.get('quality_score', {})
        db_metric = QualityMetric(
            analysis_id=db_analysis.id,
            metric_name='overall_quality',
            metric_value=float(quality_score.get('overall_score', 0)),
            metric_rank=quality_score.get('grade'),
            details=quality_score
        )
        db.add(db_metric)
        
        # MODULE 4: Test Case Generation
        test_generator = TestCaseGenerator(code, preprocessed)
        test_results = test_generator.generate_all_tests()
        
        # Store test cases
        for test in test_results.get('all_tests', [])[:50]:  # Limit to 50 tests
            db_test = TestCase(
                analysis_id=db_analysis.id,
                test_name=test.get('test_name'),
                test_type=test.get('test_type'),
                function_tested=test.get('function_tested'),
                test_code=test.get('test_code'),
                input_params=test.get('input_params'),
                expected_output=test.get('expected_output'),
                generation_method=test.get('generation_method')
            )
            db.add(db_test)
        
        # MODULE 5: Insights and Recommendations
        insight_generator = InsightGenerator(bug_analysis, quality_analysis, test_results)
        insights_data = insight_generator.generate_all_insights()
        
        # Store insights
        for insight in insights_data.get('insights', []):
            db_insight = Insight(
                analysis_id=db_analysis.id,
                insight_type=insight.get('type'),
                title=insight.get('title'),
                description=insight.get('description'),
                priority=insight.get('priority'),
                category=insight.get('category'),
                actionable_steps=insight.get('actionable_steps'),
                impact_score=float(insight.get('impact_score', 0))
            )
            db.add(db_insight)
        
        # Update analysis status
        db_analysis.status = "completed"
        db_analysis.completed_at = datetime.utcnow()
        
        db.commit()
        db.refresh(db_analysis)
        
        return db_analysis
    
    except Exception as e:
        db_analysis.status = "failed"
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis failed: {str(e)}"
        )

@app.post("/api/analysis/upload", response_model=CodeAnalysisResponse, status_code=status.HTTP_201_CREATED)
async def upload_and_analyze(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Upload a code file and analyze it (supports all languages)"""
    
    SUPPORTED_EXTENSIONS = ['.py', '.java', '.c', '.cpp', '.js', '.ts', '.go', '.rs', '.php', '.rb', '.cs', '.swift', '.kt']
    
    file_ext = '.' + file.filename.rsplit('.', 1)[-1].lower() if '.' in file.filename else ''
    if file_ext not in SUPPORTED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type. Supported: {', '.join(SUPPORTED_EXTENSIONS)}"
        )
    
    content = await file.read()
    try:
        code_content = content.decode('utf-8')
    except UnicodeDecodeError:
        code_content = content.decode('latin-1')
    
    # Detect language from extension
    ext_to_lang = {
        '.py': 'python', '.java': 'java', '.c': 'c', '.cpp': 'cpp',
        '.js': 'javascript', '.ts': 'typescript', '.go': 'go', '.rs': 'rust',
        '.php': 'php', '.rb': 'ruby', '.cs': 'csharp', '.swift': 'swift', '.kt': 'kotlin'
    }
    detected_language = ext_to_lang.get(file_ext, 'python')
    
    analysis_request = CodeAnalysisCreate(
        file_name=file.filename,
        code_content=code_content,
        language=detected_language,
        analysis_type="full"
    )
    
    return await analyze_code_v2(analysis_request, current_user, db)


@app.post("/api/analysis/upload-folder", response_model=schemas.FolderUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_folder_analyze(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Upload a ZIP archive of code files and analyze each file"""
    print(f"[FOLDER] ZIP upload received: {file.filename} from user {current_user.username}")
    
    if not file.filename.endswith('.zip'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a ZIP file containing your code files"
        )
    
    SUPPORTED_EXTENSIONS = {'.py', '.java', '.c', '.cpp', '.js', '.ts', '.go', '.rs', '.php', '.rb'}
    EXT_TO_LANG = {
        '.py': 'python', '.java': 'java', '.c': 'c', '.cpp': 'cpp',
        '.js': 'javascript', '.ts': 'typescript', '.go': 'go', '.rs': 'rust',
        '.php': 'php', '.rb': 'ruby'
    }
    
    content = await file.read()
    results = []
    processed = 0
    failed = 0
    
    try:
        zip_buffer = io.BytesIO(content)
        with zipfile.ZipFile(zip_buffer, 'r') as zf:
            code_files = [
                name for name in zf.namelist()
                if not name.endswith('/')
                and '.' + name.rsplit('.', 1)[-1].lower() in SUPPORTED_EXTENSIONS
                and not name.startswith('__')
                and not '/.' in name
            ]
            
            if not code_files:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="No supported code files found in ZIP archive"
                )
            
            # Limit to 20 files per upload
            code_files = code_files[:20]
            print(f"[FOLDER] Found {len(code_files)} code files to analyze: {code_files}")
            
            for fname in code_files:
                try:
                    file_data = zf.read(fname)
                    try:
                        code_content = file_data.decode('utf-8')
                    except UnicodeDecodeError:
                        code_content = file_data.decode('latin-1')
                    
                    ext = '.' + fname.rsplit('.', 1)[-1].lower()
                    lang = EXT_TO_LANG.get(ext, 'python')
                    base_name = fname.split('/')[-1]
                    
                    analysis_request = CodeAnalysisCreate(
                        file_name=base_name,
                        code_content=code_content,
                        language=lang,
                        analysis_type="full"
                    )
                    
                    analysis = await analyze_code_v2(analysis_request, current_user, db)
                    print(f"[FOLDER]   OK: {base_name} -> analysis_id={analysis.id}, bugs={len(analysis.bug_reports)}")
                    results.append(schemas.FolderAnalysisResult(
                        file_name=base_name,
                        status="completed",
                        analysis_id=analysis.id,
                        bug_count=len(analysis.bug_reports),
                        error=None
                    ))
                    processed += 1
                    
                except Exception as e:
                    print(f"[FOLDER]   FAIL: {fname.split('/')[-1]} - {str(e)}")
                    results.append(schemas.FolderAnalysisResult(
                        file_name=fname.split('/')[-1],
                        status="failed",
                        analysis_id=None,
                        bug_count=0,
                        error=str(e)
                    ))
                    failed += 1
    
    except zipfile.BadZipFile:
        print("[FOLDER] ERROR: Invalid ZIP file")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid ZIP file"
        )
    
    print(f"[FOLDER] Done: {processed} processed, {failed} failed")
    return schemas.FolderUploadResponse(
        total_files=len(results),
        processed=processed,
        failed=failed,
        results=results
    )

@app.get("/api/analysis/languages")
async def get_supported_languages():
    """Get list of supported programming languages"""
    return {
        "languages": settings.SUPPORTED_LANGUAGES,
        "default": "python",
        "ai_powered": bool(settings.OPENROUTER_API_KEY)
    }


@app.get("/api/analysis/list", response_model=List[CodeAnalysisSummary])
async def list_analyses(
    skip: int = 0,
    limit: int = 20,
    search: Optional[str] = Query(None),
    language: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """List all analyses for the current user with optional search/filter"""
    query = db.query(CodeAnalysis).filter(CodeAnalysis.user_id == current_user.id)
    
    if search:
        query = query.filter(CodeAnalysis.file_name.ilike(f"%{search}%"))
    if language:
        query = query.filter(CodeAnalysis.language == language)
    if status_filter:
        query = query.filter(CodeAnalysis.status == status_filter)
    
    analyses = query.order_by(CodeAnalysis.created_at.desc()).offset(skip).limit(limit).all()
    
    summaries = []
    for analysis in analyses:
        bug_count = db.query(BugReport).filter(BugReport.analysis_id == analysis.id).count()
        test_count = db.query(TestCase).filter(TestCase.analysis_id == analysis.id).count()
        
        quality_metric = db.query(QualityMetric).filter(
            QualityMetric.analysis_id == analysis.id,
            QualityMetric.metric_name == 'overall_quality'
        ).first()
        
        quality_score = quality_metric.metric_value if quality_metric else None
        
        summaries.append(CodeAnalysisSummary(
            id=analysis.id,
            file_name=analysis.file_name,
            language=analysis.language or 'python',
            status=analysis.status,
            created_at=analysis.created_at,
            bug_count=bug_count,
            quality_score=quality_score,
            test_count=test_count
        ))
    
    return summaries

@app.get("/api/analysis/{analysis_id}", response_model=CodeAnalysisResponse)
async def get_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get detailed analysis results"""
    analysis = db.query(CodeAnalysis).filter(
        CodeAnalysis.id == analysis_id,
        CodeAnalysis.user_id == current_user.id
    ).first()
    
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis not found"
        )
    
    return analysis

@app.delete("/api/analysis/{analysis_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Delete an analysis"""
    analysis = db.query(CodeAnalysis).filter(
        CodeAnalysis.id == analysis_id,
        CodeAnalysis.user_id == current_user.id
    ).first()
    
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analysis not found"
        )
    
    # Log activity before deletion
    activity = UserActivityLog(
        user_id=current_user.id,
        activity_type="analysis_deleted",
        description=f"Deleted analysis of {analysis.file_name}",
        extra_data={
            "analysis_id": analysis.id,
            "file_name": analysis.file_name
        }
    )
    db.add(activity)
    db.commit()
    
    db.delete(analysis)
    db.commit()
    
    return None

# ============================================================================
# STATISTICS ENDPOINTS
# ============================================================================

@app.get("/api/stats/summary")
async def get_stats_summary(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get summary statistics for the current user"""
    
    total_analyses = db.query(CodeAnalysis).filter(
        CodeAnalysis.user_id == current_user.id
    ).count()
    
    total_bugs = db.query(BugReport).join(CodeAnalysis).filter(
        CodeAnalysis.user_id == current_user.id
    ).count()
    
    critical_bugs = db.query(BugReport).join(CodeAnalysis).filter(
        CodeAnalysis.user_id == current_user.id,
        BugReport.severity == 'critical'
    ).count()
    
    total_tests = db.query(TestCase).join(CodeAnalysis).filter(
        CodeAnalysis.user_id == current_user.id
    ).count()
    
    return {
        "total_analyses": total_analyses,
        "total_bugs_found": total_bugs,
        "critical_bugs": critical_bugs,
        "total_tests_generated": total_tests
    }


@app.get("/api/stats/enhanced")
async def get_enhanced_stats(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get enhanced statistics with trends and breakdowns"""
    
    user_analyses = db.query(CodeAnalysis).filter(CodeAnalysis.user_id == current_user.id)
    
    total_analyses = user_analyses.count()
    total_bugs = db.query(BugReport).join(CodeAnalysis).filter(CodeAnalysis.user_id == current_user.id).count()
    critical_bugs = db.query(BugReport).join(CodeAnalysis).filter(
        CodeAnalysis.user_id == current_user.id, BugReport.severity == 'critical'
    ).count()
    total_tests = db.query(TestCase).join(CodeAnalysis).filter(CodeAnalysis.user_id == current_user.id).count()
    
    # Average quality score
    quality_metrics = db.query(QualityMetric).join(CodeAnalysis).filter(
        CodeAnalysis.user_id == current_user.id,
        QualityMetric.metric_name == 'overall_quality'
    ).all()
    avg_quality = sum(m.metric_value for m in quality_metrics) / len(quality_metrics) if quality_metrics else 0.0
    
    # Weekly trend (last 7 days)
    weekly_trend = []
    for i in range(6, -1, -1):
        day = datetime.utcnow().date() - td(days=i)
        day_start = datetime.combine(day, datetime.min.time())
        day_end = datetime.combine(day, datetime.max.time())
        
        day_analyses = user_analyses.filter(
            CodeAnalysis.created_at >= day_start,
            CodeAnalysis.created_at <= day_end
        ).all()
        
        day_analysis_ids = [a.id for a in day_analyses]
        day_bugs = db.query(BugReport).filter(BugReport.analysis_id.in_(day_analysis_ids)).count() if day_analysis_ids else 0
        day_tests = db.query(TestCase).filter(TestCase.analysis_id.in_(day_analysis_ids)).count() if day_analysis_ids else 0
        
        weekly_trend.append({
            "date": day.strftime("%b %d"),
            "analyses": len(day_analyses),
            "bugs": day_bugs,
            "tests": day_tests
        })
    
    # This week stats
    week_start = datetime.utcnow().date() - td(days=7)
    analyses_this_week = user_analyses.filter(CodeAnalysis.created_at >= week_start).count()
    week_analysis_ids = [a.id for a in user_analyses.filter(CodeAnalysis.created_at >= week_start).all()]
    bugs_this_week = db.query(BugReport).filter(BugReport.analysis_id.in_(week_analysis_ids)).count() if week_analysis_ids else 0
    
    # Language breakdown
    from sqlalchemy import func
    lang_counts = db.query(
        CodeAnalysis.language, func.count(CodeAnalysis.id).label('count')
    ).filter(CodeAnalysis.user_id == current_user.id).group_by(CodeAnalysis.language).all()
    
    language_breakdown = [
        {
            "language": row.language or 'python',
            "count": row.count,
            "percentage": round(row.count / total_analyses * 100, 1) if total_analyses > 0 else 0
        }
        for row in lang_counts
    ]
    
    # Bug severity breakdown
    severity_counts = db.query(
        BugReport.severity, func.count(BugReport.id).label('count')
    ).join(CodeAnalysis).filter(CodeAnalysis.user_id == current_user.id).group_by(BugReport.severity).all()
    
    bug_severity_breakdown = [
        {"severity": row.severity, "count": row.count}
        for row in severity_counts
    ]
    
    return {
        "total_analyses": total_analyses,
        "total_bugs_found": total_bugs,
        "critical_bugs": critical_bugs,
        "total_tests_generated": total_tests,
        "avg_quality_score": round(avg_quality, 1),
        "weekly_trend": weekly_trend,
        "language_breakdown": language_breakdown,
        "bug_severity_breakdown": bug_severity_breakdown,
        "analyses_this_week": analyses_this_week,
        "bugs_this_week": bugs_this_week
    }


# ============================================================================
# EXPORT ENDPOINTS
# ============================================================================

@app.get("/api/analysis/{analysis_id}/export/tests")
async def export_test_cases(
    analysis_id: int,
    format: str = Query("txt", enum=["txt", "json", "csv"]),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Export test cases for an analysis"""
    analysis = db.query(CodeAnalysis).filter(
        CodeAnalysis.id == analysis_id,
        CodeAnalysis.user_id == current_user.id
    ).first()
    
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    tests = db.query(TestCase).filter(TestCase.analysis_id == analysis_id).all()
    
    if format == "json":
        data = [
            {
                "test_name": t.test_name,
                "test_type": t.test_type,
                "function_tested": t.function_tested,
                "test_code": t.test_code,
                "generation_method": t.generation_method
            }
            for t in tests
        ]
        content = json.dumps(data, indent=2)
        media_type = "application/json"
        filename = f"tests_{analysis.file_name}.json"
    
    elif format == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["test_name", "test_type", "function_tested", "generation_method", "test_code"])
        for t in tests:
            writer.writerow([t.test_name, t.test_type, t.function_tested or "", t.generation_method, t.test_code])
        content = output.getvalue()
        media_type = "text/csv"
        filename = f"tests_{analysis.file_name}.csv"
    
    else:  # txt
        lines = [f"# Test Cases for {analysis.file_name}\n# Generated by STA System\n\n"]
        for i, t in enumerate(tests, 1):
            lines.append(f"# Test {i}: {t.test_name} ({t.test_type})\n")
            lines.append(t.test_code)
            lines.append("\n\n" + "="*60 + "\n\n")
        content = "".join(lines)
        media_type = "text/plain"
        filename = f"tests_{analysis.file_name}.txt"
    
    return StreamingResponse(
        io.BytesIO(content.encode('utf-8')),
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


@app.get("/api/analysis/{analysis_id}/export/report")
async def export_analysis_report(
    analysis_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Export full analysis report as JSON"""
    analysis = db.query(CodeAnalysis).filter(
        CodeAnalysis.id == analysis_id,
        CodeAnalysis.user_id == current_user.id
    ).first()
    
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    bugs = db.query(BugReport).filter(BugReport.analysis_id == analysis_id).all()
    metrics = db.query(QualityMetric).filter(QualityMetric.analysis_id == analysis_id).all()
    tests = db.query(TestCase).filter(TestCase.analysis_id == analysis_id).all()
    insights = db.query(Insight).filter(Insight.analysis_id == analysis_id).all()
    
    report = {
        "report_generated_at": datetime.utcnow().isoformat(),
        "analysis": {
            "id": analysis.id,
            "file_name": analysis.file_name,
            "language": analysis.language,
            "status": analysis.status,
            "created_at": analysis.created_at.isoformat(),
        },
        "summary": {
            "total_bugs": len(bugs),
            "critical_bugs": sum(1 for b in bugs if b.severity == 'critical'),
            "high_bugs": sum(1 for b in bugs if b.severity == 'high'),
            "total_tests": len(tests),
            "total_insights": len(insights),
        },
        "bugs": [
            {
                "severity": b.severity, "bug_type": b.bug_type,
                "line": b.line_number, "description": b.description,
                "suggestion": b.suggestion, "confidence": b.confidence_score
            }
            for b in bugs
        ],
        "quality_metrics": [
            {"name": m.metric_name, "value": m.metric_value, "rank": m.metric_rank}
            for m in metrics
        ],
        "test_cases": [
            {"name": t.test_name, "type": t.test_type, "code": t.test_code}
            for t in tests
        ],
        "insights": [
            {
                "title": i.title, "priority": i.priority,
                "description": i.description, "steps": i.actionable_steps
            }
            for i in insights
        ],
        "ai_insights": analysis.ai_insights
    }
    
    content = json.dumps(report, indent=2)
    return StreamingResponse(
        io.BytesIO(content.encode('utf-8')),
        media_type="application/json",
        headers={"Content-Disposition": f'attachment; filename="report_{analysis.file_name}.json"'}
    )


# ============================================================================
# ADMIN ENDPOINTS
# ============================================================================

def get_admin_user(current_user: User = Depends(get_current_active_user)):
    """Dependency to require admin access"""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user


@app.get("/api/admin/stats", response_model=schemas.AdminStatsResponse)
async def get_admin_stats(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Get system-wide admin statistics"""
    from sqlalchemy import func
    
    total_users = db.query(User).count()
    active_users = db.query(User).filter(User.is_active == True).count()
    total_analyses = db.query(CodeAnalysis).count()
    total_bugs = db.query(BugReport).count()
    total_tests = db.query(TestCase).count()
    
    week_ago = datetime.utcnow() - td(days=7)
    recent_registrations = db.query(User).filter(User.created_at >= week_ago).count()
    
    return schemas.AdminStatsResponse(
        total_users=total_users,
        active_users=active_users,
        total_analyses=total_analyses,
        total_bugs=total_bugs,
        total_tests=total_tests,
        recent_registrations=recent_registrations
    )


@app.get("/api/admin/users", response_model=List[schemas.AdminUserResponse])
async def get_all_users(
    skip: int = 0,
    limit: int = 50,
    search: Optional[str] = Query(None),
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Get all users (admin only)"""
    from sqlalchemy import func
    
    query = db.query(User)
    if search:
        query = query.filter(
            (User.username.ilike(f"%{search}%")) | (User.email.ilike(f"%{search}%"))
        )
    
    users = query.order_by(User.created_at.desc()).offset(skip).limit(limit).all()
    
    result = []
    for user in users:
        total_analyses = db.query(CodeAnalysis).filter(CodeAnalysis.user_id == user.id).count()
        total_bugs = db.query(BugReport).join(CodeAnalysis).filter(CodeAnalysis.user_id == user.id).count()
        
        result.append(schemas.AdminUserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            full_name=user.full_name,
            is_active=user.is_active,
            is_admin=user.is_admin,
            created_at=user.created_at,
            last_login=user.last_login,
            total_analyses=total_analyses,
            total_bugs=total_bugs
        ))
    
    return result


@app.put("/api/admin/users/{user_id}", response_model=schemas.AdminUserResponse)
async def update_user_admin(
    user_id: int,
    update: schemas.AdminUserUpdate,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Update user status or admin role (admin only)"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user_id == admin_user.id:
        raise HTTPException(status_code=400, detail="Cannot modify your own admin status")
    
    if update.is_active is not None:
        user.is_active = update.is_active
    if update.is_admin is not None:
        user.is_admin = update.is_admin
    
    db.commit()
    db.refresh(user)
    
    total_analyses = db.query(CodeAnalysis).filter(CodeAnalysis.user_id == user.id).count()
    total_bugs = db.query(BugReport).join(CodeAnalysis).filter(CodeAnalysis.user_id == user.id).count()
    
    return schemas.AdminUserResponse(
        id=user.id, username=user.username, email=user.email,
        full_name=user.full_name, is_active=user.is_active, is_admin=user.is_admin,
        created_at=user.created_at, last_login=user.last_login,
        total_analyses=total_analyses, total_bugs=total_bugs
    )


@app.delete("/api/admin/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user_admin(
    user_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Delete a user account (admin only)"""
    if user_id == admin_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(user)
    db.commit()
    return None


@app.post("/api/admin/make-admin/{user_id}")
async def make_user_admin(
    user_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Grant admin privileges to a user"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_admin = True
    db.commit()
    return {"message": f"User {user.username} is now an admin"}


@app.get("/api/admin/analyses", response_model=List[CodeAnalysisSummary])
async def get_all_analyses_admin(
    skip: int = 0,
    limit: int = 50,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Get all analyses across all users (admin only)"""
    analyses = db.query(CodeAnalysis).order_by(
        CodeAnalysis.created_at.desc()
    ).offset(skip).limit(limit).all()
    
    summaries = []
    for analysis in analyses:
        bug_count = db.query(BugReport).filter(BugReport.analysis_id == analysis.id).count()
        test_count = db.query(TestCase).filter(TestCase.analysis_id == analysis.id).count()
        quality_metric = db.query(QualityMetric).filter(
            QualityMetric.analysis_id == analysis.id,
            QualityMetric.metric_name == 'overall_quality'
        ).first()
        summaries.append(CodeAnalysisSummary(
            id=analysis.id,
            file_name=analysis.file_name,
            language=analysis.language or 'python',
            status=analysis.status,
            created_at=analysis.created_at,
            bug_count=bug_count,
            quality_score=quality_metric.metric_value if quality_metric else None,
            test_count=test_count
        ))
    
    return summaries

# ============================================================================
# MULTI-LANGUAGE ANALYSIS ENDPOINT (V2)
# ============================================================================

@app.post("/api/analysis/analyze-v2", response_model=CodeAnalysisResponse, status_code=status.HTTP_201_CREATED)
async def analyze_code_v2(
    analysis_request: CodeAnalysisCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Enhanced multi-language code analysis with AI assistance
    Supports: Python, Java, C, C++, JavaScript, TypeScript, Go, Rust, PHP, Ruby
    """
    print("=" * 80)
    print(f"[API HIT] /api/analysis/analyze-v2 - User: {current_user.username}")
    print(f"[REQUEST] File: {analysis_request.file_name}, Language: {analysis_request.language}")
    print(f"[REQUEST] Code length: {len(analysis_request.code_content)} chars")
    print("=" * 80)
    
    code = analysis_request.code_content
    
    # STEP 1: Detect programming language
    detected_language = analysis_request.language or LanguageDetector.detect_language(
        code, analysis_request.file_name
    )
    print(f"[INFO] Analyzing {detected_language} code: {analysis_request.file_name}")
    
    # Create analysis record
    db_analysis = CodeAnalysis(
        user_id=current_user.id,
        file_name=analysis_request.file_name,
        code_content=code,
        language=detected_language,
        analysis_type=analysis_request.analysis_type,
        status="processing"
    )
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    
    try:
        # STEP 2: Run multi-language analysis
        orchestrator = MultiLanguageOrchestrator(code, detected_language, analysis_request.file_name)
        analysis_results = await orchestrator.run_full_analysis()
        
        # STEP 3: Store bugs with smart filtering
        all_bugs = orchestrator.normalize_bugs(analysis_results)
        
        # Filter trivial convention bugs for small code snippets
        code_lines = len(code.strip().split('\n'))
        bugs_filtered = 0
        if code_lines <= 5:
            # For very small code (≤5 lines), exclude trivial convention bugs
            trivial_conventions = ['missing-module-docstring', 'missing-final-newline', 'invalid-name']
            original_count = len(all_bugs)
            all_bugs = [
                bug for bug in all_bugs 
                if not (bug.get('severity') == 'low' and 
                       bug.get('bug_type') == 'convention' and
                       any(conv in str(bug.get('message', '')).lower() for conv in trivial_conventions))
            ]
            bugs_filtered = original_count - len(all_bugs)
            if bugs_filtered > 0:
                print(f"[INFO] Filtered {bugs_filtered} trivial convention bugs for small code snippet")
        
        for bug in all_bugs:
            db_bug = BugReport(
                analysis_id=db_analysis.id,
                bug_type=bug.get('bug_type', 'unknown'),
                severity=bug.get('severity', 'medium'),
                line_number=bug.get('line_number'),
                description=bug.get('description') or bug.get('message', ''),
                suggestion=bug.get('suggestion'),
                confidence_score=bug.get('confidence_score', 0.8),
                detected_by=bug.get('detected_by', 'multi_language_analysis')
            )
            db.add(db_bug)
        
        # STEP 4: Store quality metrics
        all_metrics = orchestrator.normalize_quality_metrics(analysis_results)
        for metric in all_metrics:
            db_metric = QualityMetric(
                analysis_id=db_analysis.id,
                metric_name=metric['metric_name'],
                metric_value=metric['metric_value'],
                metric_rank=metric.get('metric_rank'),
                function_name=metric.get('function_name'),
                details=metric.get('details')
            )
            db.add(db_metric)
        
        # STEP 5: Store test cases
        all_tests = orchestrator.normalize_test_cases(analysis_results)
        for test in all_tests[:50]:  # Limit to 50
            db_test = TestCase(
                analysis_id=db_analysis.id,
                test_name=test.get('test_name', ''),
                test_type=test.get('test_type', 'unit'),
                function_tested=test.get('function_tested'),
                test_code=test.get('test_code', ''),
                input_params=test.get('input_params'),
                expected_output=test.get('expected_output'),
                generation_method=test.get('generation_method', 'ai_generated')
            )
            db.add(db_test)
        
        # STEP 6: Generate AI insights (best-effort; rate limits must not fail analysis)
        ai_note = ""
        if bugs_filtered > 0 and code_lines <= 5:
            ai_note = f"\n\n**Note:** {bugs_filtered} trivial style convention(s) were automatically filtered out for this small code snippet (module docstring, final newline, etc.). These are not actual bugs."
        
        if settings.OPENROUTER_API_KEY and all_bugs:
            try:
                ai_insights_text = await llm_service.get_improvement_suggestions(
                    code, detected_language, all_bugs
                )
                db_analysis.ai_insights = ai_insights_text + ai_note
            except Exception as e:
                print(f"[WARN] AI improvement suggestions skipped: {e}")
                db_analysis.ai_insights = "AI insights temporarily unavailable." + ai_note
        elif bugs_filtered > 0:
            db_analysis.ai_insights = f"No significant bugs detected!{ai_note}"
        
        # STEP 7: Generate traditional insights (defensive for minimal/empty data)
        if 'python_analysis' in analysis_results and 'error' not in analysis_results['python_analysis']:
            try:
                bug_analysis = analysis_results['python_analysis'].get('bugs', {}) or {}
                quality_analysis = analysis_results['python_analysis'].get('quality', {}) or {}
                test_results = analysis_results['python_analysis'].get('tests', {}) or {}
                
                insight_generator = InsightGenerator(bug_analysis, quality_analysis, test_results)
                insights_data = insight_generator.generate_all_insights()
                
                for insight in insights_data.get('insights', []):
                    db_insight = Insight(
                        analysis_id=db_analysis.id,
                        insight_type=insight.get('type'),
                        title=insight.get('title'),
                        description=insight.get('description'),
                        priority=insight.get('priority'),
                        category=insight.get('category'),
                        actionable_steps=insight.get('actionable_steps'),
                        impact_score=float(insight.get('impact_score', 0))
                    )
                    db.add(db_insight)
            except Exception as e:
                print(f"[WARN] Insight generation skipped: {e}")
        
        # STEP 8: Mark analysis as completed
        db_analysis.status = "completed"
        db_analysis.completed_at = datetime.utcnow()
        
        db.commit()
        db.refresh(db_analysis)
        
        # Log activity
        activity = UserActivityLog(
            user_id=current_user.id,
            activity_type="analysis_created",
            description=f"Analyzed {db_analysis.file_name} ({detected_language})",
            extra_data={
                "analysis_id": db_analysis.id,
                "language": detected_language,
                "file_name": db_analysis.file_name
            }
        )
        db.add(activity)
        db.commit()
        
        print(f"[OK] Analysis completed for {detected_language} code")
        
        return db_analysis
        
    except Exception as e:
        print(f"[ERROR] Analysis failed: {str(e)}")
        import traceback
        traceback.print_exc()
        db_analysis.status = "failed"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
