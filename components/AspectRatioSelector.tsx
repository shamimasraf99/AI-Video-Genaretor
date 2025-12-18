import React from 'react';
import { AspectRatioOption } from '../types';

interface AspectRatioSelectorProps {
  aspectRatios: AspectRatioOption[];
  selectedRatio: string;
  onSelectRatio: (ratio: string) => void;
  disabled?: boolean;
}

const AspectRatioSelector: React.FC<AspectRatioSelectorProps> = ({
  aspectRatios,
  selectedRatio,
  onSelectRatio,
  disabled = false,
}) => {
  return (
    <div className={`w-full max-w-lg mx-auto ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Select Aspect Ratio
      </label>
      <div className="flex space-x-4">
        {aspectRatios.map((ratio) => (
          <div key={ratio.value} className="flex items-center">
            <input
              id={`aspect-ratio-${ratio.value}`}
              name="aspect-ratio"
              type="radio"
              value={ratio.value}
              checked={selectedRatio === ratio.value}
              onChange={(e) => onSelectRatio(e.target.value)}
              className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"
              disabled={disabled}
            />
            <label
              htmlFor={`aspect-ratio-${ratio.value}`}
              className={`ml-2 block text-sm font-medium text-gray-700 ${disabled ? 'text-gray-500' : ''}`}
            >
              {ratio.label}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AspectRatioSelector;