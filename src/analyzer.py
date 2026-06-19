import pylint.lint
from io import StringIO
from radon.complexity import cc_visit
import tempfile
import os

def analyze_code(code):
    """
    Analyzes the given code for quality and bugs using Pylint.
    Returns the score and a report.
    """
    # Create a temporary file to analyze
    with tempfile.NamedTemporaryFile(delete=False, suffix=".py", mode='w', encoding='utf-8') as temp_file:
        temp_file.write(code)
        temp_file_path = temp_file.name

    try:
        # Capture Pylint output
        pylint_output = StringIO()
        reporter = pylint.reporters.text.TextReporter(pylint_output)
        
        # Run Pylint
        pylint.lint.Run([temp_file_path], reporter=reporter, exit=False)
        
        output_str = pylint_output.getvalue()
        
        # Extract score (very basic extraction, can be improved)
        score_line = [line for line in output_str.split('\n') if "Your code has been rated at" in line]
        score = score_line[0] if score_line else "Score not available" # Handle cases where pylint might not return a score
        
        return {
            "score": score,
            "report": output_str
        }
    except Exception as e:
        return {"error": str(e)}
    finally:
        # Clean up temp file
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)

def calculate_complexity(code):
    """
    Calculates Cyclomatic Complexity using Radon.
    """
    try:
        results = cc_visit(code)
        complexity_data = []
        for block in results:
            complexity_data.append({
                "name": block.name,
                "type": block.type,
                "complexity": block.complexity,
                "rank": block.rank # A, B, C, D, E, F
            })
        return complexity_data
    except Exception as e:
        return [{"error": str(e)}]
