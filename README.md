# AI-Based Automated Software Testing & Code Quality System v2.0

## 🚀 Complete Full-Stack Application

A comprehensive AI-powered system for automated bug detection, code quality analysis, test case generation, and actionable insights.

## 🏗️ Architecture

### Backend (FastAPI)
- **Framework**: FastAPI with Python 3.8+
- **Database**: SQLite with SQLAlchemy ORM
- **Authentication**: JWT-based authentication
- **Analysis Modules**:
  - **MODULE 1**: Code preprocessing with AST parsing
  - **MODULE 2**: Bug detection (Static, ML-based, Security)
  - **MODULE 3**: Quality analysis (Cyclomatic complexity, Maintainability, Duplication)
  - **MODULE 4**: Automated test generation (CFG, Boundary, Path coverage)
  - **MODULE 5**: Insights and recommendations

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: TailwindCSS
- **State Management**: Zustand
- **Charts**: Recharts
- **Code Highlighting**: react-syntax-highlighter

## 📋 Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

## 🔧 Installation

### Backend Setup

1. Navigate to the backend directory:
```powershell
cd STA\backend
```

2. Create a virtual environment:
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

3. Install dependencies:
```powershell
pip install -r requirements.txt
```

4. Create .env file (copy from .env.example):
```powershell
cp .env.example .env
```

5. Update .env with your configuration:
```
DATABASE_URL=sqlite:///./sta_database.db
SECRET_KEY=your-secret-key-change-this
OPENAI_API_KEY=your-openai-key-optional
```

### Frontend Setup

1. Navigate to the frontend directory:
```powershell
cd ..\frontend
```

2. Install dependencies:
```powershell
npm install
```

## 🚀 Running the Application

### Start Backend Server

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python main.py
```

Backend will run on: **http://localhost:8000**
API documentation: **http://localhost:8000/docs**

### Start Frontend Development Server

```powershell
cd frontend
npm run dev
```

Frontend will run on: **http://localhost:3000**

## 📚 Features

### 🔍 Comprehensive Bug Detection
- **Static Analysis**: Pylint-based code quality checking
- **ML-Based Detection**: Machine learning defect prediction
- **Pattern Matching**: Common anti-pattern detection
- **Security Scanning**: Vulnerability detection (SQL injection, hardcoded secrets, etc.)

### 📊 Code Quality Metrics
- Cyclomatic Complexity
- Maintainability Index
- Halstead Metrics
- Code Duplication Detection
- Code Smell Identification

### 🧪 Automated Test Generation
- Unit test generation
- Boundary value analysis
- Control Flow Graph (CFG) based path coverage
- Edge case testing
- Test case export functionality

### 💡 Intelligent Insights
- Prioritized recommendations
- Impact scoring
- Pattern recognition
- Actionable steps for improvement
- Overall code health scoring

### 📈 Interactive Dashboard
- Real-time statistics
- Visualizations (Bar charts, Pie charts, Line graphs)
- Analysis history
- Quick access to recent analyses

## 🔐 Authentication

The system includes complete user authentication:
- User registration
- Login with JWT tokens
- Protected routes
- Session management

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get token
- `GET /api/auth/me` - Get current user

### Analysis
- `POST /api/analysis/analyze` - Analyze code
- `POST /api/analysis/upload` - Upload and analyze file
- `GET /api/analysis/list` - List all analyses
- `GET /api/analysis/{id}` - Get analysis details
- `DELETE /api/analysis/{id}` - Delete analysis

### Statistics
- `GET /api/stats/summary` - Get user statistics

## 📁 Project Structure

```
STA/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── config.py              # Configuration
│   ├── database.py            # Database setup
│   ├── models.py              # SQLAlchemy models
│   ├── schemas.py             # Pydantic schemas
│   ├── auth.py                # Authentication logic
│   ├── requirements.txt       # Python dependencies
│   └── modules/
│       ├── preprocessing.py   # MODULE 1
│       ├── bug_detection.py   # MODULE 2
│       ├── quality_analysis.py # MODULE 3
│       ├── test_generation.py  # MODULE 4
│       └── insights.py         # MODULE 5
│
└── frontend/
    ├── src/
    │   ├── api/               # API client
    │   ├── components/        # React components
    │   ├── pages/             # Page components
    │   ├── store/             # State management
    │   ├── types/             # TypeScript types
    │   ├── App.tsx            # Main app
    │   └── main.tsx           # Entry point
    ├── package.json
    └── vite.config.ts
```

## 🧪 Testing the Application

1. Register a new user account
2. Login with your credentials
3. Upload a Python file or paste code
4. View comprehensive analysis results:
   - Bug reports with severity levels
   - Quality metrics and rankings
   - Generated test cases
   - Actionable insights

## 🎨 UI Features

- **Dark Mode Support**
- **Responsive Design**
- **Interactive Charts**
- **Code Syntax Highlighting**
- **Toast Notifications**
- **Loading States**
- **Error Handling**

## 📦 Building for Production

### Frontend Build

```powershell
cd frontend
npm run build
```

Build output will be in `frontend/dist/`

### Backend Production

Use a production ASGI server like Gunicorn with Uvicorn workers:

```bash
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
```

## 🔒 Security Notes

- Change the SECRET_KEY in production
- Use HTTPS in production
- Configure proper CORS origins
- Store sensitive data in environment variables
- Implement rate limiting for production

## 🐛 Troubleshooting

### Backend Issues

1. **Import errors**: Ensure virtual environment is activated
2. **Database errors**: Delete `sta_database.db` to recreate
3. **Module not found**: Reinstall requirements

### Frontend Issues

1. **Dependencies**: Delete `node_modules` and run `npm install`
2. **API connection**: Check backend is running on port 8000
3. **Build errors**: Clear cache with `npm run build --force`

## 📈 Performance

- Supports analysis of files up to 10,000 lines
- Generates up to 50 test cases per analysis
- Real-time analysis updates
- Optimized database queries

## 🤝 Contributing

This is a complete implementation of the STA system with all 6 modules fully functional.

## 📄 License

Proprietary - Educational Project

## 👥 Author

Developed for Gokul's Project

---

**Version**: 2.0.0  
**Last Updated**: March 2026
