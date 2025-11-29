import React, { useState, useCallback } from 'react';
import { UploadedImage, PdfSettings, ProcessingStatus, AiMetadata } from './types';
import { generatePdf } from './services/pdfService';
import { analyzeImagesForMetadata } from './services/geminiService';
import { Sidebar } from './components/Sidebar';
import { ImageGrid } from './components/ImageGrid';
import { ImagePlus, FileCheck } from 'lucide-react';

const App: React.FC = () => {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [aiMetadata, setAiMetadata] = useState<AiMetadata | null>(null);
  const [settings, setSettings] = useState<PdfSettings>({
    pageSize: 'a4',
    orientation: 'p',
    margin: 10,
    includeAiCover: false,
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = (Array.from(e.target.files) as File[]).filter(f => f.type === 'image/png');
      
      if (newFiles.length === 0) {
          alert("Please select PNG images.");
          return;
      }

      const newImages: UploadedImage[] = newFiles.map(file => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
      }));

      setImages(prev => [...prev, ...newImages]);
      // Reset AI metadata if new images are added as context changes, or keep it? 
      // Let's keep it but maybe warn user? For simplicity, keep it.
    }
    // Reset input
    e.target.value = '';
  };

  const handleRemoveImage = (id: string) => {
    setImages(prev => {
      const newImages = prev.filter(img => img.id !== id);
      // Cleanup URL objects to prevent memory leaks
      const removed = prev.find(img => img.id === id);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return newImages;
    });
  };

  const handleMoveImage = (index: number, direction: 'left' | 'right') => {
    setImages(prev => {
      const newArr = [...prev];
      const targetIndex = direction === 'left' ? index - 1 : index + 1;
      if (targetIndex >= 0 && targetIndex < newArr.length) {
        [newArr[index], newArr[targetIndex]] = [newArr[targetIndex], newArr[index]];
      }
      return newArr;
    });
  };

  const handleAnalyzeAi = async () => {
    if (images.length === 0) return;
    
    setStatus(ProcessingStatus.ANALYZING);
    try {
      const files = images.map(img => img.file);
      const metadata = await analyzeImagesForMetadata(files);
      setAiMetadata(metadata);
      setSettings(prev => ({ ...prev, includeAiCover: true }));
      setStatus(ProcessingStatus.SUCCESS);
    } catch (error) {
      console.error("AI Analysis failed:", error);
      setStatus(ProcessingStatus.ERROR);
      setTimeout(() => setStatus(ProcessingStatus.IDLE), 3000);
    }
  };

  const handleGeneratePdf = async () => {
    if (images.length === 0) return;

    setStatus(ProcessingStatus.GENERATING);
    try {
      await generatePdf(images, settings, aiMetadata);
      setStatus(ProcessingStatus.SUCCESS);
      setTimeout(() => setStatus(ProcessingStatus.IDLE), 2000);
    } catch (error) {
      console.error("PDF Generation failed:", error);
      setStatus(ProcessingStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <FileCheck className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">SmartSnap <span className="text-indigo-600 font-normal">PDF</span></h1>
          </div>
          <a 
            href="https://github.com" 
            target="_blank" 
            rel="noreferrer"
            className="text-sm text-slate-500 hover:text-indigo-600 transition-colors"
          >
            Help & Documentation
          </a>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full">
        
        {/* Left: Upload & Grid */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-slate-900">Pages</h2>
                <label className="cursor-pointer inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-all">
                    <ImagePlus className="w-5 h-5 mr-2" />
                    Add PNGs
                    <input 
                        type="file" 
                        multiple 
                        accept="image/png" 
                        onChange={handleFileUpload} 
                        className="hidden" 
                    />
                </label>
            </div>
            
            <p className="text-slate-500 mb-6">
                Arrange your images in the order they should appear in the PDF.
            </p>

            <ImageGrid 
              images={images} 
              onRemove={handleRemoveImage} 
              onMove={handleMoveImage} 
            />
          </div>
        </main>

        {/* Right: Sidebar */}
        <Sidebar 
          settings={settings}
          onSettingsChange={setSettings}
          onGenerate={handleGeneratePdf}
          onAnalyzeAi={handleAnalyzeAi}
          status={status}
          imageCount={images.length}
          aiMetadata={aiMetadata}
        />
      </div>
    </div>
  );
};

export default App;