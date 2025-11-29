import React from 'react';
import { PdfSettings, ProcessingStatus, AiMetadata } from '../types';
import { Button } from './Button';
import { Settings, FileText, Wand2, Download, AlertCircle } from 'lucide-react';

interface SidebarProps {
  settings: PdfSettings;
  onSettingsChange: (newSettings: PdfSettings) => void;
  onGenerate: () => void;
  onAnalyzeAi: () => void;
  status: ProcessingStatus;
  imageCount: number;
  aiMetadata: AiMetadata | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  settings,
  onSettingsChange,
  onGenerate,
  onAnalyzeAi,
  status,
  imageCount,
  aiMetadata,
}) => {
  const isAnalyzing = status === ProcessingStatus.ANALYZING;
  const isGenerating = status === ProcessingStatus.GENERATING;

  return (
    <div className="w-full lg:w-80 bg-white border-l border-gray-200 p-6 flex flex-col h-full sticky top-0 overflow-y-auto">
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-gray-500" />
          Configuration
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Page Size</label>
            <select
              value={settings.pageSize}
              onChange={(e) => onSettingsChange({ ...settings, pageSize: e.target.value as PdfSettings['pageSize'] })}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
            >
              <option value="a4">A4</option>
              <option value="letter">Letter</option>
              <option value="legal">Legal</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Orientation</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onSettingsChange({ ...settings, orientation: 'p' })}
                className={`px-3 py-2 text-sm font-medium rounded-md border ${
                  settings.orientation === 'p'
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Portrait
              </button>
              <button
                onClick={() => onSettingsChange({ ...settings, orientation: 'l' })}
                className={`px-3 py-2 text-sm font-medium rounded-md border ${
                  settings.orientation === 'l'
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Landscape
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Margin (mm)</label>
            <input
              type="number"
              min="0"
              max="50"
              value={settings.margin}
              onChange={(e) => onSettingsChange({ ...settings, margin: parseInt(e.target.value) || 0 })}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
            />
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
          <Wand2 className="w-5 h-5 text-purple-500" />
          AI Enhancements
        </h2>
        
        <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
          <p className="text-sm text-purple-800 mb-3">
            Use Gemini to analyze your first few images and create a professional cover page.
          </p>
          
          {!aiMetadata ? (
            <Button
              onClick={onAnalyzeAi}
              isLoading={isAnalyzing}
              disabled={imageCount === 0}
              variant="secondary"
              className="w-full text-purple-700 border-purple-200 hover:bg-purple-100"
              icon={<Wand2 className="w-4 h-4" />}
            >
              Analyze & Create Cover
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="bg-white p-3 rounded border border-purple-100 shadow-sm">
                <h3 className="font-medium text-gray-900 text-sm">{aiMetadata.title}</h3>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{aiMetadata.summary}</p>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="includeAi"
                  checked={settings.includeAiCover}
                  onChange={(e) => onSettingsChange({ ...settings, includeAiCover: e.target.checked })}
                  className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                />
                <label htmlFor="includeAi" className="ml-2 block text-sm text-gray-900">
                  Include Cover Page
                </label>
              </div>
              <button 
                onClick={onAnalyzeAi}
                className="text-xs text-purple-600 hover:text-purple-800 underline"
              >
                Regenerate Analysis
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-gray-200">
        <div className="flex items-center justify-between mb-4 text-sm text-gray-600">
          <span>Images selected:</span>
          <span className="font-semibold text-gray-900">{imageCount}</span>
        </div>
        
        {status === ProcessingStatus.ERROR && (
             <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-md flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>Something went wrong. Please try again.</p>
             </div>
        )}

        <Button
          onClick={onGenerate}
          isLoading={isGenerating}
          disabled={imageCount === 0}
          className="w-full py-3 text-lg"
          icon={<Download className="w-5 h-5" />}
        >
          Download PDF
        </Button>
      </div>
    </div>
  );
};