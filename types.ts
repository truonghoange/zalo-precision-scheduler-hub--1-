export type Language = 'en' | 'vi';

export interface ScriptConfig {
  targetDate: string;
  targetTime: string; // HH:mm:ss.SSS
  message: string;
  coordX: number;
  coordY: number;
  useClipboard: boolean;
  language: Language;
}

export interface GeneratedScript {
  code: string;
  instructions: string;
}

export enum Tab {
  CONFIG = 'config',
  PREVIEW = 'preview',
  GUIDE = 'guide'
}