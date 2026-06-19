"""
MODULE 5: Insight & Recommendation Module
Aggregates analysis results and provides actionable recommendations
"""
from typing import Dict, List, Any
from collections import Counter
import statistics

class InsightGenerator:
    """Generate insights and recommendations from analysis results"""
    
    def __init__(self, bug_analysis: Dict, quality_analysis: Dict, test_results: Dict):
        self.bug_analysis = bug_analysis
        self.quality_analysis = quality_analysis
        self.test_results = test_results
    
    def generate_priority_insights(self) -> List[Dict[str, Any]]:
        """Generate prioritized insights based on severity and impact"""
        insights = []
        
        # Critical bugs requiring immediate attention
        critical_bugs =self.bug_analysis.get('critical_bugs', 0)
        high_bugs = self.bug_analysis.get('high_bugs', 0)
        
        if critical_bugs > 0:
            insights.append({
                "type": "critical_issue",
                "priority": "critical",
                "category": "security",
                "title": f"{critical_bugs} Critical Issues Detected",
                "description": f"Found {critical_bugs} critical security vulnerabilities or bugs that require immediate attention.",
                "impact_score": 10.0,
                "actionable_steps": [
                    "Review all critical security vulnerabilities",
                    "Fix hardcoded passwords and SQL injection risks",
                    "Update unsafe deserialization code",
                    "Run security testing before deployment"
                ]
            })
        
        if high_bugs > 5:
            insights.append({
                "type": "high_priority_issues",
                "priority": "high",
                "category": "reliability",
                "title": f"{high_bugs} High-Priority Bugs Found",
                "description": f"Multiple high-severity issues detected that may cause runtime failures.",
                "impact_score": 8.0,
                "actionable_steps": [
                    "Address error handling issues",
                    "Fix logical errors in control flow",
                    "Add input validation",
                    "Implement proper exception handling"
                ]
            })
        
        return insights
    
    def generate_quality_insights(self) -> List[Dict[str, Any]]:
        """Generate insights about code quality"""
        insights = []
        
        quality_score = self.quality_analysis.get('quality_score', {}).get('overall_score', 0)
        
        if quality_score < 60:
            insights.append({
                "type": "poor_quality",
                "priority": "high",
                "category": "maintainability",
                "title": "Low Code Quality Score",
                "description": f"Code quality score is {quality_score:.1f}/100, indicating significant quality issues.",
                "impact_score": 7.5,
                "actionable_steps": [
                    "Refactor complex functions",
                    "Improve code documentation",
                    "Reduce code duplication",
                    "Follow PEP 8 style guidelines"
                ]
            })
        
        # Complexity insights
        complexity_data = self.quality_analysis.get('cyclomatic_complexity', [])
        if complexity_data and not any('error' in c for c in complexity_data):
            high_complexity = [c for c in complexity_data if c.get('complexity', 0) > 10]
            
            if high_complexity:
                insights.append({
                    "type": "high_complexity",
                    "priority": "medium",
                    "category": "maintainability",
                    "title": f"{len(high_complexity)} Functions with High Complexity",
                    "description": "Several functions have cyclomatic complexity > 10, making them hard to maintain and test.",
                    "impact_score": 6.0,
                    "actionable_steps": [
                        f"Refactor {high_complexity[0].get('name', 'function')}",
                        "Break down complex logic into smaller functions",
                        "Reduce nested conditionals",
                        "Extract helper methods"
                    ]
                })
        
        # Maintainability insights
        mi_data = self.quality_analysis.get('maintainability_index', {})
        avg_mi = mi_data.get('average_mi', 100)
        
        if avg_mi < 10:
            insights.append({
                "type": "low_maintainability",
                "priority": "medium",
                "category": "maintainability",
                "title": "Low Maintainability Index",
                "description": f"Maintainability index is {avg_mi:.1f}, indicating code will be difficult to maintain.",
                "impact_score": 6.5,
                "actionable_steps": [
                    "Simplify complex logic",
                    "Add comprehensive documentation",
                    "Improve variable naming",
                    "Reduce function length"
                ]
            })
        
        # Code duplication
        duplicates = self.quality_analysis.get('code_duplication', [])
        if len(duplicates) > 0:
            insights.append({
                "type": "code_duplication",
                "priority": "medium",
                "category": "maintainability",
                "title": f"{len(duplicates)} Code Duplication Instances",
                "description": "Duplicated code blocks detected. This increases maintenance burden.",
                "impact_score": 5.0,
                "actionable_steps": [
                    "Extract common code into reusable functions",
                    "Create utility modules for shared logic",
                    "Apply DRY (Don't Repeat Yourself) principle",
                    "Consider using inheritance or composition"
                ]
            })
        
        # Code smells
        smells = self.quality_analysis.get('code_smells', [])
        if len(smells) > 3:
            insights.append({
                "type": "code_smells",
                "priority": "low",
                "category": "maintainability",
                "title": f"{len(smells)} Code Smells Detected",
                "description": "Multiple code smells found that may indicate design issues.",
                "impact_score": 4.0,
                "actionable_steps": [
                    "Review and refactor long methods",
                    "Split large classes",
                    "Reduce parameter count",
                    "Simplify nested code"
                ]
            })
        
        return insights
    
    def generate_testing_insights(self) -> List[Dict[str, Any]]:
        """Generate insights about test coverage"""
        insights = []
        
        total_tests = self.test_results.get('total_tests', 0)
        
        if total_tests < 5:
            insights.append({
                "type": "low_test_coverage",
                "priority": "medium",
                "category": "reliability",
                "title": "Insufficient Test Coverage",
                "description": f"Only {total_tests} test cases generated. More comprehensive testing needed.",
                "impact_score": 6.0,
                "actionable_steps": [
                    "Implement unit tests for all functions",
                    "Add boundary value tests",
                    "Create edge case tests",
                    "Increase test coverage to at least 80%"
                ]
            })
        
        return insights
    
    def generate_pattern_insights(self) -> List[Dict[str, Any]]:
        """Analyze patterns in bugs and issues"""
        insights = []
        
        all_bugs = self.bug_analysis.get('all_bugs', [])
        
        if not all_bugs:
            return insights
        
        # Analyze bug types
        bug_types = [bug.get('bug_type', 'unknown') for bug in all_bugs]
        type_counts = Counter(bug_types)
        
        most_common_type = type_counts.most_common(1)
        if most_common_type and most_common_type[0][1] > 2:
            bug_type, count = most_common_type[0]
            insights.append({
                "type": "recurring_pattern",
                "priority": "medium",
                "category": "reliability",
                "title": f"Recurring {bug_type.title()} Issues",
                "description": f"Detected {count} instances of {bug_type} issues. This pattern suggests systematic problems.",
                "impact_score": 5.5,
                "actionable_steps": [
                    f"Review all {bug_type} issues systematically",
                    "Establish coding standards to prevent these issues",
                    "Use linters and formatters",
                    "Conduct code reviews focusing on this pattern"
                ]
            })
        
        # Analyze severity distribution
        severities = [bug.get('severity', 'unknown') for bug in all_bugs]
        severity_counts = Counter(severities)
        
        if severity_counts.get('critical', 0) + severity_counts.get('high', 0) > len(all_bugs) * 0.5:
            insights.append({
                "type": "high_severity_trend",
                "priority": "high",
                "category": "reliability",
                "title": "High Proportion of Severe Issues",
                "description": "More than 50% of detected issues are critical or high severity.",
                "impact_score": 8.0,
                "actionable_steps": [
                    "Prioritize fixing high-severity issues first",
                    "Implement defensive programming practices",
                    "Add comprehensive error handling",
                    "Increase code review rigor"
                ]
            })
        
        return insights
    
    def generate_improvement_recommendations(self) -> List[Dict[str, Any]]:
        """Generate specific improvement recommendations"""
        recommendations = []
        
        # Documentation recommendation
        raw_metrics = self.quality_analysis.get('raw_metrics', {})
        if not raw_metrics.get('error'):
            total_lines = raw_metrics.get('loc', 1)
            comment_lines = raw_metrics.get('comments', 0)
            comment_ratio = comment_lines / total_lines if total_lines > 0 else 0
            
            if comment_ratio < 0.15:
                recommendations.append({
                    "type": "documentation",
                    "priority": "low",
                    "category": "maintainability",
                    "title": "Improve Code Documentation",
                    "description": f"Comment ratio is only {comment_ratio*100:.1f}%. Industry standard is 15-25%.",
                    "impact_score": 3.5,
                    "actionable_steps": [
                        "Add docstrings to all functions and classes",
                        "Document complex logic with inline comments",
                        "Create README with usage examples",
                        "Document API interfaces"
                    ]
                })
        
        # Error handling recommendation
        vulnerabilities = self.bug_analysis.get('vulnerabilities', [])
        if len(vulnerabilities) > 0:
            recommendations.append({
                "type": "security",
                "priority": "critical",
                "category": "security",
                "title": "Address Security Vulnerabilities",
                "description": f"Found {len(vulnerabilities)} security vulnerabilities that could be exploited.",
                "impact_score": 9.5,
                "actionable_steps": [
                    "Implement input validation and sanitization",
                    "Use parameterized queries to prevent SQL injection",
                    "Replace unsafe deserialization methods",
                    "Store sensitive data securely",
                    "Conduct security audit"
                ]
            })
        
        return recommendations
    
    def calculate_overall_health_score(self) -> Dict[str, Any]:
        """Calculate overall code health score"""
        quality_score = self.quality_analysis.get('quality_score', {}).get('overall_score', 50)
        
        # Bug penalty
        total_bugs = self.bug_analysis.get('total_bugs', 0)
        critical_bugs = self.bug_analysis.get('critical_bugs', 0)
        
        bug_penalty = min(total_bugs * 2 + critical_bugs * 5, 30)
        
        # Test coverage bonus
        total_tests = self.test_results.get('total_tests', 0)
        test_bonus = min(total_tests * 0.5, 10)
        
        health_score = quality_score - bug_penalty + test_bonus
        health_score = max(0, min(100, health_score))
        
        return {
            "health_score": round(health_score, 2),
            "quality_component": quality_score,
            "bug_penalty": bug_penalty,
            "test_bonus": test_bonus,
            "grade": self._get_health_grade(health_score),
            "status": self._get_health_status(health_score)
        }
    
    def _get_health_grade(self, score: float) -> str:
        """Convert health score to grade"""
        if score >= 90:
            return "A"
        elif score >= 80:
            return "B"
        elif score >= 70:
            return "C"
        elif score >= 60:
            return "D"
        else:
            return "F"
    
    def _get_health_status(self, score: float) -> str:
        """Get health status description"""
        if score >= 80:
            return "Excellent"
        elif score >= 70:
            return "Good"
        elif score >= 60:
            return "Fair"
        elif score >= 50:
            return "Poor"
        else:
            return "Critical"
    
    def generate_all_insights(self) -> Dict[str, Any]:
        """Generate comprehensive insights and recommendations"""
        priority_insights = self.generate_priority_insights()
        quality_insights = self.generate_quality_insights()
        testing_insights = self.generate_testing_insights()
        pattern_insights = self.generate_pattern_insights()
        recommendations = self.generate_improvement_recommendations()
        
        all_insights = priority_insights + quality_insights + testing_insights + pattern_insights + recommendations
        
        # Sort by impact score
        all_insights.sort(key=lambda x: x.get('impact_score', 0), reverse=True)
        
        health = self.calculate_overall_health_score()
        
        # Generate summary
        summary = {
            "total_insights": len(all_insights),
            "critical_items": len([i for i in all_insights if i.get('priority') == 'critical']),
            "high_priority_items": len([i for i in all_insights if i.get('priority') == 'high']),
            "medium_priority_items": len([i for i in all_insights if i.get('priority') == 'medium']),
            "improvement_areas": list(set(i.get('category', '') for i in all_insights))
        }
        
        return {
            "health_score": health,
            "summary": summary,
            "insights": all_insights,
            "top_priorities": all_insights[:5] if len(all_insights) > 5 else all_insights
        }
