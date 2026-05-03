import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { UploadCloud, Loader2, X, Sparkles, MessageSquare } from 'lucide-react';

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [question, setQuestion] = useState('What is happening in this image?'); // Default question
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult('');
      setError('');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: 1
  });

  const clearSelection = () => {
    setFile(null);
    setPreview(null);
    setResult('');
    setError('');
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please upload an image first.');
      return;
    }
    if (!question.trim()) {
      setError('Please enter a question.');
      return;
    }

    setLoading(true);
    setError('');
    setResult('');

    const formData = new FormData();
    formData.append('image', file);
    formData.append('question', question);

    try {
      const response = await axios.post('http://localhost:8000/analyze-image', formData);
      setResult(response.data.result);
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <header className="text-center space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <Sparkles className="w-8 h-8 text-blue-400" />
            <h1 className="text-4xl font-extrabold tracking-tight text-white">Visual Q&A AI</h1>
          </div>
          <p className="text-slate-400 text-lg">Upload a frame and ask the AI a specific question.</p>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="space-y-6">
            <div className="bg-slate-800 rounded-2xl shadow-xl border border-slate-700 p-1 overflow-hidden">
              {!preview ? (
                <div 
                  {...getRootProps()} 
                  className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[300px]
                    ${isDragActive ? 'border-blue-500 bg-blue-500/10' : 'border-slate-600 hover:border-blue-400 hover:bg-slate-700/50'}`}
                >
                  <input {...getInputProps()} />
                  <UploadCloud className="w-12 h-12 text-slate-400 mb-4" />
                  <p className="text-slate-300 font-medium">Drag & drop a video frame here</p>
                </div>
              ) : (
                <div className="relative group rounded-xl overflow-hidden bg-slate-900 min-h-[300px] flex items-center justify-center">
                  <img src={preview} alt="Preview" className="max-h-[400px] object-contain" />
                  <button 
                    onClick={clearSelection}
                    className="absolute top-3 right-3 bg-red-500/80 p-2 rounded-full text-white hover:bg-red-600 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>

            <div className="bg-slate-800 rounded-2xl shadow-xl border border-slate-700 p-5">
              <label className="flex items-center text-sm font-semibold text-slate-300 mb-2">
                <MessageSquare className="w-4 h-4 mr-2" />
                Ask a question about this image:
              </label>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., How many people are in this frame?"
                className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none h-24"
              />

              <button 
                onClick={handleAnalyze}
                disabled={loading || !file}
                className={`w-full mt-4 py-3 px-4 rounded-xl font-bold text-white flex items-center justify-center transition-all
                  ${loading || !file ? 'bg-slate-600 cursor-not-allowed text-slate-400' : 'bg-blue-600 hover:bg-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.4)]'}`}
              >
                {loading ? (
                  <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Analyzing...</>
                ) : 'Get Answer'}
              </button>
              
              {error && <p className="mt-4 text-red-400 text-sm text-center">{error}</p>}
            </div>
          </div>

          <div className="bg-slate-800 rounded-2xl shadow-xl border border-slate-700 p-6 flex flex-col h-full min-h-[400px]">
            <h3 className="font-semibold text-white text-lg border-b border-slate-700 pb-4 mb-4">AI Response</h3>

            <div className="flex-grow overflow-auto">
              {!result && !loading && (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-3">
                  <p>Upload an image, type your question, and the answer will appear here.</p>
                </div>
              )}

              {loading && (
                <div className="h-full flex flex-col items-center justify-center text-blue-400 space-y-4">
                  <Loader2 className="w-10 h-10 animate-spin" />
                  <p className="animate-pulse">Extracting insight...</p>
                </div>
              )}

              {result && !loading && (
                <div className="bg-slate-900 rounded-xl p-5 border border-slate-700">
                  <p className="whitespace-pre-wrap leading-relaxed text-blue-100 font-medium text-lg">
                    {result}
                  </p>
                </div>
              )}
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}

export default App;