import React, { useCallback, useState } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  onImageSelected: (file: File) => void;
}

export default function ImageUpload({ onImageSelected }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      onImageSelected(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      onImageSelected(files[0]);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative group cursor-pointer
        border-2 border-dashed rounded-2xl p-12
        flex flex-col items-center justify-center gap-4
        transition-all duration-300
        ${isDragging 
          ? 'border-emerald-500 bg-emerald-500/5' 
          : 'border-zinc-200 hover:border-emerald-400 hover:bg-zinc-50'}
      `}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="absolute inset-0 opacity-0 cursor-pointer"
      />
      
      <div className={`
        p-4 rounded-full transition-transform duration-300
        ${isDragging ? 'scale-110 bg-emerald-100 text-emerald-600' : 'bg-zinc-100 text-zinc-400 group-hover:bg-emerald-50 group-hover:text-emerald-500'}
      `}>
        <Upload size={32} />
      </div>

      <div className="text-center">
        <p className="text-lg font-semibold text-zinc-900">
          Click or drag to upload
        </p>
        <p className="text-sm text-zinc-500 mt-1">
          PNG, JPG or GIF up to 10MB
        </p>
      </div>
    </div>
  );
}
