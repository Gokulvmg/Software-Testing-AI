import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analysisAPI } from '../api';
import { toast } from 'react-toastify';
import { Upload, FileCode, Loader, Code, X, CheckCircle } from 'lucide-react';
import Layout from '../components/Layout';

const LANGUAGES = [
  { value: 'python', label: 'Python', ext: '.py', icon: '🐍' },
  { value: 'java', label: 'Java', ext: '.java', icon: '☕' },
  { value: 'c', label: 'C', ext: '.c', icon: '⚙️' },
  { value: 'cpp', label: 'C++', ext: '.cpp', icon: '⚡' },
  { value: 'javascript', label: 'JavaScript', ext: '.js', icon: '🟨' },
  { value: 'typescript', label: 'TypeScript', ext: '.ts', icon: '🔷' },
  { value: 'go', label: 'Go', ext: '.go', icon: '🔵' },
  { value: 'rust', label: 'Rust', ext: '.rs', icon: '🦀' },
  { value: 'php', label: 'PHP', ext: '.php', icon: '🐘' },
  { value: 'ruby', label: 'Ruby', ext: '.rb', icon: '💎' },
];

const Analyze: React.FC = () => {
  const [mode, setMode] = useState<'upload' | 'paste'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [code, setCode] = useState('');
  const [fileName, setFileName] = useState('');
  const [language, setLanguage] = useState('python');
  const [analysisType, setAnalysisType] = useState<'full' | 'quick'>('full');
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (selectedFile: File) => {
    setFile(selectedFile);
    const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.'));
    const detected = LANGUAGES.find(l => l.ext === ext);
    if (detected) setLanguage(detected.value);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFileChange(f);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      console.log('[DEBUG] Starting analysis submission...');
      let result;
      if (mode === 'upload' && file) {
        console.log('[DEBUG] Calling uploadAndAnalyze API...', file.name);
        result = await analysisAPI.uploadAndAnalyze(file);
        console.log('[DEBUG] API Response:', result);
        toast.success(`${file.name} uploaded and testing started!`);
      } else if (mode === 'paste' && code) {
        const langExt = LANGUAGES.find(l => l.value === language)?.ext || '.txt';
        const payload = {
          file_name: fileName || `code${langExt}`,
          code_content: code,
          language,
          analysis_type: analysisType,
        };
        console.log('[DEBUG] Calling analyzeCode API with payload:', payload);
        result = await analysisAPI.analyzeCode(payload);
        console.log('[DEBUG] API Response:', result);
        toast.success('Testing started!');
      } else {
        toast.error('Please provide code to test');
        return;
      }
      navigate(`/analysis/${result.id}`);
    } catch (error: any) {
      console.error('[DEBUG] API Error:', error);
      console.error('[DEBUG] Error response:', error.response);
      toast.error(error.response?.data?.detail || 'Testing failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Start Testing</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            Upload a file or paste code to run automated testing
          </p>
        </div>

        {/* Mode Selector */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-1 flex gap-1">
          <button
            onClick={() => setMode('upload')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              mode === 'upload'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Upload size={16} /> Upload File
          </button>
          <button
            onClick={() => setMode('paste')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              mode === 'paste'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Code size={16} /> Paste Code
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Language + Analysis Type */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">
                Language
              </label>
              <div className="grid grid-cols-5 gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.value}
                    type="button"
                    onClick={() => setLanguage(lang.value)}
                    title={lang.label}
                    className={`p-2 rounded-lg text-lg transition-all hover:scale-110 ${
                      language === lang.value
                        ? 'bg-primary-100 dark:bg-primary-900/30 ring-2 ring-primary-500'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    {lang.icon}
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 mt-2 font-medium capitalize">
                {LANGUAGES.find(l => l.value === language)?.label}
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 block">
                Testing Type
              </label>
              <div className="space-y-2">
                {[
                  { value: 'full', label: 'Full Testing', desc: 'Bugs + Quality + Tests + Insights' },
                  { value: 'quick', label: 'Quick Scan', desc: 'Bug detection only, faster' },
                ].map((opt) => (
                  <label key={opt.value} className="flex items-start gap-3 cursor-pointer group">
                    <div className={`w-4 h-4 rounded-full border-2 mt-0.5 flex-shrink-0 transition-colors ${
                      analysisType === opt.value
                        ? 'border-primary-600 bg-primary-600'
                        : 'border-gray-300 dark:border-gray-600 group-hover:border-primary-400'
                    }`}>
                      {analysisType === opt.value && (
                        <div className="w-full h-full rounded-full bg-white scale-50" />
                      )}
                    </div>
                    <div onClick={() => setAnalysisType(opt.value as any)}>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{opt.label}</p>
                      <p className="text-xs text-gray-400">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Upload or Paste Area */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            {mode === 'upload' ? (
              <div>
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 block">
                  Upload Code File
                </label>
                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onClick={() => !loading && document.getElementById('file-upload')?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                    dragOver
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : file
                      ? 'border-green-400 bg-green-50 dark:bg-green-900/10'
                      : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    accept={LANGUAGES.map(l => l.ext).join(',')}
                    onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
                  />
                  {file ? (
                    <div>
                      <CheckCircle size={40} className="mx-auto mb-2 text-green-500" />
                      <p className="font-semibold text-gray-900 dark:text-white">{file.name}</p>
                      <p className="text-sm text-gray-400 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setFile(null); }}
                        className="mt-2 text-xs text-red-500 hover:underline flex items-center gap-1 mx-auto"
                      >
                        <X size={12} /> Remove
                      </button>
                    </div>
                  ) : (
                    <div>
                      <Upload size={40} className="mx-auto mb-2 text-gray-400" />
                      <p className="font-medium text-gray-700 dark:text-gray-300">Drop your file here</p>
                      <p className="text-sm text-gray-400 mt-1">or click to browse</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {LANGUAGES.map(l => l.ext).join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">
                    File Name (optional)
                  </label>
                  <input
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    placeholder={`my_code${LANGUAGES.find(l => l.value === language)?.ext}`}
                    className="input-field text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">
                    Code
                  </label>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder={`// Paste your ${LANGUAGES.find(l => l.value === language)?.label} code here...`}
                    className="input-field font-mono text-sm resize-y"
                    rows={16}
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    {code.length > 0 ? `${code.length} chars, ${code.split('\n').length} lines` : 'Start typing...'}
                  </p>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || (mode === 'upload' && !file) || (mode === 'paste' && !code.trim())}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-base"
          >
            {loading ? (
              <>
                <Loader size={18} className="animate-spin" />
                Running Tests... This may take a moment
              </>
            ) : (
              <>
                <FileCode size={18} />
                Start Testing
              </>
            )}
          </button>
        </form>

        {/* Feature Info */}
        <div className="bg-gradient-to-r from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/20 rounded-xl border border-primary-100 dark:border-primary-800 p-4">
          <h3 className="font-semibold text-primary-900 dark:text-primary-300 mb-2 flex items-center gap-2">
            <span>✨</span> What STA Tests
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm text-primary-800 dark:text-primary-400">
            <div>• Bug detection (static + ML)</div>
            <div>• Security vulnerabilities</div>
            <div>• Code quality metrics</div>
            <div>• Test case generation</div>
            <div>• AI-powered insights</div>
            <div>• 10+ languages supported</div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Analyze;
