/**
 * File Upload Component - SAMI-AEC Light Theme
 * Drag-and-drop file upload with validation
 */

import React, { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface FileUploadProps {
  label: string;
  labelAr: string;
  description: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  accept: string;
  icon: React.ReactNode;
  error?: string;
}

export default function FileUpload({
  label,
  labelAr,
  description,
  file,
  onFileChange,
  accept,
  icon,
  error,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) {
        validateAndSetFile(droppedFile);
      }
    },
    [onFileChange]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) {
        validateAndSetFile(selectedFile);
      }
    },
    [onFileChange]
  );

  const validateAndSetFile = (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension !== 'pdf' && extension !== 'docx') {
      return;
    }
    onFileChange(file);
  };

  const removeFile = useCallback(() => {
    onFileChange(null);
  }, [onFileChange]);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <label className="text-lg font-semibold text-[#1a3a5c] flex items-center gap-2">
          {icon}
          {label}
        </label>
        {labelAr && <span className="text-sm text-[#4a8c2a]/70">{labelAr}</span>}
      </div>

      <motion.div
        className={`
          relative border-2 border-dashed rounded-xl p-8
          transition-all duration-300 cursor-pointer
          ${isDragging ? 'border-[#4a8c2a] bg-[#4a8c2a]/5' : 'border-[#c0d0c0] bg-[#f8faf8]'}
          ${error ? 'border-red-400' : ''}
          ${file ? 'border-[#4a8c2a] bg-[#4a8c2a]/5' : ''}
          hover:border-[#4a8c2a]/60 hover:bg-[#4a8c2a]/5
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <input
          type="file"
          accept={accept}
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />

        <AnimatePresence mode="wait">
          {file ? (
            <motion.div
              key="file"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-[#4a8c2a]/10 flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#4a8c2a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-[#1a3a5c] font-medium truncate max-w-[200px]">{file.name}</p>
                  <p className="text-sm text-[#4a8c2a]">{formatFileSize(file.size)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile();
                }}
                className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-[#4a8c2a]/10 flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-[#4a8c2a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p className="text-[#1a3a5c] font-medium mb-1">{description}</p>
              <p className="text-sm text-[#5a6a7a]">PDF or DOCX (max 20MB)</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 text-sm text-red-500"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}
