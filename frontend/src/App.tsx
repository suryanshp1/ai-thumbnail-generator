import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Sparkles, Check, Loader2, Wand2, Play } from 'lucide-react';
import { HeadshotUploader } from '@/components/HeadshotUploader';
import { PromptEditor } from '@/components/PromptEditor';
import { GenerationProgress } from '@/components/GenerationProgress';
import { useJobStream } from '@/hooks/useJobStream';
import { createJob } from '@/api/client';

type Step = 1 | 2 | 3;

const STEPS = [
  { id: 1, label: 'Headshot', description: 'Upload your photo' },
  { id: 2, label: 'Configure', description: 'Set your topic' },
  { id: 3, label: 'Generate', description: 'Watch it happen' },
];

export default function App() {
  const [step, setStep] = useState<Step>(1);
  const [headshotUrl, setHeadshotUrl] = useState('');
  const [prompt, setPrompt] = useState('');
  const [numThumbnails, setNumThumbnails] = useState(3);
  const [jobId, setJobId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { thumbnails, isComplete, isConnected } = useJobStream(jobId);

  const canProceedStep1 = (headshotUrl?.length || 0) > 0;
  const canProceedStep2 = prompt.trim().length > 0;

  const handleGenerateThumbnails = useCallback(async () => {
    if (!canProceedStep2 || !headshotUrl) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await createJob({ prompt, num_thumbnails: numThumbnails, headshot_url: headshotUrl });
      setJobId(result.job_id);
      setStep(3);
    } catch (err) {
      setSubmitError('Failed to start generation. Please check the backend is running.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  }, [prompt, numThumbnails, headshotUrl, canProceedStep2]);

  const handleReset = () => {
    setStep(1);
    setHeadshotUrl('');
    setPrompt('');
    setNumThumbnails(3);
    setJobId(null);
    setSubmitError(null);
  };

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      {/* Background */}
      <div className="mesh-bg" />

      {/* Main layout */}
      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1100px', margin: '0 auto', padding: '0 1.5rem' }}>
        {/* ── Hero Header ── */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          style={{ padding: '2.5rem 0 3rem', textAlign: 'center' }}
        >
          {/* Logo badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              background: 'var(--gold-dim)', border: '1px solid var(--gold-border)',
              borderRadius: '100px', padding: '0.4rem 1rem', marginBottom: '1.5rem'
            }}
          >
            <Wand2 size={13} style={{ color: 'var(--gold)' }} />
            <span className="label-mono" style={{ color: 'var(--gold)', letterSpacing: '0.12em' }}>
              Powered by GPT-4o
            </span>
          </motion.div>

          <h1 className="display-xl" style={{ marginBottom: '1rem' }}>
            <span className="gradient-text">ThumbnailAI</span>
          </h1>

          <p style={{
            fontFamily: 'DM Mono, monospace', fontSize: '0.95rem',
            color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto',
            lineHeight: 1.6
          }}>
            Generate stunning YouTube thumbnails with your face, in multiple styles — in seconds.
          </p>
        </motion.header>

        {/* ── Step Indicator ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 0, marginBottom: '3rem'
          }}
        >
          {STEPS.map((s, i) => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                <div
                  className={`step-dot ${step === s.id ? 'step-dot-active' : step > s.id ? 'step-dot-completed' : 'step-dot-inactive'}`}
                  style={{ cursor: step > s.id ? 'pointer' : 'default' }}
                  onClick={() => step > s.id && s.id < 3 && setStep(s.id as Step)}
                >
                  {step > s.id ? <Check size={15} /> : s.id}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontFamily: 'Clash Display, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: step === s.id ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                    {s.label}
                  </p>
                  <p className="label-mono" style={{ fontSize: '0.6rem', display: step === s.id ? 'block' : 'none', color: 'var(--text-muted)' }}>
                    {s.description}
                  </p>
                </div>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`step-line ${step > s.id ? 'step-line-active' : ''}`} style={{ width: '80px', margin: '0 0.5rem', marginBottom: '22px' }} />
              )}
            </div>
          ))}
        </motion.div>

        {/* ── Step Content ── */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
            >
              <div className="glass-card" style={{ padding: '2.5rem', maxWidth: '560px', margin: '0 auto' }}>
                <HeadshotUploader
                  onUploaded={(url) => setHeadshotUrl(url)}
                  currentUrl={headshotUrl}
                />

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
                  <button
                    className="btn-primary"
                    disabled={!canProceedStep1}
                    onClick={() => setStep(2)}
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
            >
              <div className="glass-card" style={{ padding: '2.5rem', maxWidth: '640px', margin: '0 auto' }}>
                <PromptEditor
                  prompt={prompt}
                  onPromptChange={setPrompt}
                  numThumbnails={numThumbnails}
                  onNumChange={setNumThumbnails}
                />

                {submitError && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ color: 'var(--rose)', fontSize: '0.8rem', fontFamily: 'DM Mono, monospace', marginTop: '1rem' }}
                  >
                    ⚠ {submitError}
                  </motion.p>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
                  <button className="btn-ghost" onClick={() => setStep(1)}>
                    <ArrowLeft size={14} />
                    Back
                  </button>

                  <button
                    className="btn-primary"
                    disabled={!canProceedStep2 || isSubmitting}
                    onClick={handleGenerateThumbnails}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={15} className="spin-ring" />
                        Starting...
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} />
                        Generate {numThumbnails} Thumbnails
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <GenerationProgress
                thumbnails={thumbnails}
                numRequested={numThumbnails}
                isComplete={isComplete}
                isConnected={isConnected}
              />

              {isComplete && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  style={{ display: 'flex', justifyContent: 'center', marginTop: '2.5rem', gap: '1rem' }}
                >
                  <button className="btn-ghost" onClick={handleReset}>
                    <Play size={14} />
                    Generate New Thumbnails
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          style={{
            textAlign: 'center', padding: '3rem 0 2rem',
            fontFamily: 'DM Mono, monospace', fontSize: '0.65rem',
            color: 'var(--text-muted)', letterSpacing: '0.08em'
          }}
        >
          THUMBNAIL<span style={{ color: 'var(--gold)' }}>AI</span> · Built with GPT-4o Image Generation + ImageKit
        </motion.footer>
      </div>
    </div>
  );
}
