// Updated Analyze.tsx with Multi-Language Support
// Replace the entire file with this code

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analysisAPI } from '../api';
import { toast } from 'react-toastify';
import { Upload, FileCode, Loader, Code } from 'lucide-react';

const LANGUAGES = [
  { value: 'python', label: '🐍 Python', ext: '.py' },
  { value: 'java', label: '☕ Java', ext: '.java' },
  { value: 'c', label: '⚙️ C', ext: '.c' },
  { value: 'cpp', label: '⚡ C++', ext: '.cpp' },
  { value: 'javascript', label: '🟨 JavaScript', ext: '.js' },
  { value: 'typescript', label: '🔷 TypeScript', ext: '.ts' },
  { value: 'go', label: '🔵 Go', ext: '.go' },
  { value: 'rust', label: '🦀 Rust', ext: '.rs' },
  { value: 'php', label: '🐘 PHP', ext: '.php' },
  { value: 'ruby', label: '💎 Ruby', ext: '.rb' },
];

const Analyze: React.FC = () => {
  const [analysisType, setAnalysisType] = useState<'upload' | 'paste'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [code, setCode] = useState('');
  const [fileName, setFileName] = useState('');
  const [language, setLanguage] = useState('python');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      
      // Auto-detect language from file extension
      const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.'));
      const detectedLang = LANGUAGES.find(l => l.ext === ext);
      if (detectedLang) {
        setLanguage(detectedLang.value);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let result;
      
      if (analysisType === 'upload' && file) {
        result = await analysisAPI.uploadAndAnalyze(file);
        toast.success(`${LANGUAGES.find(l => l.value === language)?.label} file uploaded and analysis started!`);
      } else if (analysisType === 'paste' && code) {
        const langExt = LANGUAGES.find(l => l.value === language)?.ext || '.txt';
        result = await analysisAPI.analyzeCode({
          file_name: fileName || `code${langExt}`,
          code_content: code,
          language: language,  // Include language in request
          analysis_type: 'full'
        });
        toast.success(`${LANGUAGES.find(l => l.value === language)?.label} code analysis started!`);
      } else {
        toast.error('Please provide code to analyze');
        setLoading(false);
        return;
      }

      navigate(`/analysis/${result.id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-primary-600 hover:underline mb-4"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">🚀 Multi-Language Code Analysis</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Upload a file or paste code in Python, Java, C++, JavaScript, and more!
          </p>
        </div>

        <div className="card">
          {/* Analysis Type Selector */}
          <div className="flex gap-4 mb-6 border-b dark:border-gray-700 pb-4">
            <button
              onClick={() => setAnalysisType('upload')}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                analysisType === 'upload'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              <Upload size={20} />
              Upload File
            </button>
            <button
              onClick={() => setAnalysisType('paste')}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                analysisType === 'paste'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              <FileCode size={20} />
              Paste Code
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Language Selector - Always Visible */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                <Code size={18} />
                Programming Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="input-field text-lg"
              >
                {LANGUAGES.map(lang => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                💡 AI-powered analysis works best for non-Python languages
              </p>
            </div>

            {analysisType === 'upload' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Upload Code File ({LANGUAGES.find(l => l.value === language)?.ext})
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-primary-500 transition-colors cursor-pointer">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                    accept={LANGUAGES.map(l => l.ext).join(',')}
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    {file ? (
                      <p className="text-primary-600 font-semibold">{file.name}</p>
                    ) : (
                      <>
                        <p className="text-gray-600 dark:text-gray-400">
                          Click to upload or drag and drop
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                          Supports: {LANGUAGES.map(l => l.ext).join(', ')}
                        </p>
                      </>
                    )}
                  </label>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    File Name (optional)
                  </label>
                  <input
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    placeholder={`my_code${LANGUAGES.find(l => l.value === language)?.ext}`}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Paste Your {LANGUAGES.find(l => l.value === language)?.label} Code
                  </label>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder={`// Paste your ${language} code here...\n\n`}
                    className="input-field font-mono text-sm"
                    rows={15}
                    required={analysisType === 'paste'}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {code.length > 0 ? `${code.length} characters, ${code.split('\n').length} lines` : 'Start typing...'}
                  </p>
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full btn-primary flex items-center justify-center gap-2"
              disabled={loading || (analysisType === 'upload' && !file) || (analysisType === 'paste' && !code)}
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={20} />
                  Analyzing...
                </>
              ) : (
                <>
                  <FileCode size={20} />
                  Start Analysis
                </>
              )}
            </button>
          </form>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg border border-primary-200 dark:border-primary-800">
            <h3 className="font-semibold text-primary-900 dark:text-primary-300 mb-2">
              ✨ AI-Powered Multi-Language Analysis
            </h3>
            <ul className="text-sm text-primary-800 dark:text-primary-400 space-y-1">
              <li>• 🐍 Python: Full AST + Static + ML + AI analysis</li>
              <li>• ☕ Java/C/C++: AI-powered bug detection & security scanning</li>
              <li>• 🟨 JavaScript/TypeScript: Pattern matching + AI insights</li>
              <li>• 🔵 All languages: Automatic test case generation via AI</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analyze;
