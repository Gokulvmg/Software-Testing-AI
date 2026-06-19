"""
Language Detection and Multi-Language Support
Detects programming language and provides language-specific analysis
"""
import re
from typing import Dict, Optional, List

class LanguageDetector:
    """Detect programming language from code content and file extension"""
    
    LANGUAGE_PATTERNS = {
        'python': [
            r'\bdef\s+\w+\s*\(',
            r'\bclass\s+\w+\s*:',
            r'\bimport\s+\w+',
            r'\bfrom\s+\w+\s+import',
            r'#\s*.*$',  # Python comments
        ],
        'java': [
            r'\bpublic\s+class\s+\w+',
            r'\bprivate\s+\w+\s+\w+\s*\(',
            r'\bpublic\s+static\s+void\s+main',
            r'\bimport\s+\w+\.\w+',
            r'//\s*.*$',  # Java comments
        ],
        'c': [
            r'#include\s*<\w+\.h>',
            r'\bint\s+main\s*\(',
            r'\bprintf\s*\(',
            r'\bstruct\s+\w+',
            r'//\s*.*$|/\*[\s\S]*?\*/',  # C comments
        ],
        'cpp': [
            r'#include\s*<\w+>',
            r'\bstd::\w+',
            r'\bclass\s+\w+\s*\{',
            r'\bnamespace\s+\w+',
            r'\bcout\s*<<',
            r'\bcin\s*>>',
        ],
        'javascript': [
            r'\bfunction\s+\w+\s*\(',
            r'\bconst\s+\w+\s*=',
            r'\blet\s+\w+\s*=',
            r'\bvar\s+\w+\s*=',
            r'=>\s*\{',
            r'console\.log\(',
        ],
        'typescript': [
            r'\binterface\s+\w+',
            r'\btype\s+\w+\s*=',
            r':\s*(string|number|boolean)',
            r'\bfunction\s+\w+\s*\([^)]*:\s*\w+\)',
        ],
        'go': [
            r'\bpackage\s+\w+',
            r'\bfunc\s+\w+\s*\(',
            r'\bimport\s+\(',
            r':=\s*',
            r'\bfmt\.Print',
        ],
        'rust': [
            r'\bfn\s+\w+\s*\(',
            r'\blet\s+mut\s+\w+',
            r'\bimpl\s+\w+',
            r'\buse\s+\w+::',
            r'println!\(',
        ],
        'php': [
            r'<\?php',
            r'\$\w+\s*=',
            r'\bfunction\s+\w+\s*\(',
            r'\becho\s+',
            r'->|\$this->',
        ],
        'ruby': [
            r'\bdef\s+\w+',
            r'\bclass\s+\w+\s*<',
            r'\bend\b',
            r'\bputs\s+',
            r'@\w+\s*=',
        ],
    }
    
    EXTENSION_MAP = {
        '.py': 'python',
        '.java': 'java',
        '.c': 'c',
        '.h': 'c',
        '.cpp': 'cpp',
        '.cc': 'cpp',
        '.cxx': 'cpp',
        '.hpp': 'cpp',
        '.js': 'javascript',
        '.jsx': 'javascript',
        '.ts': 'typescript',
        '.tsx': 'typescript',
        '.go': 'go',
        '.rs': 'rust',
        '.php': 'php',
        '.rb': 'ruby',
    }
    
    @staticmethod
    def detect_language(code: str, filename: Optional[str] = None) -> str:
        """
        Detect programming language from code content and filename
        
        Args:
            code: Source code content
            filename: Optional filename for extension-based detection
        
        Returns:
            Detected language (default: 'python')
        """
        # Try extension-based detection first
        if filename:
            for ext, lang in LanguageDetector.EXTENSION_MAP.items():
                if filename.endswith(ext):
                    return lang
        
        # Pattern-based detection
        scores = {lang: 0 for lang in LanguageDetector.LANGUAGE_PATTERNS.keys()}
        
        for lang, patterns in LanguageDetector.LANGUAGE_PATTERNS.items():
            for pattern in patterns:
                matches = re.findall(pattern, code, re.MULTILINE)
                scores[lang] += len(matches)
        
        # Return language with highest score
        detected_lang = max(scores, key=scores.get)
        return detected_lang if scores[detected_lang] > 0 else 'python'


class MultiLanguageAnalyzer:
    """Language-specific code analysis configurations"""
    
    LANGUAGE_CONFIGS = {
        'python': {
            'comment_patterns': [r'#.*$', r'\"\"\"[\s\S]*?\"\"\"', r"'''[\s\S]*?'''"],
            'function_pattern': r'\bdef\s+(\w+)\s*\(',
            'class_pattern': r'\bclass\s+(\w+)',
            'import_pattern': r'\b(?:import|from)\s+[\w.]+',
            'tools': ['pylint', 'radon', 'bandit'],
        },
        'java': {
            'comment_patterns': [r'//.*$', r'/\*[\s\S]*?\*/'],
            'function_pattern': r'(?:public|private|protected)\s+\w+\s+(\w+)\s*\(',
            'class_pattern': r'(?:public|private)?\s*class\s+(\w+)',
            'import_pattern': r'\bimport\s+[\w.]+',
            'tools': ['checkstyle', 'pmd', 'spotbugs'],
        },
        'c': {
            'comment_patterns': [r'//.*$', r'/\*[\s\S]*?\*/'],
            'function_pattern': r'\w+\s+(\w+)\s*\([^)]*\)\s*\{',
            'class_pattern': r'struct\s+(\w+)',
            'import_pattern': r'#include\s*[<"][\w.]+[>"]',
            'tools': ['cppcheck', 'clang-tidy'],
        },
        'cpp': {
            'comment_patterns': [r'//.*$', r'/\*[\s\S]*?\*/'],
            'function_pattern': r'\w+\s+(\w+)\s*\([^)]*\)\s*\{',
            'class_pattern': r'class\s+(\w+)',
            'import_pattern': r'#include\s*[<"][\w.]+[>"]',
            'tools': ['cppcheck', 'clang-tidy'],
        },
        'javascript': {
            'comment_patterns': [r'//.*$', r'/\*[\s\S]*?\*/'],
            'function_pattern': r'(?:function\s+(\w+)|const\s+(\w+)\s*=.*?=>)',
            'class_pattern': r'class\s+(\w+)',
            'import_pattern': r'\b(?:import|require)\s*\(',
            'tools': ['eslint', 'jshint'],
        },
        'typescript': {
            'comment_patterns': [r'//.*$', r'/\*[\s\S]*?\*/'],
            'function_pattern': r'(?:function\s+(\w+)|const\s+(\w+)\s*=.*?=>)',
            'class_pattern': r'(?:class|interface)\s+(\w+)',
            'import_pattern': r'\bimport\s+.*\bfrom',
            'tools': ['tslint', 'typescript-eslint'],
        },
    }
    
    @staticmethod
    def get_language_config(language: str) -> Dict:
        """Get configuration for a specific language"""
        return MultiLanguageAnalyzer.LANGUAGE_CONFIGS.get(
            language, 
            MultiLanguageAnalyzer.LANGUAGE_CONFIGS['python']  # Default to Python
        )
    
    @staticmethod
    def extract_functions(code: str, language: str) -> List[str]:
        """Extract function names from code"""
        config = MultiLanguageAnalyzer.get_language_config(language)
        pattern = config['function_pattern']
        matches = re.findall(pattern, code, re.MULTILINE)
        # Flatten tuples from alternation groups
        return [m if isinstance(m, str) else next((x for x in m if x), '') for m in matches]
    
    @staticmethod
    def extract_classes(code: str, language: str) -> List[str]:
        """Extract class names from code"""
        config = MultiLanguageAnalyzer.get_language_config(language)
        pattern = config['class_pattern']
        matches = re.findall(pattern, code, re.MULTILINE)
        return matches
    
    @staticmethod
    def remove_comments(code: str, language: str) -> str:
        """Remove comments from code"""
        config = MultiLanguageAnalyzer.get_language_config(language)
        result = code
        for pattern in config['comment_patterns']:
            result = re.sub(pattern, '', result, flags=re.MULTILINE)
        return result
    
    @staticmethod
    def count_lines(code: str, language: str) -> Dict[str, int]:
        """Count different types of lines"""
        lines = code.split('\n')
        total_lines = len(lines)
        
        code_without_comments = MultiLanguageAnalyzer.remove_comments(code, language)
        code_lines = len([line for line in code_without_comments.split('\n') if line.strip()])
        
        blank_lines = len([line for line in lines if not line.strip()])
        comment_lines = total_lines - code_lines - blank_lines
        
        return {
            'total': total_lines,
            'code': code_lines,
            'comments': comment_lines,
            'blank': blank_lines
        }


# Language-specific bug patterns
LANGUAGE_BUG_PATTERNS = {
    'python': [
        {
            'pattern': r'\bexcept\s*:',
            'type': 'bare_except',
            'severity': 'medium',
            'message': 'Bare except clause catches all exceptions including system exits'
        },
        {
            'pattern': r'\beval\s*\(',
            'type': 'eval_usage',
            'severity': 'high',
            'message': 'Use of eval() is dangerous and can execute arbitrary code'
        },
    ],
    'java': [
        {
            'pattern': r'==\s*null|null\s*==',
            'type': 'null_comparison',
            'severity': 'low',
            'message': 'Consider using Objects.isNull() for null checks'
        },
        {
            'pattern': r'System\.out\.print',
            'type': 'system_print',
            'severity': 'low',
            'message': 'Use proper logging framework instead of System.out'
        },
    ],
    'c': [
        {
            'pattern': r'\bstrcpy\s*\(',
            'type': 'unsafe_strcpy',
            'severity': 'high',
            'message': 'strcpy is unsafe, use strncpy or strcpy_s instead'
        },
        {
            'pattern': r'\bgets\s*\(',
            'type': 'unsafe_gets',
            'severity': 'critical',
            'message': 'gets() is extremely dangerous, use fgets() instead'
        },
    ],
    'javascript': [
        {
            'pattern': r'==(?!=)',
            'type': 'loose_equality',
            'severity': 'medium',
            'message': 'Use strict equality (===) instead of loose equality (==)'
        },
        {
            'pattern': r'\beval\s*\(',
            'type': 'eval_usage',
            'severity': 'high',
            'message': 'eval() is dangerous and should be avoided'
        },
    ],
}
