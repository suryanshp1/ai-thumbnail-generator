export interface ThumbnailResponse {
  id: string;
  style_name: string;
  status: 'pending' | 'generating' | 'uploaded' | 'failed';
  imagekit_url?: string | null;
  error_message?: string | null;
  variants?: Record<string, string> | null;
}

export interface JobResponse {
  id: number;
  prompt: string;
  num_thumbnails: number;
  headshot_url: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  thumbnails: ThumbnailResponse[];
}

export interface CreateJobRequest {
  prompt: string;
  num_thumbnails: number;
  headshot_url: string;
}

export interface CreateJobResponse {
  job_id: string;
}

export interface SSEThumbnailEvent {
  thumbnail_id: string;
  style_name: string;
  imagekit_url?: string;
  variants?: Record<string, string>;
  error?: string;
}

export interface SSEJobEvent {
  job_id: string;
  status: string;
}

export const STYLE_ORDER = [
  'bold_dramatic',
  'clean_minimal',
  'vibrant_energetic',
  'cinematic_dramatic',
  'modern_tech',
  'professional_corporate',
] as const;

export type StyleName = typeof STYLE_ORDER[number];

export const STYLE_META: Record<StyleName, { label: string; description: string; icon: string; color: string }> = {
  bold_dramatic: {
    label: 'Bold Dramatic',
    description: 'High contrast, deep shadows, intense colors for maximum impact',
    icon: '⚡',
    color: '#FF6B6B',
  },
  clean_minimal: {
    label: 'Clean Minimal',
    description: 'Elegant simplicity with clean composition and refined typography',
    icon: '◻',
    color: '#E2E8F0',
  },
  vibrant_energetic: {
    label: 'Vibrant Energetic',
    description: 'Bright colors, dynamic composition, bold and lively feel',
    icon: '✦',
    color: '#F5A623',
  },
  cinematic_dramatic: {
    label: 'Cinematic',
    description: 'Film-grain texture, rich colors, cinematic lighting',
    icon: '◈',
    color: '#A78BFA',
  },
  modern_tech: {
    label: 'Modern Tech',
    description: 'Clean lines, geometric shapes, futuristic aesthetic',
    icon: '⬡',
    color: '#00D4FF',
  },
  professional_corporate: {
    label: 'Professional',
    description: 'Corporate polish with clean, authoritative presentation',
    icon: '◉',
    color: '#34D399',
  },
};
