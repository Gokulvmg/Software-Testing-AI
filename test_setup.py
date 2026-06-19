import sys
import os

try:
    import streamlit
    print("Streamlit imported successfully.")
    import pylint
    print("Pylint imported successfully.")
    import radon
    print("Radon imported successfully.")
    import openai
    print("OpenAI imported successfully.")
    
    from src.utils import read_file
    from src.analyzer import analyze_code
    from src.ai_agent import AIAgent
    
    print("Local modules imported successfully.")
    
    code = "def test():\n    pass\n"
    result = analyze_code(code)
    print(f"Analysis result keys: {result.keys()}")
    
    agent = AIAgent()
    tests = agent.generate_test_cases(code)
    print("Mock test generation successful.")
    
    print("\nALL CHECKS PASSED!")

except Exception as e:
    print(f"\nSETUP FAILED: {e}")
    sys.exit(1)
