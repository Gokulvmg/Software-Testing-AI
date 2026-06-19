"""
MODULE 1: Code Input & Preprocessing Module
Enhanced with AST parsing, lexical analysis, and feature extraction
"""
import ast
import re
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, asdict
import tokenize
from io import StringIO

@dataclass
class ASTNode:
    node_type: str
    name: Optional[str]
    line_number: int
    col_offset: int
    children_count: int
    attributes: Dict[str, Any]

@dataclass
class Token:
    type: str
    string: str
    start: tuple
    end: tuple
    line: str

class CodePreprocessor:
    """Advanced code preprocessing with AST and lexical analysis"""
    
    def __init__(self, code: str):
        self.code = code
        self.ast_tree = None
        self.tokens = []
        self.features = {}
        
    def parse_ast(self) -> Optional[ast.AST]:
        """Parse code into Abstract Syntax Tree"""
        try:
            self.ast_tree = ast.parse(self.code)
            return self.ast_tree
        except SyntaxError as e:
            return None
    
    def extract_ast_nodes(self) -> List[ASTNode]:
        """Extract all AST nodes with details"""
        if not self.ast_tree:
            self.parse_ast()
        
        if not self.ast_tree:
            return []
        
        nodes = []
        for node in ast.walk(self.ast_tree):
            ast_node = ASTNode(
                node_type=node.__class__.__name__,
                name=getattr(node, 'name', None),
                line_number=getattr(node, 'lineno', 0),
                col_offset=getattr(node, 'col_offset', 0),
                children_count=len(list(ast.iter_child_nodes(node))),
                attributes=self._extract_node_attributes(node)
            )
            nodes.append(ast_node)
        
        return nodes
    
    def _extract_node_attributes(self, node: ast.AST) -> Dict[str, Any]:
        """Extract relevant attributes from AST node"""
        attrs = {}
        for field, value in ast.iter_fields(node):
            if isinstance(value, (str, int, float, bool)):
                attrs[field] = value
            elif isinstance(value, list):
                attrs[field] = len(value)
        return attrs
    
    def tokenize_code(self) -> List[Token]:
        """Perform lexical analysis and tokenization"""
        try:
            tokens = []
            readline = StringIO(self.code).readline
            for tok in tokenize.generate_tokens(readline):
                if tok.type != tokenize.ENCODING:
                    tokens.append(Token(
                        type=tokenize.tok_name[tok.type],
                        string=tok.string,
                        start=tok.start,
                        end=tok.end,
                        line=tok.line
                    ))
            self.tokens = tokens
            return tokens
        except tokenize.TokenError:
            return []
    
    def extract_features(self) -> Dict[str, Any]:
        """Extract comprehensive code features for ML analysis"""
        if not self.ast_tree:
            self.parse_ast()
        
        features = {
            'lines_of_code': len(self.code.split('\n')),
            'num_functions': 0,
            'num_classes': 0,
            'num_imports': 0,
            'num_loops': 0,
            'num_conditions': 0,
            'num_try_except': 0,
            'max_nesting_depth': 0,
            'num_comments': 0,
            'num_docstrings': 0,
            'num_variables': 0,
            'num_operators': 0,
            'avg_line_length': 0,
            'num_returns': 0,
            'num_breaks': 0,
            'num_continues': 0,
        }
        
        if self.ast_tree:
            features['num_functions'] = len([n for n in ast.walk(self.ast_tree) if isinstance(n, ast.FunctionDef)])
            features['num_classes'] = len([n for n in ast.walk(self.ast_tree) if isinstance(n, ast.ClassDef)])
            features['num_imports'] = len([n for n in ast.walk(self.ast_tree) if isinstance(n, (ast.Import, ast.ImportFrom))])
            features['num_loops'] = len([n for n in ast.walk(self.ast_tree) if isinstance(n, (ast.For, ast.While))])
            features['num_conditions'] = len([n for n in ast.walk(self.ast_tree) if isinstance(n, ast.If)])
            features['num_try_except'] = len([n for n in ast.walk(self.ast_tree) if isinstance(n, ast.Try)])
            features['max_nesting_depth'] = self._calculate_max_nesting_depth(self.ast_tree)
            features['num_returns'] = len([n for n in ast.walk(self.ast_tree) if isinstance(n, ast.Return)])
            features['num_breaks'] = len([n for n in ast.walk(self.ast_tree) if isinstance(n, ast.Break)])
            features['num_continues'] = len([n for n in ast.walk(self.ast_tree) if isinstance(n, ast.Continue)])
        
        # Count comments and docstrings
        features['num_comments'] = len(re.findall(r'#.*', self.code))
        features['num_docstrings'] = len(re.findall(r'""".*?"""|\'\'\'.*?\'\'\'', self.code, re.DOTALL))
        
        # Calculate average line length
        lines = [line for line in self.code.split('\n') if line.strip()]
        features['avg_line_length'] = sum(len(line) for line in lines) / len(lines) if lines else 0
        
        self.features = features
        return features
    
    def _calculate_max_nesting_depth(self, node: ast.AST, current_depth: int = 0) -> int:
        """Calculate maximum nesting depth in the AST"""
        max_depth = current_depth
        
        for child in ast.iter_child_nodes(node):
            if isinstance(child, (ast.For, ast.While, ast.If, ast.With, ast.Try, ast.FunctionDef, ast.ClassDef)):
                child_depth = self._calculate_max_nesting_depth(child, current_depth + 1)
                max_depth = max(max_depth, child_depth)
        
        return max_depth
    
    def extract_control_flow_info(self) -> Dict[str, Any]:
        """Extract control flow information for test generation"""
        if not self.ast_tree:
            self.parse_ast()
        
        control_flow = {
            'functions': [],
            'branches': [],
            'loops': [],
            'decision_points': []
        }
        
        if not self.ast_tree:
            return control_flow
        
        for node in ast.walk(self.ast_tree):
            if isinstance(node, ast.FunctionDef):
                control_flow['functions'].append({
                    'name': node.name,
                    'line': node.lineno,
                    'args': [arg.arg for arg in node.args.args],
                    'num_statements': len(node.body)
                })
            
            elif isinstance(node, ast.If):
                control_flow['branches'].append({
                    'line': node.lineno,
                    'has_else': len(node.orelse) > 0,
                    'num_conditions': self._count_conditions(node.test)
                })
                control_flow['decision_points'].append(node.lineno)
            
            elif isinstance(node, (ast.For, ast.While)):
                control_flow['loops'].append({
                    'type': 'for' if isinstance(node, ast.For) else 'while',
                    'line': node.lineno
                })
                control_flow['decision_points'].append(node.lineno)
        
        return control_flow
    
    def _count_conditions(self, node: ast.AST) -> int:
        """Count the number of conditions in a boolean expression"""
        if isinstance(node, ast.BoolOp):
            return sum(self._count_conditions(v) for v in node.values)
        elif isinstance(node, ast.Compare):
            return len(node.ops)
        return 1
    
    def get_function_signatures(self) -> List[Dict[str, Any]]:
        """Extract function signatures for test case generation"""
        if not self.ast_tree:
            self.parse_ast()
        
        functions = []
        if not self.ast_tree:
            return functions
        
        for node in ast.walk(self.ast_tree):
            if isinstance(node, ast.FunctionDef):
                functions.append({
                    'name': node.name,
                    'line': node.lineno,
                    'args': [arg.arg for arg in node.args.args],
                    'defaults': len(node.args.defaults),
                    'returns': ast.unparse(node.returns) if node.returns else None,
                    'has_docstring': ast.get_docstring(node) is not None
                })
        
        return functions
    
    def preprocess(self) -> Dict[str, Any]:
        """Complete preprocessing pipeline"""
        return {
            'ast_nodes': [asdict(node) for node in self.extract_ast_nodes()],
            'tokens': [asdict(tok) for tok in self.tokenize_code()],
            'features': self.extract_features(),
            'control_flow': self.extract_control_flow_info(),
            'functions': self.get_function_signatures()
        }
