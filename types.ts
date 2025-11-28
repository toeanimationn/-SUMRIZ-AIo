export enum ModelType {
  GEMINI_3_PRO = 'gemini-3-pro-preview',
  GEMINI_2_5_FLASH = 'gemini-2.5-flash',
  GPT_4O = 'gpt-4o', // Simulated
  GROK = 'grok', // Simulated
  COPILOT = 'copilot', // Simulated
  VEO_FAST = 'veo-3.1-fast-generate-preview',
  IMAGEN_3 = 'gemini-3-pro-image-preview',
}

export type AppMode = 'summary' | 'qa' | 'research' | 'quiz' | 'images' | 'medical' | 'doctor' | 'science';
export type Theme = 'dark' | 'light';
export type Language = 'ar' | 'en';

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface SummaryResponse {
  text: string;
  groundingMetadata?: {
    groundingChunks: GroundingChunk[];
  };
  generatedImages?: string[];
}

export interface FileData {
  mimeType: string;
  data: string; // Base64
  name: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  fileData?: FileData;
  url?: string;
  groundingChunks?: GroundingChunk[];
  generatedImages?: string[];
  timestamp: number;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  mode: AppMode;
  timestamp: number;
}

export type QuizDifficulty = 'Easy' | 'Medium' | 'Hard';
export type QuizType = 'Multiple Choice' | 'True/False' | 'Short Answer' | 'Mixed';

export interface QuizSettings {
  difficulty: QuizDifficulty;
  count: number;
  type: QuizType;
}

export type QASource = 'google' | 'ai' | 'file';

export interface QAPair {
  id: string;
  question: string;
  answer: string;
  source: QASource;
  groundingChunks?: GroundingChunk[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  answer: string;
  explanation?: string;
  options?: string[];
}

export interface QuizData {
  title: string;
  questions: QuizQuestion[];
}