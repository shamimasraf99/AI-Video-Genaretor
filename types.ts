export interface AspectRatioOption {
  value: '16:9' | '9:16';
  label: string;
}

export interface VeoVideoGenerationConfig {
  prompt: string;
  image?: {
    imageBytes: string;
    mimeType: string;
  };
  config: {
    numberOfVideos: 1;
    resolution: '720p' | '1080p'; // Assuming 720p is sufficient for product intro, or let the model decide the best for `fast` model.
    aspectRatio: '16:9' | '9:16';
  };
}

export interface VideoOperationResponse {
  name: string;
  done: boolean;
  response?: {
    generatedVideos?: Array<{
      video?: {
        uri: string;
        aspectRatio: '16:9' | '9:16';
      };
    }>;
  };
  error?: {
    code: number;
    message: string;
  };
}

// FIX: Moved declare global for window.aistudio here to ensure a single, consistent declaration.
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: (options?: { reason?: string; docs?: string }) => Promise<void>;
    };
  }
}