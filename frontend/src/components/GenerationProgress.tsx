import { motion } from 'framer-motion';
import type { ThumbnailResponse } from '@/types/api';
import { ThumbnailCard, ThumbnailSkeleton } from './ThumbnailCard';
import { Zap } from 'lucide-react';

interface GenerationProgressProps {
  thumbnails: ThumbnailResponse[];
  numRequested: number;
  isComplete: boolean;
  isConnected: boolean;
}

export function GenerationProgress({ thumbnails, numRequested, isComplete, isConnected }: GenerationProgressProps) {
  const uploadedCount = thumbnails.filter(t => t.status === 'uploaded').length;
  const failedCount = thumbnails.filter(t => t.status === 'failed').length;
  const doneCount = uploadedCount + failedCount;
  const progress = numRequested > 0 ? (doneCount / numRequested) * 100 : 0;

  // Build display list: real thumbnails + placeholders for pending ones
  const displayItems: Array<ThumbnailResponse | null> = [
    ...thumbnails,
    ...Array(Math.max(0, numRequested - thumbnails.length)).fill(null),
  ].slice(0, numRequested);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header stats */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {isConnected && !isComplete && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div className="pulse-dot" />
              <span className="label-mono" style={{ color: 'var(--cyan)' }}>Live generation</span>
            </div>
          )}
          {isComplete && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Zap size={14} style={{ color: 'var(--gold)' }} />
              <span className="label-mono" style={{ color: 'var(--gold)' }}>Generation Complete</span>
            </div>
          )}
        </div>
        <span className="label-mono">
          <span style={{ color: 'var(--gold)', fontFamily: 'Clash Display, sans-serif', fontSize: '1.1rem', fontWeight: 600 }}>{doneCount}</span>
          <span style={{ color: 'var(--text-muted)' }}> / {numRequested}</span>
        </span>
      </div>

      {/* Progress bar */}
      <div>
        <div className="progress-track">
          <motion.div
            className="progress-fill"
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
          <span className="label-mono">{uploadedCount} ready · {failedCount} failed · {numRequested - doneCount} pending</span>
          <span className="label-mono" style={{ color: 'var(--gold)' }}>{Math.round(progress)}%</span>
        </div>
      </div>

      {/* Thumbnail grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '1.25rem',
      }}>
        {displayItems.map((item, i) =>
          item ? (
            <ThumbnailCard key={item.id} thumbnail={item} index={i} />
          ) : (
            <ThumbnailSkeleton key={`skeleton-${i}`} index={i} />
          )
        )}
      </div>
    </div>
  );
}
