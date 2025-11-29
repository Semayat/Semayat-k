export interface UploadedImage {
  id: string;
  file: File;
  previewUrl: string;
  base64?: string; // For AI analysis
}

export interface PdfSettings {
  pageSize: 'a4' | 'letter' | 'legal';
  orientation: 'p' | 'l'; // p for portrait, l for landscape
  margin: number; // in mm
  includeAiCover: boolean;
}

export interface AiMetadata {
  title: string;
  summary: string;
  tags: string[];
}

export enum ProcessingStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  GENERATING = 'GENERATING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}