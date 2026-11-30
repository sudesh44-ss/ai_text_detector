'use client';

import React, { useState } from 'react';
import WordCounter from '@/components/WordCounter';
import FileUpload from '@/components/FileUpload';
import ResultsDashboard from '@/components/ResultsDashboard';
import { detectText } from '@/services/api';
import { DetectionResponse, FileExtractResponse } from '@/types/detection';
import { Play, RotateCcw, AlertCircle, FileText, Sparkles, BookOpen } from 'lucide-react';

const SAMPLE_AI_TEXT = (
  "Furthermore, it is important to consider the multifaceted nature of automated technological integration. " +
  "Machine learning architectures play a crucial role in modern industrial ecosystems. " +
  "Consequently, empirical observations underscore the necessity of rigorous evaluation paradigms. " +
  "In addition, organizations must delve into emerging frameworks to ensure optimal performance and operational agility. " +
  "Ultimately, these methodologies serve as a testament to the synergistic potential of algorithmic computation."
);

const SAMPLE_HUMAN_ACADEMIC_TEXT = (
  "In this study, we investigated the asymptotic convergence properties of stochastic gradient descent " +
  "under non-convex optimization constraints. Building upon the foundational framework proposed by Robbins and Monro (1951), " +
  "our empirical analysis establishes that under mild Lipschitz continuity assumptions, the variance of the gradient estimator " +
  "remains bounded by sigma^2 / K. The empirical validation depicted in Figure 3 corroborates the theoretical upper bound."
);

const SAMPLE_HUMAN_ESSAY_TEXT = (
  "I remember the winter of 2012 quite vividly. The heating in our drafty apartment had failed again, " +
  "and we huddled around an old ceramic radiator with mugs of lukewarm tea. My roommate was furiously typing " +
  "away at his master's thesis, grumbling whenever the Wi-Fi router clicked off. It wasn't glamorous, but " +
  "looking back, that tiny kitchen was where some of my favorite memories took shape."
);

export default function DetectorPage() {
  const [inputText, setInputText] = useState<string>('');
  const [activeMode, setActiveMode] = useState<'text' | 'file'>('text');
  const [uploadedFile, setUploadedFile] = useState<FileExtractResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentStage, setCurrentStage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<DetectionResponse | null>(null);

  // Exact word count matching backend regex
  const wordCount = inputText.trim() ? (inputText.trim().match(/\b[\w'-]+\b/g) || []).length : 0;
  const isOverLimit = wordCount > 30000;

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    if (activeMode !== 'text') {
      setActiveMode('text');
      setUploadedFile(null);
    }
    setErrorMessage(null);
  };

  const handleFileExtracted = (fileData: FileExtractResponse | null) => {
    if (fileData) {
      setUploadedFile(fileData);
      setInputText(fileData.text);
      setActiveMode('file');
      setErrorMessage(null);
    } else {
      setUploadedFile(null);
      if (activeMode === 'file') {
        setInputText('');
      }
    }
  };

  const handleAnalyze = async () => {
    const textToAnalyze = inputText.trim();
    if (!textToAnalyze) {
      setErrorMessage('Please enter text or upload a document before running analysis.');
      return;
    }

    if (isOverLimit) {
      setErrorMessage(`Word count (${wordCount.toLocaleString()}) exceeds the 30,000-word maximum limit.`);
      return;
    }

    if (wordCount < 5) {
      setErrorMessage('Please provide at least 5 words for a meaningful detection evaluation.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setResult(null);

    try {
      setCurrentStage('Validating text and segmenting offsets...');
      await new Promise(r => setTimeout(r, 150));
      setCurrentStage('Extracting statistical burstiness and lexical diversity...');
      await new Promise(r => setTimeout(r, 150));
      setCurrentStage('Evaluating neural chunk predictions and syntax patterns...');
      
      const detectionData = await detectText(textToAnalyze);
      setCurrentStage('Finalizing score fusion and reliability assessments...');
      setResult(detectionData);
    } catch (err: any) {
      setErrorMessage(err.message || 'Detection failed. Please verify API connection.');
    } finally {
      setIsLoading(false);
      setCurrentStage('');
    }
  };

  const handleReset = () => {
    setInputText('');
    setUploadedFile(null);
    setActiveMode('text');
    setResult(null);
    setErrorMessage(null);
  };

  return (
    <div className="container" style={{ paddingBottom: '3rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
          AI Text Detection Studio
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '640px', margin: '0 auto' }}>
          Analyze text or upload documents up to <strong>30,000 words</strong>.
          Every score reflects empirical neural inference, sentence burstiness, and discourse structure.
        </p>
      </div>

      {/* Main Analysis Input Card */}
      <div className="card" style={{ padding: '2rem' }}>
        {/* Mode Selector & Quick Fill Samples */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.25rem',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '1rem'
        }}>
          {/* Mutual Exclusivity Mode Indicator */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => { setActiveMode('text'); setUploadedFile(null); }}
              className={`btn ${activeMode === 'text' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}
            >
              Direct Text Input
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('file')}
              className={`btn ${activeMode === 'file' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}
            >
              File Upload (PDF/DOCX/TXT)
            </button>
          </div>

          {/* Quick-Load Samples */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Load Test Sample:</span>
            <button
              type="button"
              onClick={() => { setInputText(SAMPLE_AI_TEXT); setActiveMode('text'); setUploadedFile(null); }}
              className="btn btn-secondary"
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
            >
              <Sparkles size={13} /> AI Essay
            </button>
            <button
              type="button"
              onClick={() => { setInputText(SAMPLE_HUMAN_ACADEMIC_TEXT); setActiveMode('text'); setUploadedFile(null); }}
              className="btn btn-secondary"
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
            >
              <BookOpen size={13} /> Human Academic
            </button>
            <button
              type="button"
              onClick={() => { setInputText(SAMPLE_HUMAN_ESSAY_TEXT); setActiveMode('text'); setUploadedFile(null); }}
              className="btn btn-secondary"
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
            >
              <FileText size={13} /> Human Narrative
            </button>
          </div>
        </div>

        {/* Input Views based on Active Mode */}
        {activeMode === 'file' && (
          <div style={{ marginBottom: '1.5rem' }}>
            <FileUpload
              onFileExtracted={handleFileExtracted}
              disabled={isLoading}
            />
          </div>
        )}

        {/* Text Area for Typing or Previewing Extracted Content */}
        <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
          <textarea
            value={inputText}
            onChange={handleTextChange}
            placeholder="Paste or type text to evaluate (up to 30,000 words)..."
            rows={10}
            disabled={isLoading}
            style={{
              width: '100%',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              border: `1px solid ${isOverLimit ? 'var(--color-red)' : 'var(--border-color)'}`,
              borderRadius: 'var(--radius-md)',
              padding: '1.25rem',
              fontSize: '0.98rem',
              lineHeight: 1.6,
              resize: 'vertical',
              outline: 'none',
              fontFamily: 'var(--font-family)',
              transition: 'border-color var(--transition-fast)',
            }}
          />
        </div>

        {/* Word Counter Component */}
        <div style={{ marginBottom: '1.5rem' }}>
          <WordCounter currentWords={wordCount} maxWords={30000} />
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={isLoading || (!inputText && !uploadedFile)}
          >
            <RotateCcw size={16} /> Reset
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleAnalyze}
            disabled={isLoading || !inputText.trim() || isOverLimit}
            style={{ padding: '0.85rem 2.2rem', fontSize: '1rem' }}
          >
            {isLoading ? (
              <span>Analyzing...</span>
            ) : (
              <>
                <Play size={18} /> Analyze Text
              </>
            )}
          </button>
        </div>

        {/* Real Loading State Stages */}
        {isLoading && (
          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            backgroundColor: 'rgba(56, 189, 248, 0.08)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center'
          }}>
            <div style={{ color: 'var(--color-lightblue)', fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.25rem' }}>
              {currentStage || 'Running AI Detection Pipeline...'}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Executing neural inference, sentence segmentation, and statistical dispersion checks.
            </span>
          </div>
        )}

        {/* Error Notification */}
        {errorMessage && (
          <div style={{
            marginTop: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            color: 'var(--color-red)',
            fontSize: '0.9rem'
          }}>
            <AlertCircle size={20} style={{ flexShrink: 0 }} />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Results Dashboard Component */}
      {result && (
        <ResultsDashboard result={result} rawText={inputText} />
      )}
    </div>
  );
}
