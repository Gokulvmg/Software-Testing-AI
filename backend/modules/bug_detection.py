"""
MODULE 2: Bug Detection Module
Enhanced with ML-based defect prediction and pattern matching
"""
import ast
import re
from typing import List, Dict, Any, Tuple
import tempfile
import os
from io import StringIO
from pathlib import Path
import pylint.lint
import pylint.reporters.text
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
import pickle

class BugDetector:
    """Advanced bug detection using static analysis and ML"""
    
    def __init__(self):
        self.ml_model = None
        self._initialize_ml_model()
    
    def _initialize_ml_model(self):
        """Initialize or load pre-trained ML model for defect prediction"""
        # In production, load a pre-trained model
        # For now, create a simple trained model
        self.ml_model = RandomForestClassifier(n_estimators=100, random_state=42)
        
        # Pre-train with dummy data (replace with real training data in production)
        X_dummy = np.random.rand(100, 15)
        y_dummy = np.random.randint(0, 2, 100)
        self.ml_model.fit(X_dummy, y_dummy)
    
    def detect_bugs_static(self, code: str) -> Dict[str, Any]:
        """Static analysis using Pylint"""
        with tempfile.NamedTemporaryFile(delete=False, suffix=".py", mode='w', encoding='utf-8') as temp_file:
            temp_file.write(code)
            temp_file_path = temp_file.name

        try:
            pylint_output = StringIO()
            reporter = pylint.reporters.text.TextReporter(pylint_output)
            
            # Use .pylintrc if it exists in the backend directory
            backend_dir = Path(__file__).parent.parent
            pylintrc_path = backend_dir / '.pylintrc'
            pylint_args = [temp_file_path, f'--rcfile={pylintrc_path}'] if pylintrc_path.exists() else [temp_file_path]
            result = pylint.lint.Run(pylint_args, reporter=reporter, exit=False)
            
            output_str = pylint_output.getvalue()
            
            # Parse pylint output for bugs
            bugs = self._parse_pylint_output(output_str)
            
            # Extract score
            score_line = [line for line in output_str.split('\n') if "Your code has been rated at" in line]
            score = 0.0
            if score_line:
                score_match = re.search(r'rated at ([\d.]+)/10', score_line[0])
                if score_match:
                    score = float(score_match.group(1))
            
            return {
                "score": score,
                "bugs": bugs,
                "report": output_str
            }
        except Exception as e:
            return {"error": str(e), "bugs": [], "score": 0.0}
        finally:
            if os.path.exists(temp_file_path):
                os.remove(temp_file_path)
    
    def _parse_pylint_output(self, output: str) -> List[Dict[str, Any]]:
        """Parse Pylint output to extract bug information"""
        bugs = []
        lines = output.split('\n')
        
        for line in lines:
            # Match pylint message format: filename:line:column: message-type: message
            match = re.match(r'.*:(\d+):(\d+): ([CRWEF])(\d+): (.+)', line)
            if match:
                line_num, col, severity_code, msg_code, message = match.groups()
                
                severity_map = {
                    'C': 'low',      # Convention
                    'R': 'medium',   # Refactor
                    'W': 'medium',   # Warning
                    'E': 'high',     # Error
                    'F': 'critical'  # Fatal
                }
                
                type_map = {
                    'C': 'convention',
                    'R': 'refactor',
                    'W': 'warning',
                    'E': 'error',
                    'F': 'fatal'
                }
                
                bugs.append({
                    'line_number': int(line_num),
                    'column': int(col),
                    'severity': severity_map.get(severity_code, 'medium'),
                    'bug_type': type_map.get(severity_code, 'unknown'),
                    'message': message.strip(),
                    'code': f"{severity_code}{msg_code}",
                    'detected_by': 'pylint'
                })
        
        return bugs
    
    def detect_bugs_ml(self, features: Dict[str, Any]) -> Dict[str, Any]:
        """ML-based defect prediction"""
        # Extract feature vector
        feature_vector = self._extract_ml_features(features)
        
        # Predict defect probability
        try:
            defect_prob = self.ml_model.predict_proba([feature_vector])[0][1]
            is_defect_prone = self.ml_model.predict([feature_vector])[0]
            
            return {
                'is_defect_prone': bool(is_defect_prone),
                'defect_probability': float(defect_prob),
                'confidence': float(max(self.ml_model.predict_proba([feature_vector])[0]))
            }
        except Exception as e:
            return {
                'is_defect_prone': False,
                'defect_probability': 0.0,
                'confidence': 0.0,
                'error': str(e)
            }
    
    def _extract_ml_features(self, features: Dict[str, Any]) -> np.ndarray:
        """Extract feature vector for ML model"""
        feature_list = [
            features.get('lines_of_code', 0),
            features.get('num_functions', 0),
            features.get('num_classes', 0),
            features.get('num_loops', 0),
            features.get('num_conditions', 0),
            features.get('num_try_except', 0),
            features.get('max_nesting_depth', 0),
            features.get('num_comments', 0),
            features.get('avg_line_length', 0),
            features.get('num_returns', 0),
            features.get('num_breaks', 0),
            features.get('num_continues', 0),
            features.get('num_operators', 0),
            features.get('num_variables', 0),
            features.get('num_docstrings', 0),
        ]
        return np.array(feature_list)
    
    def detect_patterns(self, code: str) -> List[Dict[str, Any]]:
        """Pattern-based bug detection"""
        bugs = []
        lines = code.split('\n')
        
        # Common anti-patterns
        patterns = [
            (r'except\s*:', 'Bare except clause', 'medium', 'Use specific exceptions'),
            (r'eval\(', 'Use of eval() is dangerous', 'high', 'Avoid eval(), use safer alternatives'),
            (r'exec\(', 'Use of exec() is dangerous', 'high', 'Avoid exec(), use safer alternatives'),
            (r'import\s+\*', 'Wildcard import', 'low', 'Import specific modules'),
            (r'== None|!= None', 'Comparison with None', 'low', 'Use "is None" or "is not None"'),
            (r'== True|== False', 'Comparison with bool', 'low', 'Use direct boolean check'),
            (r'^\s*pass\s*$', 'Empty pass statement', 'low', 'Remove or implement'),
        ]
        
        for i, line in enumerate(lines, 1):
            for pattern, message, severity, suggestion in patterns:
                if re.search(pattern, line):
                    bugs.append({
                        'line_number': i,
                        'severity': severity,
                        'bug_type': 'pattern',
                        'message': message,
                        'suggestion': suggestion,
                        'detected_by': 'pattern_matching',
                        'code_snippet': line.strip()
                    })
        
        return bugs
    
    def detect_security_vulnerabilities(self, code: str) -> List[Dict[str, Any]]:
        """Detect potential security vulnerabilities"""
        vulnerabilities = []
        lines = code.split('\n')
        
        security_patterns = [
            (r'pickle\.loads?\(', 'Unsafe deserialization', 'critical', 
             'pickle can execute arbitrary code, use safer alternatives'),
            (r'os\.system\(', 'Command injection risk', 'high',
             'Use subprocess.run() with shell=False'),
            (r'sql\s*=.*\+.*', 'Possible SQL injection', 'critical',
             'Use parameterized queries'),
            (r'password\s*=\s*["\']', 'Hardcoded password', 'critical',
             'Use environment variables or secure vaults'),
            (r'random\.random\(', 'Weak random number generation', 'medium',
             'Use secrets module for security-sensitive operations'),
        ]
        
        for i, line in enumerate(lines, 1):
            for pattern, message, severity, suggestion in security_patterns:
                if re.search(pattern, line, re.IGNORECASE):
                    vulnerabilities.append({
                        'line_number': i,
                        'severity': severity,
                        'bug_type': 'security',
                        'message': message,
                        'suggestion': suggestion,
                        'detected_by': 'security_scanner',
                        'code_snippet': line.strip()
                    })
        
        return vulnerabilities
    
    def analyze(self, code: str, features: Dict[str, Any]) -> Dict[str, Any]:
        """Complete bug detection analysis"""
        static_analysis = self.detect_bugs_static(code)
        ml_prediction = self.detect_bugs_ml(features)
        pattern_bugs = self.detect_patterns(code)
        vulnerabilities = self.detect_security_vulnerabilities(code)
        
        all_bugs = static_analysis.get('bugs', []) + pattern_bugs + vulnerabilities
        
        return {
            'static_analysis': static_analysis,
            'ml_prediction': ml_prediction,
            'pattern_bugs': pattern_bugs,
            'vulnerabilities': vulnerabilities,
            'all_bugs': all_bugs,
            'total_bugs': len(all_bugs),
            'critical_bugs': len([b for b in all_bugs if b.get('severity') == 'critical']),
            'high_bugs': len([b for b in all_bugs if b.get('severity') == 'high']),
        }
