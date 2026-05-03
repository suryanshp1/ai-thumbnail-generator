import { useState, useEffect, useCallback, useRef } from 'react';
import { getJobStreamUrl } from '@/api/client';
import type { ThumbnailResponse, SSEThumbnailEvent, SSEJobEvent } from '@/types/api';

export type JobStreamState = {
  thumbnails: ThumbnailResponse[];
  isComplete: boolean;
  isConnected: boolean;
  error: string | null;
};

export function useJobStream(jobId: string | null) {
  const [state, setState] = useState<JobStreamState>({
    thumbnails: [],
    isComplete: false,
    isConnected: false,
    error: null,
  });

  const esRef = useRef<EventSource | null>(null);

  const addOrUpdateThumbnail = useCallback((thumbnail: ThumbnailResponse) => {
    setState(prev => {
      const exists = prev.thumbnails.find(t => t.id === thumbnail.id);
      if (exists) {
        return {
          ...prev,
          thumbnails: prev.thumbnails.map(t => t.id === thumbnail.id ? thumbnail : t),
        };
      }
      return { ...prev, thumbnails: [...prev.thumbnails, thumbnail] };
    });
  }, []);

  useEffect(() => {
    if (!jobId) return;

    const url = getJobStreamUrl(jobId);
    const es = new EventSource(url);
    esRef.current = es;

    setState(prev => ({ ...prev, isConnected: true, error: null }));

    es.addEventListener('thumbnail_uploaded', (e: MessageEvent) => {
      const data: SSEThumbnailEvent = JSON.parse(e.data);
      addOrUpdateThumbnail({
        id: data.thumbnail_id,
        style_name: data.style_name,
        status: 'uploaded',
        imagekit_url: data.imagekit_url,
        variants: data.variants,
      });
    });

    es.addEventListener('thumbnail_failed', (e: MessageEvent) => {
      const data: SSEThumbnailEvent = JSON.parse(e.data);
      addOrUpdateThumbnail({
        id: data.thumbnail_id,
        style_name: data.style_name,
        status: 'failed',
        error_message: data.error,
      });
    });

    es.addEventListener('job completed', (e: MessageEvent) => {
      const data: SSEJobEvent = JSON.parse(e.data);
      console.log('Job completed:', data);
      setState(prev => ({ ...prev, isComplete: true, isConnected: false }));
      es.close();
    });

    es.addEventListener('error', (_e: Event) => {
      const err = _e as MessageEvent;
      try {
        const data = JSON.parse(err.data || '{}');
        setState(prev => ({ ...prev, error: data.error || 'Stream error', isConnected: false }));
      } catch {
        // Connection closed naturally
        setState(prev => ({ ...prev, isConnected: false }));
      }
      es.close();
    });

    return () => {
      es.close();
      esRef.current = null;
    };
  }, [jobId, addOrUpdateThumbnail]);

  return state;
}
