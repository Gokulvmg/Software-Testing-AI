"""
MODULE 3: Code Quality Analysis Module
Enhanced with Maintainability Index, code duplication detection, and comprehensive metrics
"""
import ast
import re
from typing import Dict, List, Any
from radon.complexity import cc_visit, average_complexity
from radon.metrics import mi_visit, h_visit
from radon.raw import analyze
import difflib

class QualityAnalyzer:
    """Comprehensive code quality analysis"""
    
    def __init__(self, code: str):
        self.code = code
    
    def calculate_cyclomatic_complexity(self) -> List[Dict[str, Any]]:
        """Calculate Cyclomatic Complexity using Radon"""
        try:
            results = cc_visit(self.code)
            complexity_data = []
            
            for block in results:
                complexity_data.append({
                    "name": block.name,
                    "type": block.type,
                    "complexity": block.complexity,
                    "rank": block.rank,  # A, B, C, D, E, F
                    "line_start": block.lineno,
                    "line_end": block.endline,
                    "classification": self._classify_complexity(block.complexity)
                })
            
            return complexity_data
        except Exception as e:
            return [{"error": str(e)}]
    
    def _classify_complexity(self, complexity: int) -> str:
        """Classify complexity level"""
        if complexity <= 5:
            return "Simple"
        elif complexity <= 10:
            return "Moderate"
        elif complexity <= 20:
            return "Complex"
        else:
            return "Very Complex"
    
    def calculate_maintainability_index(self) -> Dict[str, Any]:
        """Calculate Maintainability Index"""
        try:
            mi_results = mi_visit(self.code, multi=True)
            
            maintainability_scores = []
            for result in mi_results:
                maintainability_scores.append({
                    "name": getattr(result, 'name', 'module'),
                    "mi_score": result.mi,
                    "rank": result.rank,
                    "classification": self._classify_maintainability(result.mi)
                })
            
            # Calculate average MI
            avg_mi = sum(r['mi_score'] for r in maintainability_scores) / len(maintainability_scores) if maintainability_scores else 0
            
            return {
                "average_mi": avg_mi,
                "details": maintainability_scores,
                "overall_rank": self._get_mi_rank(avg_mi)
            }
        except Exception as e:
            return {"error": str(e), "average_mi": 0, "details": []}
    
    def _classify_maintainability(self, mi_score: float) -> str:
        """Classify maintainability level"""
        if mi_score >= 20:
            return "Highly Maintainable"
        elif mi_score >= 10:
            return "Moderately Maintainable"
        else:
            return "Difficult to Maintain"
    
    def _get_mi_rank(self, mi_score: float) -> str:
        """Get maintainability rank"""
        if mi_score >= 20:
            return "A"
        elif mi_score >= 10:
            return "B"
        else:
            return "C"
    
    def calculate_halstead_metrics(self) -> Dict[str, Any]:
        """Calculate Halstead complexity metrics"""
        try:
            h_results = h_visit(self.code)
            
            return {
                "vocabulary": h_results.total.vocabulary,
                "length": h_results.total.length,
                "volume": h_results.total.volume,
                "difficulty": h_results.total.difficulty,
                "effort": h_results.total.effort,
                "time_to_program": h_results.total.time,
                "bugs_estimate": h_results.total.bugs
            }
        except Exception as e:
            return {"error": str(e)}
    
    def analyze_raw_metrics(self) -> Dict[str, Any]:
        """Calculate raw code metrics"""
        try:
            raw = analyze(self.code)
            
            return {
                "loc": raw.loc,  # Lines of Code
                "lloc": raw.lloc,  # Logical Lines of Code
                "sloc": raw.sloc,  # Source Lines of Code
                "comments": raw.comments,
                "multi_line_comments": raw.multi,
                "blank_lines": raw.blank,
                "single_comments": raw.single_comments
            }
        except Exception as e:
            return {"error": str(e)}
    
    def detect_code_duplication(self) -> List[Dict[str, Any]]:
        """Detect duplicated code blocks"""
        lines = [line.strip() for line in self.code.split('\n') if line.strip()]
        duplicates = []
        
        # Check for similar code blocks (simple approach)
        block_size = 5  # Check blocks of 5 lines
        
        for i in range(len(lines) - block_size):
            block1 = '\n'.join(lines[i:i+block_size])
            
            for j in range(i + block_size, len(lines) - block_size):
                block2 = '\n'.join(lines[j:j+block_size])
                
                similarity = difflib.SequenceMatcher(None, block1, block2).ratio()
                
                if similarity > 0.8:  # 80% similarity threshold
                    duplicates.append({
                        "block1_start": i + 1,
                        "block1_end": i + block_size + 1,
                        "block2_start": j + 1,
                        "block2_end": j + block_size + 1,
                        "similarity": round(similarity * 100, 2),
                        "suggestion": "Consider extracting this code into a reusable function"
                    })
        
        return duplicates
    
    def calculate_code_smells(self) -> List[Dict[str, Any]]:
        """Detect common code smells"""
        smells = []
        
        try:
            tree = ast.parse(self.code)
            
            for node in ast.walk(tree):
                # Long method
                if isinstance(node, ast.FunctionDef):
                    body_length = len(node.body)
                    if body_length > 50:
                        smells.append({
                            "type": "Long Method",
                            "severity": "medium",
                            "location": f"Function '{node.name}' at line {node.lineno}",
                            "description": f"Function has {body_length} statements",
                            "suggestion": "Consider breaking down into smaller functions"
                        })
                    
                    # Too many parameters
                    num_params = len(node.args.args)
                    if num_params > 5:
                        smells.append({
                            "type": "Too Many Parameters",
                            "severity": "low",
                            "location": f"Function '{node.name}' at line {node.lineno}",
                            "description": f"Function has {num_params} parameters",
                            "suggestion": "Consider using a parameter object or reducing parameters"
                        })
                
                # Large class
                if isinstance(node, ast.ClassDef):
                    num_methods = len([n for n in node.body if isinstance(n, ast.FunctionDef)])
                    if num_methods > 20:
                        smells.append({
                            "type": "Large Class",
                            "severity": "medium",
                            "location": f"Class '{node.name}' at line {node.lineno}",
                            "description": f"Class has {num_methods} methods",
                            "suggestion": "Consider splitting into multiple classes"
                        })
                
                # Deeply nested code
                if isinstance(node, (ast.If, ast.For, ast.While)):
                    depth = self._calculate_node_depth(tree, node)
                    if depth > 4:
                        smells.append({
                            "type": "Deep Nesting",
                            "severity": "medium",
                            "location": f"Line {node.lineno}",
                            "description": f"Nesting depth: {depth}",
                            "suggestion": "Extract nested logic into separate functions"
                        })
        
        except SyntaxError:
            pass
        
        return smells
    
    def _calculate_node_depth(self, tree: ast.AST, target_node: ast.AST) -> int:
        """Calculate nesting depth of a specific node"""
        depth = 0
        for parent in ast.walk(tree):
            for child in ast.iter_child_nodes(parent):
                if child == target_node:
                    if isinstance(parent, (ast.If, ast.For, ast.While, ast.With, ast.Try)):
                        depth += 1
        return depth
    
    def calculate_quality_score(self, complexity_data: List[Dict], mi_data: Dict, raw_metrics: Dict, 
                               smells: List[Dict], duplicates: List[Dict]) -> Dict[str, Any]:
        """Calculate overall quality score"""
        score = 100.0
        penalties = []
        
        # Check if this is small/test code
        raw = raw_metrics
        total_lines = raw.get('loc', 0) if not raw.get('error') else 0
        is_small_code = total_lines <= 5
        
        # Complexity penalty
        if complexity_data:
            avg_complexity = sum(c.get('complexity', 0) for c in complexity_data) / len(complexity_data)
            if avg_complexity > 10:
                penalty = min((avg_complexity - 10) * 2, 20)
                score -= penalty
                penalties.append(f"High complexity: -{penalty:.1f}")
        
        # Maintainability penalty (relaxed for small code)
        avg_mi = mi_data.get('average_mi', 100)
        mi_threshold = 10 if is_small_code else 20
        if avg_mi < mi_threshold:
            penalty = (mi_threshold - avg_mi) * (1 if is_small_code else 2)
            score -= penalty
            penalties.append(f"Low maintainability: -{penalty:.1f}")
        
        # Code smells penalty
        smell_penalty = len(smells) * 2
        score -= smell_penalty
        if smell_penalty > 0:
            penalties.append(f"Code smells: -{smell_penalty}")
        
        # Duplication penalty
        dup_penalty = len(duplicates) * 3
        score -= dup_penalty
        if dup_penalty > 0:
            penalties.append(f"Code duplication: -{dup_penalty}")
        
        # Comment ratio penalty (skip for small test code)
        if not raw.get('error') and not is_small_code:
            total_lines = raw.get('loc', 1)
            comment_lines = raw.get('comments', 0)
            comment_ratio = comment_lines / total_lines if total_lines > 0 else 0
            
            if comment_ratio < 0.1:
                penalty = 5
                score -= penalty
                penalties.append(f"Low comment ratio: -{penalty}")
        
        score = max(0, min(100, score))
        
        return {
            "overall_score": round(score, 2),
            "grade": self._get_grade(score),
            "penalties": penalties
        }
    
    def _get_grade(self, score: float) -> str:
        """Convert score to letter grade"""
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
    
    def analyze(self) -> Dict[str, Any]:
        """Complete quality analysis"""
        complexity = self.calculate_cyclomatic_complexity()
        maintainability = self.calculate_maintainability_index()
        halstead = self.calculate_halstead_metrics()
        raw_metrics = self.analyze_raw_metrics()
        duplicates = self.detect_code_duplication()
        smells = self.calculate_code_smells()
        
        quality_score = self.calculate_quality_score(
            complexity, maintainability, raw_metrics, smells, duplicates
        )
        
        return {
            "cyclomatic_complexity": complexity,
            "maintainability_index": maintainability,
            "halstead_metrics": halstead,
            "raw_metrics": raw_metrics,
            "code_duplication": duplicates,
            "code_smells": smells,
            "quality_score": quality_score
        }
