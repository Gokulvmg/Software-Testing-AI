"""
Enhanced Analysis Endpoint for Multi-Language Support
Add this to main.py or replace the existing analyze endpoint
"""

# Add these imports to main.py:
# from multi_language_orchestrator import MultiLanguageOrchestrator
# from language_detector import LanguageDetector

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
        
        # STEP 3: Store bugs
        all_bugs = orchestrator.normalize_bugs(analysis_results)
        for bug in all_bugs:
            db_bug = BugReport(
                analysis_id=db_analysis.id,
                bug_type=bug.get('bug_type', 'unknown'),
                severity=bug.get('severity', 'medium'),
                line_number=bug.get('line_number'),
                description=bug.get('description', ''),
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
                metric_value=metric[' metric_value'],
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
        
        # STEP 6: Generate AI insights
        if llm_service.api_key and all_bugs:
            ai_insights_text = await llm_service.get_improvement_suggestions(
                code, detected_language, all_bugs
            )
            db_analysis.ai_insights = ai_insights_text
        
        # STEP 7: Generate traditional insights
        if 'python_analysis' in analysis_results:
            bug_analysis = analysis_results['python_analysis'].get('bugs', {})
            quality_analysis = analysis_results['python_analysis'].get('quality', {})
            test_results = analysis_results['python_analysis'].get('tests', {})
            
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
        
        # STEP 8: Mark analysis as completed
        db_analysis.status = "completed"
        db_analysis.completed_at = datetime.utcnow()
        
        db.commit()
        db.refresh(db_analysis)
        
        print(f"[OK] Analysis completed for {detected_language} code")
        
        return db_analysis
        
    except Exception as e:
        print(f"[ERROR] Analysis failed: {str(e)}")
        db_analysis.status = "failed"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


# Also add a language list endpoint
@app.get("/api/analysis/languages")
async def get_supported_languages():
    """Get list of supported programming languages"""
    return {
        "languages": settings.SUPPORTED_LANGUAGES,
        "default": "python",
        "ai_powered": bool(settings.OPENROUTER_API_KEY)
    }
