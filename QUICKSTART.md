# Quick Start Guide

## Prerequisites
- Python 3.8+
- Node.js 16+
- PowerShell (Windows)

## 1. Backend Setup (5 minutes)

Open PowerShell and navigate to the backend folder:

```powershell
cd STA\backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Start the server
python main.py
```

✅ Backend running on **http://localhost:8000**

## 2. Frontend Setup (5 minutes)

Open a NEW PowerShell window:

```powershell
cd STA\frontend

# Install dependencies (first time only)
npm install

# Start development server
npm run dev
```

✅ Frontend running on **http://localhost:3000**

## 3. First Use

1. Open browser: **http://localhost:3000**
2. Click "Register here"
3. Create account:
   - Username: testuser
   - Email: test@example.com
   - Password: Test123!

4. Login with your credentials

5. Click "New Analysis"

6. Upload a Python file or paste code

7. View results:
   - Bugs detected
   - Quality metrics
   - Generated tests
   - Recommendations

## Sample Code to Test

```python
def calculate_total(numbers):
    total = 0
    for num in numbers:
        total = total + num
    return total

def divide_numbers(a, b):
    return a / b  # Bug: No zero check

password = "admin123"  # Security issue
```

## Common Commands

### Backend
```powershell
# Activate environment
.\venv\Scripts\Activate.ps1

# Run server
python main.py

# View API docs
# Open: http://localhost:8000/docs
```

### Frontend
```powershell
# Development
npm run dev

# Build production
npm run build

# Preview build
npm run preview
```

## Troubleshooting

**Backend won't start?**
- Ensure Python 3.8+ installed
- Check if port 8000 is free
- Verify venv is activated

**Frontend errors?**
```powershell
rm -r node_modules
npm install
```

**Database issues?**
```powershell
# Delete and recreate
rm sta_database.db
# Restart backend
```

## Next Steps

- Explore the dashboard
- Try different Python files
- Check various bug types
- View quality trends
- Export test cases

Need help? Check the main README.md for detailed documentation.
