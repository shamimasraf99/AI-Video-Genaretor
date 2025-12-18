import React, { useState, useCallback } from 'react';

interface ImageUploadProps {
  onImageSelected: (file: File | null) => void;
  imagePreviewUrl: string | null;
  label?: string;
  disabled?: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  onImageSelected,
  imagePreviewUrl,
  label = 'Upload Product Image (Optional)',
  disabled = false,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        onImageSelected(file);
      } else {
        alert('Please upload an image file (e.g., JPG, PNG, GIF).');
      }
    } else {
      onImageSelected(null);
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  }, [onImageSelected]);

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  const handleClearImage = () => {
    onImageSelected(null);
    if (inputRef.current) {
      inputRef.current.value = ''; // Clear the input field
    }
  };

  return (
    <div className={`w-full max-w-lg mx-auto ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div
        className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg transition-all duration-200 
          ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'}
          ${disabled ? 'bg-gray-50 border-gray-200' : ''}`}
        onDragEnter={disabled ? undefined : handleDrag}
        onDragLeave={disabled ? undefined : handleDrag}
        onDragOver={disabled ? undefined : handleDrag}
        onDrop={disabled ? undefined : handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files)}
          disabled={disabled}
        />
        {imagePreviewUrl ? (
          <div className="relative w-48 h-48 mb-4 rounded-md overflow-hidden shadow-md">
            <img src={imagePreviewUrl} alt="Preview" className="w-full h-full object-cover" />
            <button
              onClick={handleClearImage}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 text-xs hover:bg-red-600 transition"
              disabled={disabled}
              aria-label="Remove image"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <>
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="mt-2 text-sm text-gray-600">
              <button
                type="button"
                onClick={onButtonClick}
                className="font-medium text-blue-600 hover:text-blue-500 focus:outline-none focus:underline"
                disabled={disabled}
              >
                Upload a file
              </button>
              {' '}or drag and drop
            </p>
            <p className="mt-1 text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
          </>
        )}
      </div>
    </div>
  );
};

export default ImageUpload;