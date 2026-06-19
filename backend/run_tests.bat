@echo off
REM Run STA backend tests. Ensure backend is running first:
REM   cd STA\backend
REM   python main.py
REM If port 8000 is in use, run STA on 8001 and: set STA_API_URL=http://127.0.0.1:8001
python tests\test_uploads_e2e.py
exit /b %ERRORLEVEL%
