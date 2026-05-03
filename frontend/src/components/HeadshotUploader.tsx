import { useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Camera, Loader2 } from 'lucide-react';
import { uploadHeadshot } from '@/api/client';

interface HeadshotUploaderProps {
  onUploaded: (url: string) => void;
  currentUrl?: string;
}

export function HeadshotUploader({ onUploaded, currentUrl }: HeadshotUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl || null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, WebP)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB');
      return;
    }

    setError(null);
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setIsUploading(true);

    try {
      const result = await uploadHeadshot(file);
      onUploaded(result.url);
    } catch (err) {
      setError('Upload failed. Please try again.');
      setPreview(null);
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  }, [onUploaded]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Camera size={14} style={{ color: 'var(--gold)' }} />
        <span className="label-mono">Your Headshot</span>
      </div>

      <div
        className={`drop-zone ${isDragging ? 'dragging' : ''}`}
        style={{ padding: preview ? '0' : '3rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden', minHeight: '200px' }}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => !isUploading && inputRef.current?.click()}
      >
        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              style={{ position: 'relative', width: '100%', height: '200px' }}
            >
              <img
                src={preview}
                alt="Headshot preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
              />
              {/* Overlay gradient */}
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to bottom, transparent 50%, rgba(8,10,15,0.8) 100%)'
              }} />

              {/* Status badge */}
              {isUploading ? (
                <div style={{
                  position: 'absolute', bottom: '1rem', left: '50%', transform: 'translateX(-50%)',
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  background: 'rgba(0,212,255,0.15)', border: '1px solid rgba(0,212,255,0.3)',
                  borderRadius: '100px', padding: '0.35rem 0.875rem'
                }}>
                  <Loader2 size={12} className="spin-ring" style={{ color: 'var(--cyan)' }} />
                  <span className="label-mono" style={{ color: 'var(--cyan)', letterSpacing: '0.1em' }}>Uploading...</span>
                </div>
              ) : (
                <div style={{
                  position: 'absolute', bottom: '1rem', left: '50%', transform: 'translateX(-50%)',
                  display: 'flex', alignItems: 'center', gap: '0.5rem'
                }}>
                  <div style={{
                    background: 'rgba(52,211,153,0.15)', border: '1px solid rgba(52,211,153,0.3)',
                    borderRadius: '100px', padding: '0.35rem 0.875rem',
                    display: 'flex', alignItems: 'center', gap: '0.4rem'
                  }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#34D399' }} />
                    <span className="label-mono" style={{ color: '#34D399' }}>Uploaded</span>
                  </div>
                  <button
                    className="btn-ghost"
                    style={{ padding: '0.3rem 0.5rem', borderRadius: '8px' }}
                    onClick={(e) => { e.stopPropagation(); setPreview(null); onUploaded(''); }}
                  >
                    <X size={12} />
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}
            >
              <div style={{
                width: '56px', height: '56px', borderRadius: '50%',
                background: 'var(--gold-dim)', border: '1px solid var(--gold-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Upload size={22} style={{ color: 'var(--gold)' }} />
              </div>
              <div>
                <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', fontFamily: 'Clash Display, sans-serif', fontWeight: 600 }}>
                  Drop your headshot here
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem', fontFamily: 'DM Mono, monospace' }}>
                  or click to browse · JPG, PNG, WebP · max 10MB
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={onInputChange}
        />
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ color: 'var(--rose)', fontSize: '0.75rem', fontFamily: 'DM Mono, monospace' }}
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}
