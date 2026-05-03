import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Hash } from 'lucide-react';

interface PromptEditorProps {
  prompt: string;
  onPromptChange: (v: string) => void;
  numThumbnails: number;
  onNumChange: (v: number) => void;
}

const PROMPT_SUGGESTIONS = [
  'How I made $10k in 30 days',
  'I tried every AI tool so you don\'t have to',
  'The framework that changed my life',
  'Why 99% of developers fail at this',
  'Building a SaaS in 48 hours',
  'The truth about passive income',
];

const MAX = 6;
const MIN = 1;

export function PromptEditor({ prompt, onPromptChange, numThumbnails, onNumChange }: PromptEditorProps) {
  const [focused, setFocused] = useState(false);
  const charLimit = 300;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Prompt */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={14} style={{ color: 'var(--gold)' }} />
            <span className="label-mono">Video Topic / Title</span>
          </div>
          <span className="label-mono" style={{ color: prompt.length > charLimit * 0.85 ? 'var(--rose)' : 'var(--text-muted)' }}>
            {prompt.length}/{charLimit}
          </span>
        </div>

        <div style={{ position: 'relative' }}>
          <textarea
            className="input-field"
            style={{
              minHeight: '120px',
              boxShadow: focused ? '0 0 0 3px rgba(245,166,35,0.08)' : 'none',
            }}
            placeholder="Describe your YouTube video topic. Be specific about what makes your content unique..."
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value.slice(0, charLimit))}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
        </div>

        {/* Suggestions */}
        <div style={{ marginTop: '0.75rem' }}>
          <p className="label-mono" style={{ marginBottom: '0.5rem' }}>Quick suggestions</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {PROMPT_SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => onPromptChange(s)}
                style={{
                  padding: '0.3rem 0.65rem',
                  background: prompt === s ? 'var(--gold-dim)' : 'var(--bg-surface-3)',
                  border: `1px solid ${prompt === s ? 'var(--gold-border)' : 'var(--border)'}`,
                  borderRadius: '100px',
                  color: prompt === s ? 'var(--gold)' : 'var(--text-secondary)',
                  fontSize: '0.7rem',
                  fontFamily: 'DM Mono, monospace',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Thumbnail count */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Hash size={14} style={{ color: 'var(--gold)' }} />
            <span className="label-mono">Thumbnails to Generate</span>
          </div>
          <motion.span
            key={numThumbnails}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{
              fontFamily: 'Clash Display, sans-serif',
              fontSize: '1.5rem',
              fontWeight: 700,
              color: 'var(--gold)',
            }}
          >
            {numThumbnails}
          </motion.span>
        </div>

        <input
          type="range"
          className="num-slider"
          min={MIN}
          max={MAX}
          value={numThumbnails}
          onChange={(e) => onNumChange(parseInt(e.target.value))}
          style={{
            background: `linear-gradient(to right, var(--gold) 0%, var(--gold) ${((numThumbnails - MIN) / (MAX - MIN)) * 100}%, var(--bg-surface-3) ${((numThumbnails - MIN) / (MAX - MIN)) * 100}%, var(--bg-surface-3) 100%)`,
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
          {Array.from({ length: MAX }, (_, i) => i + 1).map((n) => (
            <span
              key={n}
              className="label-mono"
              style={{ color: n === numThumbnails ? 'var(--gold)' : 'var(--text-muted)', cursor: 'pointer' }}
              onClick={() => onNumChange(n)}
            >
              {n}
            </span>
          ))}
        </div>

        <p className="label-mono" style={{ marginTop: '0.75rem', color: 'var(--text-muted)' }}>
          Styles: {['bold_dramatic', 'clean_minimal', 'vibrant_energetic', 'cinematic_dramatic', 'modern_tech', 'professional_corporate'].slice(0, numThumbnails).join(' · ')}
        </p>
      </div>
    </div>
  );
}
