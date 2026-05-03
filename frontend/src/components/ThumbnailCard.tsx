import { motion, AnimatePresence } from 'framer-motion';
import { Download, ExternalLink, AlertTriangle, Image } from 'lucide-react';
import type { ThumbnailResponse } from '@/types/api';
import { STYLE_META } from '@/types/api';

interface ThumbnailCardProps {
  thumbnail: ThumbnailResponse;
  index: number;
}

export function ThumbnailCard({ thumbnail, index }: ThumbnailCardProps) {
  const meta = STYLE_META[thumbnail.style_name as keyof typeof STYLE_META];
  const displayUrl = thumbnail.imagekit_url || null;

  const handleDownload = async () => {
    if (!displayUrl) return;
    try {
      const response = await fetch(displayUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `thumbnail-${thumbnail.style_name}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      window.open(displayUrl, '_blank');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.34, 1.56, 0.64, 1] }}
      className="thumb-card"
    >
      {/* Style badge */}
      <div style={{
        position: 'absolute', top: '0.75rem', left: '0.75rem', zIndex: 10,
        background: 'rgba(8,10,15,0.85)', backdropFilter: 'blur(10px)',
        border: `1px solid ${meta?.color ? `${meta.color}30` : 'var(--border)'}`,
        borderRadius: '100px', padding: '0.25rem 0.65rem',
        display: 'flex', alignItems: 'center', gap: '0.4rem'
      }}>
        <span style={{ fontSize: '0.7rem' }}>{meta?.icon}</span>
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.6rem', color: meta?.color || 'var(--text-secondary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {meta?.label || thumbnail.style_name}
        </span>
      </div>

      {/* Image or skeleton/error */}
      {thumbnail.status === 'uploaded' && displayUrl ? (
        <>
          <img
            src={displayUrl}
            alt={`${thumbnail.style_name} thumbnail`}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div className="thumb-card-overlay" />
          <div className="thumb-card-actions">
            <button
              className="btn-primary"
              style={{ padding: '0.5rem 0.875rem', fontSize: '0.75rem' }}
              onClick={handleDownload}
            >
              <Download size={13} />
              Download
            </button>
            <button
              className="btn-ghost"
              style={{ padding: '0.5rem 0.65rem' }}
              onClick={() => window.open(displayUrl, '_blank')}
            >
              <ExternalLink size={13} />
            </button>
          </div>
        </>
      ) : thumbnail.status === 'failed' ? (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          height: '100%', gap: '0.75rem', padding: '1.5rem'
        }}>
          <AlertTriangle size={28} style={{ color: 'var(--rose)', opacity: 0.7 }} />
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontFamily: 'Clash Display, sans-serif', fontSize: '0.85rem', color: 'var(--rose)' }}>Generation Failed</p>
            <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              {thumbnail.error_message?.slice(0, 80) || 'Unknown error'}
            </p>
          </div>
        </div>
      ) : (
        /* Skeleton generating state */
        <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
          <div className="skeleton" style={{ width: '100%', height: '100%', borderRadius: 0 }} />
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: '0.75rem'
          }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '50%',
              border: '2px solid var(--bg-surface-3)',
              borderTopColor: 'var(--cyan)',
              animation: 'spin-ring 1.2s linear infinite'
            }} />
            <span className="label-mono" style={{ color: 'var(--cyan)' }}>
              {thumbnail.status === 'generating' ? 'Generating...' : 'Queued'}
            </span>
          </div>
        </div>
      )}

      {/* Index number */}
      <div style={{
        position: 'absolute', top: '0.75rem', right: '0.75rem', zIndex: 10,
        width: '24px', height: '24px', borderRadius: '50%',
        background: 'rgba(8,10,15,0.7)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: 'var(--text-muted)'
      }}>
        {index + 1}
      </div>
    </motion.div>
  );
}

interface ThumbnailSkeletonProps {
  index: number;
}

export function ThumbnailSkeleton({ index }: ThumbnailSkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.05 }}
      style={{
        aspectRatio: '16/9',
        borderRadius: '12px',
        overflow: 'hidden',
        border: '1px solid var(--border)',
        position: 'relative'
      }}
    >
      <div className="skeleton" style={{ width: '100%', height: '100%', borderRadius: 0 }} />
      <div style={{
        position: 'absolute', inset: 0, display: 'flex',
        alignItems: 'center', justifyContent: 'center'
      }}>
        <Image size={28} style={{ color: 'var(--text-muted)', opacity: 0.4 }} />
      </div>
    </motion.div>
  );
}
