from src.analyzer import analyze_code

code = "def test():\n    pass\n"
result = analyze_code(code)
print(f"Analysis Result: {result}")
