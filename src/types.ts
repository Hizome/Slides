import { ReactNode } from 'react';

export interface SlideConfig {
  title: string;
  subtitle?: string;
  content: ReactNode;
}

export interface SlideData extends SlideConfig {
  id: number;
}
