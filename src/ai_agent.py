import openai
import os

class AIAgent:
    def __init__(self, api_key=None):
        self.api_key = api_key
        if api_key:
            openai.api_key = api_key

    def generate_test_cases(self, code):
        """
        Generates unit test cases for the given code.
        If no API key is provided, returns a mock response.
        """
        if not self.api_key:
            return self._mock_test_cases(code)
        
        try:
            prompt = f"Generate Python unit tests (using unittest) for the following code:\n\n{code}"
            response = openai.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a helpful QA engineer."},
                    {"role": "user", "content": prompt}
                ]
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"Error generating test cases: {e}"

    def generate_insights(self, code, analysis_report):
        """
        Generates insights and improvements based on the code and analysis report.
        If no API key is provided, returns a mock response.
        """
        if not self.api_key:
            return self._mock_insights(code, analysis_report)

        try:
            prompt = f"Analyze the following code and the provided static analysis report. Suggest improvements and explain any bugs.\n\nCode:\n{code}\n\nReport:\n{analysis_report}"
            response = openai.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a senior software engineer."},
                    {"role": "user", "content": prompt}
                ]
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"Error generating insights: {e}"

    def _mock_test_cases(self, code):
        return """
# MOCK GENERATED TEST CASES (No API Key Provided)
import unittest

class TestGenerated(unittest.TestCase):
    def test_example(self):
        # This is a placeholder for actual generated tests
        # In a real scenario with an API Key, this would contain
        # tests specific to the input code.
        self.assertTrue(True)

if __name__ == '__main__':
    unittest.main()
"""

    def _mock_insights(self, code, analysis_report):
        return """
# MOCK INSIGHTS (No API Key Provided)

## Code Quality Analysis
The code seems to be structured, but without an API key, I cannot provide deep semantic analysis. 

## Suggestions
1. **Docstrings**: Ensure all functions have docstrings.
2. **Error Handling**: Check if try-except blocks are used where necessary.
3. **Variable Naming**: Follow PEP 8 naming conventions.

*To get real AI-powered insights, please provide an OpenAI API Key.*
"""
