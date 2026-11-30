'use client';

import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, Trash2, RefreshCw, AlertCircle } from 'lucide-react';
import { extractFile } from '@/services/api';
import { FileExtractResponse } from '@/types/detection';

interface FileUploadProps {
  onFileExtracted: (result: FileExtractResponse | null) => void;
  disabled?: boolean;
}

export default function FileUpload({ onFileExtracted, disabled = false }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extractedData, setExtractedData] = useState<FileExtractResponse | null>(null);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    // Validate single file format
    const validExtensions = ['.pdf', '.docx', '.txt'];
    const fileName = file.name.toLowerCase();
    const isValid = validExtensions.some(ext => fileName.endsWith(ext));

    if (!isValid) {
      setErrorMessage('Unsupported format. Only PDF (.pdf), DOCX (.docx), and TXT (.txt) files are accepted.');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage('File size exceeds the 25 MB limit.');
      return;
    }

    setSelectedFile(file);
    setErrorMessage(null);
    setIsExtracting(true);

    try {
      const result = await extractFile(file);
      setExtractedData(result);
      onFileExtracted(result);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to extract text from the uploaded file.');
      onFileExtracted(null);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      if (e.dataTransfer.files.length > 1) {
        setErrorMessage('Only one file can be analyzed at a time.');
        return;
      }
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setExtractedData(null);
    setErrorMessage(null);
    onFileExtracted(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{ width: '100%' }}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
        accept=".pdf,.docx,.txt"
        style={{ display: 'none' }}
        disabled={disabled}
      />

      {!selectedFile ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${isDragging ? 'var(--color-lightblue)' : 'var(--border-color)'}`,
            borderRadius: 'var(--radius-lg)',
            padding: '2.5rem 1.5rem',
            textAlign: 'center',
            backgroundColor: isDragging ? 'rgba(56, 189, 248, 0.05)' : 'rgba(26, 34, 52, 0.4)',
            cursor: disabled ? 'not-allowed' : 'pointer',
            transition: 'border-color var(--transition-fast), background-color var(--transition-fast)',
            opacity: disabled ? 0.6 : 1,
          }}
        >
          <UploadCloud
            size={40}
            style={{ color: isDragging ? 'var(--color-lightblue)' : 'var(--text-muted)', marginBottom: '0.75rem' }}
          />
          <h4 style={{ color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            Click or drag a document here
          </h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Supported formats: <strong>PDF</strong>, <strong>DOCX</strong>, and <strong>TXT</strong> (Max 25 MB)
          </p>
          <span style={{
            display: 'inline-block',
            marginTop: '0.75rem',
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)'
          }}>
            Strict 1 file per analysis • Max 30,000 words extracted
          </span>
        </div>
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                backgroundColor: 'rgba(56, 189, 248, 0.15)',
                color: 'var(--color-lightblue)',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)'
              }}>
                <FileText size={24} />
              </div>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{selectedFile.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {(selectedFile.size / 1024).toFixed(1)} KB • {selectedFile.name.split('.').pop()?.toUpperCase()}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={isExtracting}
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
              >
                <RefreshCw size={14} /> Replace
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClear}
                disabled={isExtracting}
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', color: 'var(--color-red)' }}
              >
                <Trash2 size={14} /> Remove
              </button>
            </div>
          </div>

          {isExtracting && (
            <div style={{ fontSize: '0.85rem', color: 'var(--color-lightblue)' }}>
              Extracting document text and calculating word count...
            </div>
          )}

          {extractedData && (
            <div style={{
              backgroundColor: 'rgba(34, 197, 94, 0.1)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.6rem 0.9rem',
              fontSize: '0.85rem',
              color: 'var(--color-green)'
            }}>
              ✓ Successfully extracted <strong>{extractedData.word_count.toLocaleString()}</strong> words from document.
            </div>
          )}
        </div>
      )}

      {errorMessage && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          color: 'var(--color-red)',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.25)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.6rem 0.9rem',
          fontSize: '0.85rem',
          marginTop: '0.75rem'
        }}>
          <AlertCircle size={16} />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
