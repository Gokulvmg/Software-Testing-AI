"""
OpenRouter LLM Service
Integrates with OpenRouter API for AI-powered code analysis
"""
import httpx
from typing import Optional, Dict, Any, List
from config import settings
import json

class OpenRouterService:
    def __init__(self):
        self.api_key = settings.OPENROUTER_API_KEY
        self.base_url = settings.OPENROUTER_BASE_URL
        self.model = settings.OPENROUTER_MODEL
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:8000",  # Optional
            "X-Title": "STA Code Analysis System"  # Optional
        }
    
    async def analyze_code(self, code: str, language: str, analysis_type: str = "full") -> Dict[str, Any]:
        """
        Analyze code using OpenRouter LLM
        
        Args:
            code: Source code to analyze
            language: Programming language
            analysis_type: Type of analysis (bug_detection, quality, security, etc.)
        
        Returns:
            Dict containing analysis results
        """
        prompt = self._build_analysis_prompt(code, language, analysis_type)
        
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers=self.headers,
                    json={
                        "model": self.model,
                        "messages": [
                            {
                                "role": "system",
                                "content": "You are an expert code analyzer specializing in detecting bugs, security vulnerabilities, and code quality issues across multiple programming languages."
                            },
                            {
                                "role": "user",
                                "content": prompt
                            }
                        ],
                        "temperature": 0.3,
                        "max_tokens": 2000
                    }
                )
                
                if response.status_code == 200:
                    result = response.json()
                    content = result['choices'][0]['message']['content']
                    return self._parse_analysis_result(content, analysis_type)
                else:
                    print(f"OpenRouter API Error: {response.status_code} - {response.text}")
                    return {"error": f"API Error: {response.status_code}"}
                    
        except Exception as e:
            print(f"OpenRouter Service Error: {str(e)}")
            return {"error": str(e)}
    
    def _build_analysis_prompt(self, code: str, language: str, analysis_type: str) -> str:
        """Build analysis prompt based on type"""
        
        if analysis_type == "bug_detection":
            return f"""Analyze this {language} code for bugs and issues. Identify:
1. Syntax errors
2. Logic errors
3. Runtime errors (null pointer, array bounds, etc.)
4. Resource leaks
5. Concurrency issues

Code to analyze:
```{language}
{code}
```

Respond in JSON format:
{{
    "bugs": [
        {{
            "type": "bug_type",
            "severity": "critical|high|medium|low",
            "line": line_number,
            "description": "detailed description",
            "suggestion": "how to fix"
        }}
    ]
}}"""
        
        elif analysis_type == "security":
            return f"""Perform security analysis on this {language} code. Find:
1. SQL injection vulnerabilities
2. Cross-site scripting (XSS)
3. Buffer overflow risks
4. Insecure cryptography
5. Authentication/authorization issues
6. Hardcoded secrets
7. Command injection

Code:
```{language}
{code}
```

Respond in JSON format with security vulnerabilities found."""
        
        elif analysis_type == "quality":
            return f"""Analyze code quality for this {language} code:
1. Code complexity
2. Code smells
3. Design patterns usage
4. Naming conventions
5. Code duplication
6. Documentation

Code:
```{language}
{code}
```

Provide quality metrics and suggestions."""
        
        elif analysis_type == "test_suggestions":
            return f"""Generate test case suggestions for this {language} code:
1. Unit test cases
2. Edge cases to test
3. Boundary conditions
4. Error scenarios

Code:
```{language}
{code}
```

Suggest comprehensive test cases."""
        
        else:  # full analysis
            return f"""Perform comprehensive analysis of this {language} code:
1. Bugs and errors
2. Security vulnerabilities
3. Code quality issues
4. Performance concerns
5. Best practices violations

Code:
```{language}
{code}
```

Provide detailed analysis with actionable recommendations."""
    
    def _parse_analysis_result(self, content: str, analysis_type: str) -> Dict[str, Any]:
        """Parse LLM response into structured data"""
        try:
            # Try to extract JSON from markdown code blocks
            if "```json" in content:
                json_start = content.find("```json") + 7
                json_end = content.find("```", json_start)
                json_str = content[json_start:json_end].strip()
                return json.loads(json_str)
            elif "```" in content:
                json_start = content.find("```") + 3
                json_end = content.find("```", json_start)
                json_str = content[json_start:json_end].strip()
                return json.loads(json_str)
            else:
                # Try parsing the entire content as JSON
                return json.loads(content)
        except json.JSONDecodeError:
            # If parsing fails, return raw content
            return {
                "raw_analysis": content,
                "parsed": False
            }
    
    async def get_improvement_suggestions(self, code: str, language: str, issues: List[Dict]) -> str:
        """Get AI-powered improvement suggestions"""
        prompt = f"""Based on these issues found in {language} code:

Issues:
{json.dumps(issues, indent=2)}

Original Code:
```{language}
{code}
```

Provide:
1. Priority recommendations
2. Step-by-step fix guide
3. Best practices to follow
4. Code examples (if needed)

Be concise and actionable."""
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers=self.headers,
                    json={
                        "model": self.model,
                        "messages": [
                            {"role": "system", "content": "You are a helpful code mentor."},
                            {"role": "user", "content": prompt}
                        ],
                        "temperature": 0.5,
                        "max_tokens": 1500
                    }
                )
                
                if response.status_code == 200:
                    result = response.json()
                    return result['choices'][0]['message']['content']
                else:
                    return "Unable to generate suggestions at this time."
                    
        except Exception as e:
            return f"Error generating suggestions: {str(e)}"

# Global instance
llm_service = OpenRouterService()
