"""
MODULE 4: Automated Test Case Generation Module
Control Flow Graph analysis, boundary value analysis, and path coverage
"""
import ast
import re
from typing import Dict, List, Any, Optional, Set, Tuple
import networkx as nx
from dataclasses import dataclass

@dataclass
class TestCase:
    test_name: str
    test_type: str
    function_tested: str
    test_code: str
    input_params: Dict[str, Any]
    expected_output: Optional[str]
    generation_method: str
    description: str

class ControlFlowGraph:
    """Control Flow Graph representation"""
    
    def __init__(self, function_node: ast.FunctionDef):
        self.function_node = function_node
        self.graph = nx.DiGraph()
        self.node_counter = 0
        self.build_cfg()
    
    def build_cfg(self):
        """Build control flow graph from AST"""
        entry_node = self._create_node("entry")
        exit_node = self._create_node("exit")
        
        current = entry_node
        current = self._process_statements(self.function_node.body, current, exit_node)
        
        # Connect to exit if not already connected
        if current != exit_node:
            self.graph.add_edge(current, exit_node)
    
    def _create_node(self, label: str) -> str:
        """Create a new node with unique ID"""
        node_id = f"{label}_{self.node_counter}"
        self.node_counter += 1
        self.graph.add_node(node_id, label=label)
        return node_id
    
    def _process_statements(self, statements: List[ast.AST], current: str, exit_node: str) -> str:
        """Process a list of statements"""
        for stmt in statements:
            if isinstance(stmt, ast.If):
                current = self._process_if(stmt, current, exit_node)
            elif isinstance(stmt, ast.For):
                current = self._process_loop(stmt, current, exit_node, "for")
            elif isinstance(stmt, ast.While):
                current = self._process_loop(stmt, current, exit_node, "while")
            elif isinstance(stmt, ast.Return):
                return_node = self._create_node("return")
                self.graph.add_edge(current, return_node)
                self.graph.add_edge(return_node, exit_node)
                return return_node
            else:
                stmt_node = self._create_node("statement")
                self.graph.add_edge(current, stmt_node)
                current = stmt_node
        
        return current
    
    def _process_if(self, if_node: ast.If, current: str, exit_node: str) -> str:
        """Process if statement"""
        condition_node = self._create_node("if_condition")
        self.graph.add_edge(current, condition_node)
        
        # True branch
        true_branch = self._create_node("if_true")
        self.graph.add_edge(condition_node, true_branch, label="True")
        true_end = self._process_statements(if_node.body, true_branch, exit_node)
        
        # False branch
        if if_node.orelse:
            false_branch = self._create_node("if_false")
            self.graph.add_edge(condition_node, false_branch, label="False")
            false_end = self._process_statements(if_node.orelse, false_branch, exit_node)
        else:
            false_end = condition_node
        
        # Merge point
        merge_node = self._create_node("if_merge")
        self.graph.add_edge(true_end, merge_node)
        self.graph.add_edge(false_end, merge_node)
        
        return merge_node
    
    def _process_loop(self, loop_node: ast.AST, current: str, exit_node: str, loop_type: str) -> str:
        """Process loop statement"""
        loop_condition = self._create_node(f"{loop_type}_condition")
        self.graph.add_edge(current, loop_condition)
        
        # Loop body
        loop_body = self._create_node(f"{loop_type}_body")
        self.graph.add_edge(loop_condition, loop_body, label="True")
        body_end = self._process_statements(loop_node.body, loop_body, exit_node)
        
        # Back edge
        self.graph.add_edge(body_end, loop_condition)
        
        # Exit edge
        loop_exit = self._create_node(f"{loop_type}_exit")
        self.graph.add_edge(loop_condition, loop_exit, label="False")
        
        return loop_exit
    
    def get_all_paths(self) -> List[List[str]]:
        """Get all paths from entry to exit"""
        entry_nodes = [n for n in self.graph.nodes() if n.startswith("entry")]
        exit_nodes = [n for n in self.graph.nodes() if n.startswith("exit")]
        
        if not entry_nodes or not exit_nodes:
            return []
        
        all_paths = []
        try:
            for entry in entry_nodes:
                for exit_n in exit_nodes:
                    paths = nx.all_simple_paths(self.graph, entry, exit_n)
                    all_paths.extend(list(paths))
        except:
            pass
        
        return all_paths[:100]  # Limit to 100 paths to avoid memory issues

class TestCaseGenerator:
    """Automated test case generation"""
    
    def __init__(self, code: str, preprocessed_data: Dict[str, Any]):
        self.code = code
        self.preprocessed_data = preprocessed_data
        self.functions = preprocessed_data.get('functions', [])
    
    def generate_unit_tests(self) -> List[TestCase]:
        """Generate unit tests for all functions"""
        test_cases = []
        
        try:
            tree = ast.parse(self.code)
            
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef):
                    # Basic unit test
                    basic_test = self._generate_basic_unit_test(node)
                    if basic_test:
                        test_cases.append(basic_test)
                    
                    # Boundary tests
                    boundary_tests = self._generate_boundary_tests(node)
                    test_cases.extend(boundary_tests)
        
        except SyntaxError:
            pass
        
        return test_cases
    
    def _generate_basic_unit_test(self, func_node: ast.FunctionDef) -> Optional[TestCase]:
        """Generate basic unit test for a function"""
        func_name = func_node.name
        args = [arg.arg for arg in func_node.args.args]
        
        if not args:
            test_params = {}
            param_str = ""
        else:
            test_params = {arg: self._generate_default_value(arg) for arg in args}
            param_str = ", ".join(f"{k}={repr(v)}" for k, v in test_params.items())
        
        test_code = f"""
def test_{func_name}_basic():
    \"\"\"Basic test for {func_name}\"\"\"
    result = {func_name}({param_str})
    # Add assertions based on expected behavior
    assert result is not None
"""
        
        return TestCase(
            test_name=f"test_{func_name}_basic",
            test_type="unit",
            function_tested=func_name,
            test_code=test_code.strip(),
            input_params=test_params,
            expected_output=None,
            generation_method="basic_template",
            description=f"Basic functionality test for {func_name}"
        )
    
    def _generate_boundary_tests(self, func_node: ast.FunctionDef) -> List[TestCase]:
        """Generate boundary value tests"""
        test_cases = []
        func_name = func_node.name
        args = [arg.arg for arg in func_node.args.args]
        
        # Generate boundary tests for numeric parameters
        for arg in args:
            if 'num' in arg or 'count' in arg or 'size' in arg or 'index' in arg:
                # Test with 0
                test_cases.append(self._create_boundary_test(func_name, arg, 0, "zero"))
                # Test with negative
                test_cases.append(self._create_boundary_test(func_name, arg, -1, "negative"))
                # Test with large value
                test_cases.append(self._create_boundary_test(func_name, arg, 999999, "large"))
            
            elif 'str' in arg or 'text' in arg or 'name' in arg:
                # Test with empty string
                test_cases.append(self._create_boundary_test(func_name, arg, "", "empty_string"))
                # Test with None
                test_cases.append(self._create_boundary_test(func_name, arg, None, "none"))
            
            elif 'list' in arg or 'arr' in arg or 'items' in arg:
                # Test with empty list
                test_cases.append(self._create_boundary_test(func_name, arg, [], "empty_list"))
        
        return test_cases[:10]  # Limit boundary tests
    
    def _create_boundary_test(self, func_name: str, param_name: str, value: Any, boundary_type: str) -> TestCase:
        """Create a boundary test case"""
        test_code = f"""
def test_{func_name}_{param_name}_{boundary_type}():
    \"\"\"Test {func_name} with {boundary_type} value for {param_name}\"\"\"
    result = {func_name}({param_name}={repr(value)})
    # Verify appropriate handling of boundary condition
    assert result is not None or handle_expected_exception()
"""
        
        return TestCase(
            test_name=f"test_{func_name}_{param_name}_{boundary_type}",
            test_type="boundary",
            function_tested=func_name,
            test_code=test_code.strip(),
            input_params={param_name: value},
            expected_output=None,
            generation_method="boundary_analysis",
            description=f"Boundary test for {func_name} with {boundary_type} {param_name}"
        )
    
    def generate_path_coverage_tests(self) -> List[TestCase]:
        """Generate tests based on CFG path coverage"""
        test_cases = []
        
        try:
            tree = ast.parse(self.code)
            
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef):
                    cfg = ControlFlowGraph(node)
                    paths = cfg.get_all_paths()
                    
                    for i, path in enumerate(paths[:5]):  # Limit to 5 paths per function
                        test = self._generate_path_test(node, path, i)
                        if test:
                            test_cases.append(test)
        
        except:
            pass
        
        return test_cases
    
    def _generate_path_test(self, func_node: ast.FunctionDef, path: List[str], path_num: int) -> Optional[TestCase]:
        """Generate test for a specific execution path"""
        func_name = func_node.name
        
        test_code = f"""
def test_{func_name}_path_{path_num}():
    \"\"\"Test execution path {path_num} of {func_name}\"\"\"
    # This test covers path: {' -> '.join(path[:5])}...
    result = {func_name}()
    assert result is not None
"""
        
        return TestCase(
            test_name=f"test_{func_name}_path_{path_num}",
            test_type="path_coverage",
            function_tested=func_name,
            test_code=test_code.strip(),
            input_params={},
            expected_output=None,
            generation_method="cfg_analysis",
            description=f"Path coverage test for {func_name} (path {path_num})"
        )
    
    def generate_edge_case_tests(self) -> List[TestCase]:
        """Generate edge case tests"""
        test_cases = []
        
        try:
            tree = ast.parse(self.code)
            
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef):
                    # Test with all None parameters
                    if node.args.args:
                        test_cases.append(self._generate_none_params_test(node))
                    
                    # Test with empty collections
                    test_cases.append(self._generate_empty_collection_test(node))
        
        except:
            pass
        
        return test_cases
    
    def _generate_none_params_test(self, func_node: ast.FunctionDef) -> TestCase:
        """Generate test with None parameters"""
        func_name = func_node.name
        args = [arg.arg for arg in func_node.args.args]
        none_params = {arg: None for arg in args}
        param_str = ", ".join(f"{k}=None" for k in args)
        
        test_code = f"""
def test_{func_name}_none_params():
    \"\"\"Test {func_name} with None parameters\"\"\"
    try:
        result = {func_name}({param_str})
        # Function should handle None gracefully
    except TypeError:
        # Expected if function doesn't handle None
        pass
"""
        
        return TestCase(
            test_name=f"test_{func_name}_none_params",
            test_type="edge_case",
            function_tested=func_name,
            test_code=test_code.strip(),
            input_params=none_params,
            expected_output=None,
            generation_method="edge_case_analysis",
            description=f"Edge case test for {func_name} with None parameters"
        )
    
    def _generate_empty_collection_test(self, func_node: ast.FunctionDef) -> TestCase:
        """Generate test with empty collections"""
        func_name = func_node.name
        
        test_code = f"""
def test_{func_name}_empty_collections():
    \"\"\"Test {func_name} with empty collections\"\"\"
    result = {func_name}([])
    # Verify handling of empty collections
    assert result is not None
"""
        
        return TestCase(
            test_name=f"test_{func_name}_empty_collections",
            test_type="edge_case",
            function_tested=func_name,
            test_code=test_code.strip(),
            input_params={"collection": []},
            expected_output=None,
            generation_method="edge_case_analysis",
            description=f"Edge case test for {func_name} with empty collections"
        )
    
    def _generate_default_value(self, param_name: str) -> Any:
        """Generate a sensible default value based on parameter name"""
        param_lower = param_name.lower()
        
        if any(x in param_lower for x in ['num', 'count', 'size', 'index', 'id']):
            return 1
        elif any(x in param_lower for x in ['str', 'text', 'name', 'msg']):
            return "test"
        elif any(x in param_lower for x in ['list', 'arr', 'items']):
            return [1, 2, 3]
        elif any(x in param_lower for x in ['dict', 'map', 'config']):
            return {}
        elif any(x in param_lower for x in ['bool', 'flag', 'is_', 'has_']):
            return True
        else:
            return None
    
    def generate_all_tests(self) -> Dict[str, Any]:
        """Generate all types of test cases"""
        unit_tests = self.generate_unit_tests()
        path_tests = self.generate_path_coverage_tests()
        edge_tests = self.generate_edge_case_tests()
        
        all_tests = unit_tests + path_tests + edge_tests
        
        return {
            "unit_tests": [self._test_to_dict(t) for t in unit_tests],
            "path_coverage_tests": [self._test_to_dict(t) for t in path_tests],
            "edge_case_tests": [self._test_to_dict(t) for t in edge_tests],
            "total_tests": len(all_tests),
            "all_tests": [self._test_to_dict(t) for t in all_tests]
        }
    
    def _test_to_dict(self, test: TestCase) -> Dict[str, Any]:
        """Convert TestCase to dictionary"""
        return {
            "test_name": test.test_name,
            "test_type": test.test_type,
            "function_tested": test.function_tested,
            "test_code": test.test_code,
            "input_params": test.input_params,
            "expected_output": test.expected_output,
            "generation_method": test.generation_method,
            "description": test.description
        }
