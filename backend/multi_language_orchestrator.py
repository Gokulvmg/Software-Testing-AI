"""
Enhanced Multi-Language Analysis Orchestrator
Coordinates all analysis modules with language awareness and AI assistance
"""
from typing import Dict, Any, List
from language_detector import LanguageDetector, MultiLanguageAnalyzer, LANGUAGE_BUG_PATTERNS
from llm_service import llm_service
from modules import (
    CodePreprocessor, BugDetector, QualityAnalyzer, 
    TestCaseGenerator, InsightGenerator
)
import re

class MultiLanguageOrchestrator:
    """Orchestrates multi-language code analysis with AI assistance"""
    
    def __init__(self, code: str, language: str, filename: str = None):
        self.code = code
        self.language = language
        self.filename = filename
        self.analyzer = MultiLanguageAnalyzer()
    
    async def run_full_analysis(self) -> Dict[str, Any]:
        """Run complete analysis pipeline"""
        results = {}
        
        # 1. Basic language metrics
        results['language_metrics'] = self.analyzer.count_lines(self.code, self.language)
        results['functions'] = self.analyzer.extract_functions(self.code, self.language)
        results['classes'] = self.analyzer.extract_classes(self.code, self.language)
        
        # 2. Language-specific bug patterns
        results['language_specific_bugs'] = self._detect_language_patterns()
        
        # 3. Python-specific analysis (if Python)
        if self.language == 'python':
            results['python_analysis'] = await self._run_python_analysis()
        else:
            # For non-Python, rely more on AI
            results['static_analysis'] = await self._run_ai_analysis()
        
        # 4. AI-powered security analysis (best-effort; failures must not break analysis)
        if llm_service.api_key:
            try:
                ai_sec = await llm_service.analyze_code(
                    self.code, self.language, "security"
                )
                results['ai_security'] = ai_sec if not ai_sec.get('error') else {}
            except Exception as e:
                print(f"[WARN] AI security analysis skipped: {e}")
                results['ai_security'] = {}
            try:
                ai_qual = await llm_service.analyze_code(
                    self.code, self.language, "quality"
                )
                results['ai_quality'] = ai_qual if not ai_qual.get('error') else {}
            except Exception as e:
                print(f"[WARN] AI quality analysis skipped: {e}")
                results['ai_quality'] = {}
        
        return results
    
    def _detect_language_patterns(self) -> List[Dict]:
        """Detect language-specific bug patterns"""
        bugs = []
        patterns = LANGUAGE_BUG_PATTERNS.get(self.language, [])
        
        lines = self.code.split('\n')
        for i, line in enumerate(lines, 1):
            for pattern_def in patterns:
                if re.search(pattern_def['pattern'], line):
                    bugs.append({
                        'bug_type': pattern_def['type'],
                        'severity': pattern_def['severity'],
                        'line_number': i,
                        'description': pattern_def['message'],
                        'detected_by': f'{self.language}_patterns',
                        'confidence_score': 0.9
                    })
        
        return bugs
    
    async def _run_python_analysis(self) -> Dict[str, Any]:
        """Run Python-specific analysis using existing modules"""
        result = {}
        
        try:
            # Preprocessing
            preprocessor = CodePreprocessor(self.code)
            preprocessed = preprocessor.preprocess()
            result['preprocessing'] = preprocessed
            
            # Bug detection (features may be empty for minimal code)
            bug_detector = BugDetector()
            features = preprocessed.get('features') or {}
            bug_analysis = bug_detector.analyze(self.code, features)
            result['bugs'] = bug_analysis
            
            # Quality analysis
            quality_analyzer = QualityAnalyzer(self.code)
            quality_analysis = quality_analyzer.analyze()
            result['quality'] = quality_analysis
            
            # Test generation
            test_generator = TestCaseGenerator(self.code, preprocessed)
            test_results = test_generator.generate_all_tests()
            result['tests'] = test_results
            
        except Exception as e:
            print(f"Python analysis error: {str(e)}")
            result['error'] = str(e)
        
        return result
    
    async def _run_ai_analysis(self) -> Dict[str, Any]:
        """Run AI-powered analysis for non-Python languages"""
        result = {}
        
        if not llm_service.api_key:
            return {'error': 'OpenRouter API key not configured'}
        
        try:
            # Bug detection via AI
            bug_analysis = await llm_service.analyze_code(
                self.code, self.language, "bug_detection"
            )
            result['bugs'] = bug_analysis
            
            # Quality analysis via AI
            quality_analysis = await llm_service.analyze_code(
                self.code, self.language, "quality"
            )
            result['quality'] = quality_analysis
            
            # Test suggestions via AI
            test_suggestions = await llm_service.analyze_code(
                self.code, self.language, "test_suggestions"
            )
            result['tests'] = test_suggestions
            
        except Exception as e:
            print(f"AI analysis error: {str(e)}")
            result['error'] = str(e)
        
        return result
    
    def normalize_bugs(self, analysis_results: Dict) -> List[Dict]:
        """Normalize bugs from different sources into unified format"""
        all_bugs = []
        
        # Language-specific pattern bugs
        all_bugs.extend(analysis_results.get('language_specific_bugs', []))
        
        # Python analysis bugs
        if 'python_analysis' in analysis_results:
            python_bugs = analysis_results['python_analysis'].get('bugs', {}).get('all_bugs', [])
            all_bugs.extend(python_bugs)
        
        # AI-detected bugs
        if 'static_analysis' in analysis_results:
            ai_bugs = analysis_results['static_analysis'].get('bugs', {})
            if 'bugs' in ai_bugs:
                for bug in ai_bugs['bugs']:
                    all_bugs.append({
                        'bug_type': bug.get('type', 'unknown'),
                        'severity': bug.get('severity', 'medium'),
                        'line_number': bug.get('line'),
                        'description': bug.get('description', ''),
                        'suggestion': bug.get('suggestion'),
                        'detected_by': 'ai_analysis',
                        'confidence_score': 0.85
                    })
        
        # AI security bugs
        if 'ai_security' in analysis_results:
            ai_sec = analysis_results['ai_security']
            if not ai_sec.get('parsed', True):  # raw text
                # Parse raw analysis for bugs
                pass  # Could implement text parsing here
        
        return all_bugs
    
    def normalize_quality_metrics(self, analysis_results: Dict) -> List[Dict]:
        """Normalize quality metrics into unified format"""
        metrics = []
        
        # Language metrics
        lang_metrics = analysis_results.get('language_metrics', {})
        if lang_metrics:
            metrics.append({
                'metric_name': 'lines_of_code',
                'metric_value': float(lang_metrics.get('total', 0)),
                'details': lang_metrics
            })
        
        # Python quality metrics
        if 'python_analysis' in analysis_results:
            quality = analysis_results['python_analysis'].get('quality', {})
            if quality:
                # Add cyclomatic complexity
                for func_complexity in quality.get('cyclomatic_complexity', []):
                    if 'error' not in func_complexity:
                        metrics.append({
                            'metric_name': 'cyclomatic_complexity',
                            'metric_value': float(func_complexity.get('complexity', 0)),
                            'metric_rank': func_complexity.get('rank'),
                            'function_name': func_complexity.get('name'),
                            'details': func_complexity
                        })
                
                # Maintainability index
                mi = quality.get('maintainability_index', {})
                if not mi.get('error'):
                    metrics.append({
                        'metric_name': 'maintainability_index',
                        'metric_value': float(mi.get('average_mi', 0)),
                        'metric_rank': mi.get('overall_rank'),
                        'details': mi
                    })
                
                # Overall quality score
                quality_score = quality.get('quality_score', {})
                metrics.append({
                    'metric_name': 'overall_quality',
                    'metric_value': float(quality_score.get('overall_score', 0)),
                    'metric_rank': quality_score.get('grade'),
                    'details': quality_score
                })
        
        return metrics
    
    def normalize_test_cases(self, analysis_results: Dict) -> List[Dict]:
        """Normalize test cases into unified format"""
        tests = []
        
        # Python test cases
        if 'python_analysis' in analysis_results:
            python_tests = analysis_results['python_analysis'].get('tests', {}).get('all_tests', [])
            tests.extend(python_tests[:50])  # Limit to 50
        
        # AI test suggestions
        if 'static_analysis' in analysis_results:
            ai_tests = analysis_results['static_analysis'].get('tests', {})
            # Format AI test suggestions if structured
        
        return tests
