import React from 'react';
import { UploadedImage } from '../types';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';

interface ImageGridProps {
  images: UploadedImage[];
  onRemove: (id: string) => void;
  onMove: (index: number, direction: 'left' | 'right') => void;
}

export const ImageGrid: React.FC<ImageGridProps> = ({ images, onRemove, onMove }) => {
  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
        <div className="w-16 h-16 mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
        </div>
        <p className="text-lg font-medium">No images selected</p>
        <p className="text-sm">Upload PNG files to get started</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {images.map((img, index) => (
        <div
          key={img.id}
          className="group relative bg-white p-2 rounded-xl shadow-sm border border-gray-200 transition-all hover:shadow-md hover:border-indigo-200"
        >
          <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-gray-100 relative">
            <img
              src={img.previewUrl}
              alt={`Page ${index + 1}`}
              className="h-full w-full object-contain"
            />
            <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                {index + 1}
            </div>
          </div>
          
          <div className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onRemove(img.id)}
              className="p-1.5 bg-white text-red-500 rounded-full shadow-sm border border-gray-200 hover:bg-red-50"
              title="Remove page"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity px-2">
             {index > 0 && (
                <button
                  onClick={() => onMove(index, 'left')}
                  className="p-1.5 bg-white text-gray-700 rounded-md shadow-sm border border-gray-200 hover:bg-gray-50"
                  title="Move earlier"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
             )}
             {index < images.length - 1 && (
                <button
                  onClick={() => onMove(index, 'right')}
                  className="p-1.5 bg-white text-gray-700 rounded-md shadow-sm border border-gray-200 hover:bg-gray-50"
                  title="Move later"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
             )}
          </div>
        </div>
      ))}
    </div>
  );
};