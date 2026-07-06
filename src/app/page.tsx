'use client';

import { useState } from 'react';
import { Upload, Loader2, Image as ImageIcon, FileJson } from 'lucide-react';

export default function VLMTestingDashboard() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setError(null);
    setParsedData(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const processImage = async () => {
    if (!imagePreview) return;
    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imagePreview,
          prompt: 'Extract the hierarchical structure and textual logic from this technical diagram into a clean JSON format.'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to parse image');
      }

      setParsedData(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <header className="border-b border-gray-200 pb-6">
          <h1 className="text-3xl font-bold tracking-tight">TechING VLM Dashboard</h1>
          <p className="text-gray-500 mt-2">Upload a technical diagram or flowchart to extract its structured logic using Gemini Vision.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Upload & Preview Column */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2"><ImageIcon className="w-5 h-5 text-blue-600" /> Input Diagram</h2>
            
            {!imagePreview ? (
              <label className="border-2 border-dashed border-gray-300 rounded-lg p-12 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                <Upload className="w-10 h-10 text-gray-400 mb-4" />
                <span className="text-sm font-medium text-gray-600">Click to upload image</span>
                <span className="text-xs text-gray-400 mt-1">JPEG, PNG up to 5MB</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            ) : (
              <div className="relative rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                <img src={imagePreview} alt="Diagram preview" className="w-full h-auto object-contain max-h-[500px]" />
                <button 
                  onClick={() => { setImagePreview(null); setImageFile(null); setParsedData(null); }}
                  className="absolute top-2 right-2 bg-white/80 backdrop-blur text-xs font-bold px-3 py-1 rounded shadow hover:bg-white transition-colors"
                >
                  Clear
                </button>
              </div>
            )}

            <button
              onClick={processImage}
              disabled={!imagePreview || isProcessing}
              className="w-full bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
              ) : (
                'Extract Logic'
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">
                Error: {error}
              </div>
            )}
          </div>

          {/* Result Output Column */}
          <div className="bg-gray-900 text-gray-100 p-6 rounded-xl shadow-sm flex flex-col space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-white"><FileJson className="w-5 h-5 text-emerald-400" /> Structured JSON Output</h2>
            
            <div className="flex-1 bg-gray-950 rounded-lg p-4 font-mono text-sm overflow-auto max-h-[600px] border border-gray-800">
              {isProcessing ? (
                <div className="flex items-center gap-3 text-gray-500 animate-pulse">
                  <Loader2 className="w-4 h-4 animate-spin" /> Analyzing structure...
                </div>
              ) : parsedData ? (
                <pre className="whitespace-pre-wrap break-words text-emerald-300">
                  {parsedData}
                </pre>
              ) : (
                <div className="text-gray-600 italic">Waiting for image processing...</div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
