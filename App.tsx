import React, { useState, useEffect, useCallback, useRef } from 'react';
import { PRODUCT_DIALOGUE, BILLING_DOCS_URL } from './constants';
import { AspectRatioOption } from './types';
import { generateProductVideo, fileToBase64, ensureApiKeySelected } from './services/veoService';
import Button from './components/Button';
import ImageUpload from './components/ImageUpload';
import AspectRatioSelector from './components/AspectRatioSelector';

// FIX: Removed declare global for window.aistudio as it is now in types.ts
// declare global {
//   interface Window {
//     aistudio: {
//       hasSelectedApiKey: () => Promise<boolean>;
//       openSelectKey: (options?: { reason?: string; docs?: string }) => Promise<void>;
//     };
//   }
// }

const aspectRatios: AspectRatioOption[] = [
  { value: '16:9', label: 'Landscape (16:9)' },
  { value: '9:16', label: 'Portrait (9:16)' },
];

function App() {
  const [uploadedImageFile, setUploadedImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<string>(aspectRatios[0].value);
  const [apiKeySelected, setApiKeySelected] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);

  const checkApiKey = useCallback(async () => {
    if (typeof window.aistudio !== 'undefined' && typeof window.aistudio.hasSelectedApiKey === 'function') {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setApiKeySelected(hasKey);
    } else {
      console.warn('window.aistudio is not available, skipping API key check.');
      // If aistudio is not present, assume an API key will be available via process.env.API_KEY or handle as error later.
      setApiKeySelected(true); // Proceed without explicit check for local development
    }
  }, []);

  useEffect(() => {
    checkApiKey();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleImageSelected = useCallback((file: File | null) => {
    setUploadedImageFile(file);
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    if (file) {
      setImagePreviewUrl(URL.createObjectURL(file));
    } else {
      setImagePreviewUrl(null);
    }
  }, [imagePreviewUrl]);

  const handleSelectAspectRatio = useCallback((ratio: string) => {
    setSelectedAspectRatio(ratio);
  }, []);

  const handleSelectApiKey = async () => {
    setError(null);
    try {
      const success = await ensureApiKeySelected();
      if (success) {
        setApiKeySelected(true);
        // Also re-check the key explicitly in case ensureApiKeySelected doesn't immediately reflect the state
        await checkApiKey();
      }
    } catch (e: any) {
      setError(`Failed to open API key selection: ${e.message}`);
      setApiKeySelected(false);
    }
  };

  const generateVideo = async () => {
    setIsLoading(true);
    setError(null);
    setVideoUrl(null);

    try {
      if (!apiKeySelected && typeof window.aistudio !== 'undefined') {
        // Double check API key and prompt user if not selected
        await handleSelectApiKey();
        if (!(await window.aistudio.hasSelectedApiKey())) {
          setError("API Key not selected. Please select a valid API key from a paid GCP project.");
          setIsLoading(false);
          return;
        }
      }

      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        setError("API_KEY environment variable is not set. Please ensure your environment is configured correctly or select an API key.");
        setIsLoading(false);
        return;
      }

      let imagePayload: { imageBytes: string; mimeType: string } | undefined = undefined;
      if (uploadedImageFile) {
        if (!uploadedImageFile.type.startsWith('image/')) {
          throw new Error('Uploaded file is not a valid image.');
        }
        const base64Image = await fileToBase64(uploadedImageFile);
        imagePayload = {
          imageBytes: base64Image,
          mimeType: uploadedImageFile.type,
        };
      }

      // Prompt for Veo: combine host description and product dialogue
      const prompt = `A video featuring a friendly 24-year-old female host with a warm smile, introducing a super-sized bottle of 'GD Deep Blue Seaweed Hydrating Essence'. She gestures dynamically and professionally, emphasizing the product's benefits. The background is bright, clean, and modern, suitable for a high-quality product commercial. The host speaks clearly: "${PRODUCT_DIALOGUE}"`;

      const generatedVideoBlobUrl = await generateProductVideo(
        {
          // FIX: Removed 'model' property as VeoVideoGenerationConfig does not define it.
          // The model name is consistently used from VEO_MODEL_NAME in veoService.ts.
          prompt: prompt,
          image: imagePayload, // Use imagePayload if available
          config: {
            numberOfVideos: 1,
            resolution: '720p', // Using 720p as a sensible default for 'fast' model, can be 1080p too.
            aspectRatio: selectedAspectRatio as '16:9' | '9:16',
          },
        },
        apiKey
      );
      setVideoUrl(generatedVideoBlobUrl);
    } catch (e: any) {
      console.error("Video generation error:", e);
      if (e.message.includes("Requested entity was not found.")) {
        // This usually indicates an API key issue, prompt re-selection
        setError("API key might be invalid or has insufficient permissions. Please select your API key again from a paid GCP project.");
        setApiKeySelected(false); // Reset API key state
      } else {
        setError(`Failed to generate video: ${e.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Autoplay and loop video once loaded
  useEffect(() => {
    if (videoUrl && videoRef.current) {
      videoRef.current.load(); // Load the new source
      videoRef.current.play().catch(e => console.error("Video autoplay failed:", e));
    }
  }, [videoUrl]);

  return (
    <div className="max-w-4xl w-full bg-white p-8 rounded-lg shadow-xl border border-gray-200">
      <h1 className="text-4xl font-extrabold text-center text-blue-800 mb-6">
        Product Intro Video Generator
      </h1>
      <p className="text-center text-gray-600 mb-8 max-w-2xl mx-auto">
        Generate a short product introduction video featuring a virtual host, your uploaded product image (optional), and a predefined script using the power of Google's Veo video generation model.
      </p>

      {!apiKeySelected && (
        <div className="mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 rounded-md">
          <p className="font-semibold">API Key Required for Veo Models</p>
          <p className="text-sm mt-1">
            To generate videos with Veo, you must select an API key linked to a paid GCP project.
            <a href={BILLING_DOCS_URL} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-1">
              Learn more about billing.
            </a>
          </p>
          <Button onClick={handleSelectApiKey} className="mt-4" variant="primary">
            Select API Key
          </Button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-400 text-red-700 rounded-md">
          <p className="font-semibold">Error:</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      )}

      <div className="space-y-6">
        <ImageUpload
          onImageSelected={handleImageSelected}
          imagePreviewUrl={imagePreviewUrl}
          disabled={isLoading || !apiKeySelected}
        />

        <AspectRatioSelector
          aspectRatios={aspectRatios}
          selectedRatio={selectedAspectRatio}
          onSelectRatio={handleSelectAspectRatio}
          disabled={isLoading || !apiKeySelected}
        />

        <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
          <h3 className="text-lg font-medium text-gray-700 mb-2">Video Dialogue:</h3>
          <p className="text-gray-900 italic">"{PRODUCT_DIALOGUE}"</p>
        </div>

        <Button
          onClick={generateVideo}
          loading={isLoading}
          disabled={!apiKeySelected || isLoading}
          className="w-full"
        >
          {isLoading ? 'Generating Video...' : 'Generate Product Video'}
        </Button>

        {isLoading && (
          <div className="text-center text-blue-600 text-lg mt-4 animate-pulse">
            Video generation can take a few minutes. Please wait...
            <p className="text-sm text-gray-500 mt-2">
              Crafting your perfect product introduction.
            </p>
          </div>
        )}

        {videoUrl && (
          <div className="mt-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 text-center">Generated Video</h2>
            <div className="relative aspect-w-16 aspect-h-9 bg-black rounded-lg overflow-hidden shadow-lg border border-gray-300">
              <video
                ref={videoRef}
                controls
                autoPlay // Start playing as soon as it's ready
                loop // Loop the video
                className="w-full h-full object-contain"
                src={videoUrl}
              >
                Your browser does not support the video tag.
              </video>
            </div>
            <p className="text-center text-sm text-gray-500 mt-2">
              Right-click or long-press the video to save it.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;