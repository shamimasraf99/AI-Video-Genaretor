import { GoogleGenAI, Operation, GenerateVideosResponse } from "@google/genai";
import { VEO_MODEL_NAME, BILLING_DOCS_URL } from '../constants';
import { VeoVideoGenerationConfig, VideoOperationResponse } from '../types';

// Helper function to convert Blob to Base64
async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]); // Remove "data:image/jpeg;base64," prefix
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Helper function to convert File to Base64
export async function fileToBase64(file: File): Promise<string> {
  return blobToBase64(file);
}

// Function to check and open API key selection dialog
export async function ensureApiKeySelected(): Promise<boolean> {
  if (typeof window.aistudio === 'undefined' || typeof window.aistudio.hasSelectedApiKey === 'undefined') {
    console.error("window.aistudio or window.aistudio.hasSelectedApiKey is not available. Please ensure the environment is set up correctly.");
    // In a real deployed app, you might want to show an error message to the user here.
    return false;
  }
  const hasKey = await window.aistudio.hasSelectedApiKey();
  if (!hasKey) {
    // Open the dialog for the user to select an API key
    await window.aistudio.openSelectKey({
      reason: 'Veo video generation requires a paid API key.',
      docs: BILLING_DOCS_URL,
    });
    // Assume success after dialog is triggered to mitigate race condition
    return true;
  }
  return true;
}

export async function generateProductVideo(
  config: VeoVideoGenerationConfig,
  apiKey: string
): Promise<string> {
  if (!apiKey) {
    throw new Error("API Key is not available. Please select an API key.");
  }

  // Create a new GoogleGenAI instance for each call to ensure it uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: apiKey });

  // FIX: Explicitly type the operation variable with the SDK's Operation type.
  let operation: Operation<GenerateVideosResponse> = await ai.models.generateVideos({
    model: VEO_MODEL_NAME,
    prompt: config.prompt,
    image: config.image,
    config: config.config,
  });

  // Poll for operation completion
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5 seconds
    // FIX: Changed `getVideosOperation` call to pass `name: operation.name`.
    // This addresses the "Expected 0 arguments" error by using a common and robust pattern for polling operations.
    // The cast `as VideoOperationResponse` is no longer needed as `operation` is now strongly typed.
    operation = await ai.operations.getVideosOperation({ name: operation.name });

    if (operation.error) {
      throw new Error(`Video generation failed: ${operation.error.message} (Code: ${operation.error.code})`);
    }
  }

  // Ensure 'response' exists before accessing 'generatedVideos'
  if (!operation.response?.generatedVideos?.[0]?.video?.uri) {
    throw new Error("Video generation completed but no download link was found.");
  }

  const downloadLink = operation.response.generatedVideos[0].video.uri;

  // The response.body contains the MP4 bytes. Append an API key when fetching from the download link.
  // Note: The download link from Veo often directly requires the API key in the URL.
  // The SDK handles this internally if `ai.operations.getVideosOperation` successfully returns it.
  // However, for direct fetch, it's safer to ensure the key is present.
  const response = await fetch(`${downloadLink}&key=${apiKey}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch video from URI: ${response.statusText}`);
  }

  // Convert the video blob to a data URL for playback in <video> tag
  const videoBlob = await response.blob();
  return URL.createObjectURL(videoBlob);
}