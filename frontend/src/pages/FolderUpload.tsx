import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { analysisAPI } from '../api';
import { toast } from 'react-toastify';
import {
  FolderOpen, Upload, CheckCircle, XCircle, Loader,
  FileCode, ArrowRight, Info, Archive, AlertCircle
} from 'lucide-react';
import Layout from '../components/Layout';
import { FolderUploadResponse, FolderAnalysisResult } from '../types';

const FolderUpload: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FolderUploadResponse | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFileSelect = (file: File) => {
    if (!file.name.endsWith('.zip')) {
      toast.error('Please select a ZIP file');
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      toast.error('File too large (max 50MB)');
      return;
    }
    setZipFile(file);
    setResult(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleSubmit = async () => {
    if (!zipFile) return;
    setLoading(true);
    try {
      const data = await analysisAPI.uploadFolder(zipFile);
      setResult(data);
      if (data.processed > 0) {
        toast.success(`Successfully tested ${data.processed} file${data.processed > 1 ? 's' : ''}!`);
      }
      if (data.failed > 0) {
        toast.warning(`${data.failed} file${data.failed > 1 ? 's' : ''} failed to test`);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (r: FolderAnalysisResult) => {
    if (r.status === 'completed') return <CheckCircle size={18} className="text-green-500 flex-shrink-0" />;
    return <XCircle size={18} className="text-red-500 flex-shrink-0" />;
  };

  return (
    <Layout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Folder / ZIP Upload</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Upload a ZIP archive containing multiple code files for batch analysis
          </p>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
          <div className="flex gap-3">
            <Info size={18} className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800 dark:text-blue-300">
              <p className="font-semibold mb-1">How to prepare your ZIP file:</p>
              <ul className="space-y-0.5 list-disc list-inside text-blue-700 dark:text-blue-400">
                <li>Create a ZIP archive of your code files</li>
                <li>Supported: .py, .java, .c, .cpp, .js, .ts, .go, .rs, .php, .rb</li>
                <li>Max 20 files per upload, max 50MB total</li>
                <li>Each file will be analyzed independently</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Upload Area */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => !loading && fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
              dragOver
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : zipFile
                ? 'border-green-400 bg-green-50 dark:bg-green-900/10'
                : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".zip"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />

            {zipFile ? (
              <div>
                <Archive size={48} className="mx-auto mb-3 text-green-500" />
                <p className="font-semibold text-gray-900 dark:text-white">{zipFile.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {(zipFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
                <button
                  onClick={(e) => { e.stopPropagation(); setZipFile(null); setResult(null); }}
                  className="mt-2 text-xs text-red-600 hover:underline"
                >
                  Remove file
                </button>
              </div>
            ) : (
              <div>
                <FolderOpen size={48} className="mx-auto mb-3 text-gray-400" />
                <p className="font-semibold text-gray-700 dark:text-gray-300">
                  Drop your ZIP file here
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  or click to browse
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                  Only .zip files are supported
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={!zipFile || loading}
            className="mt-4 w-full btn-primary flex items-center justify-center gap-2 py-3"
          >
            {loading ? (
              <>
                <Loader size={18} className="animate-spin" />
                Analyzing files... (this may take a while)
              </>
            ) : (
              <>
                <Upload size={18} />
                Start Batch Testing
              </>
            )}
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-5 border-b border-gray-100 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white text-lg">Batch Testing Results</h3>
              <div className="flex gap-4 mt-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="w-3 h-3 rounded-full bg-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400">Total: {result.total_files}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-green-600 dark:text-green-400">Processed: {result.processed}</span>
                </div>
                {result.failed > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="text-red-600 dark:text-red-400">Failed: {result.failed}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {result.results.map((r, i) => (
                <div key={i} className="px-5 py-4 flex items-center gap-4">
                  {getStatusIcon(r)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{r.file_name}</p>
                    {r.status === 'completed' ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {r.bug_count} bug{r.bug_count !== 1 ? 's' : ''} detected
                      </p>
                    ) : (
                      <p className="text-xs text-red-500">{r.error || 'Analysis failed'}</p>
                    )}
                  </div>
                  {r.status === 'completed' && (
                    <div className="flex items-center gap-2">
                      {r.bug_count > 0 && (
                        <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full">
                          <AlertCircle size={11} /> {r.bug_count} bugs
                        </span>
                      )}
                      {r.analysis_id && (
                        <button
                          onClick={() => navigate(`/analysis/${r.analysis_id}`)}
                          className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-medium"
                        >
                          View <ArrowRight size={12} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {result.processed > 0 && (
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 flex justify-between items-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  All analyses saved to your history
                </p>
                <button
                  onClick={() => navigate('/history')}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                >
                  View in History <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default FolderUpload;
