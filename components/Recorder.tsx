'use client';

import React, { useState, useRef } from 'react';

interface Summary {
    summary: string;
    decisions: string[];
    action_items: { task: string; pic?: string }[];
    project_progress: string;
}

export default function Recorder() {
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [duration, setDuration] = useState(0);
    const [result, setResult] = useState<{ transcript: string; summary: Summary } | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const mediaRecorder = useRef<MediaRecorder | null>(null);
    const audioChunks = useRef<Blob[]>([]);
    const timerInterval = useRef<NodeJS.Timeout | null>(null);
    const startTime = useRef<number>(0);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
                ? 'audio/webm;codecs=opus'
                : 'audio/ogg;codecs=opus';

            mediaRecorder.current = new MediaRecorder(stream, { mimeType });
            audioChunks.current = [];

            mediaRecorder.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunks.current.push(event.data);
                }
            };

            mediaRecorder.current.onstop = async () => {
                const blob = new Blob(audioChunks.current, { type: mediaRecorder.current?.mimeType || 'audio/wav' });
                await processAudio(blob);
            };

            mediaRecorder.current.start();
            setIsRecording(true);
            setDuration(0);
            setResult(null);
            setErrorMessage(null);
            startTime.current = Date.now();

            timerInterval.current = setInterval(() => {
                const elapsed = Math.floor((Date.now() - startTime.current) / 1000);
                setDuration(elapsed);
            }, 100);

        } catch (err) {
            console.error('Error accessing microphone:', err);
            alert('Akses mikrofon ditolak atau tidak tersedia.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorder.current && isRecording) {
            mediaRecorder.current.stop();
            mediaRecorder.current.stream.getTracks().forEach(track => track.stop());
            setIsRecording(false);
            if (timerInterval.current) clearInterval(timerInterval.current);
        }
    };

    const processAudio = async (blob: Blob) => {
        setIsProcessing(true);
        const formData = new FormData();
        formData.append('audio', blob, 'recording.wav');

        try {
            const response = await fetch('/api/process-audio', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Server error (${response.status})`);
            }

            const data = await response.json();
            setResult(data);
        } catch (err: any) {
            console.error('Processing error:', err);
            setErrorMessage(err.message || 'Terjadi kesalahan saat memproses rekaman.');
        } finally {
            setIsProcessing(false);
        }
    };

    const formatDuration = (sec: number) => {
        const mins = Math.floor(sec / 60);
        const secs = sec % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    if (result) {
        return (
            <div className="glass animate-fade-in" style={{ padding: '2rem', width: '100%', maxWidth: '800px' }}>
                <h2 className="gradient-text" style={{ marginBottom: '1.5rem' }}>Hasil Notulen AI</h2>

                <div style={{ display: 'grid', gap: '2rem' }}>
                    <section>
                        <h3 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>📝 Ringkasan</h3>
                        <p>{result.summary.summary}</p>
                    </section>

                    <section>
                        <h3 style={{ color: 'var(--accent)', marginBottom: '0.5rem' }}>✅ Keputusan</h3>
                        <ul style={{ paddingLeft: '1.2rem' }}>
                            {result.summary.decisions.map((d, i) => <li key={i}>{d}</li>)}
                        </ul>
                    </section>

                    <section>
                        <h3 style={{ color: '#10b981', marginBottom: '0.5rem' }}>🚀 Action Items</h3>
                        <ul style={{ paddingLeft: '1.2rem' }}>
                            {result.summary.action_items.map((item, i) => (
                                <li key={i}>
                                    <strong>{item.task}</strong> {item.pic ? `(PIC: ${item.pic})` : ''}
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
                        <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Transkrip Lengkap:</h4>
                        <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)', maxHeight: '200px', overflowY: 'auto' }}>
                            {result.transcript}
                        </p>
                    </section>
                </div >

                <button className="btn-primary" style={{ marginTop: '2rem', width: '100%' }} onClick={() => setResult(null)}>
                    Mulai Rekaman Baru
                </button>
            </div >
        );
    }

    return (
        <div className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
            {isProcessing ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                    <div className="spinner" />
                    <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Menganalisis percakapan dengan AI...</p>
                </div>
            ) : (
                <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div className={`record-indicator ${isRecording ? 'active' : ''}`} />
                        <span style={{ fontSize: '2rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                            {formatDuration(duration)}
                        </span>
                    </div>

                    <div style={{ position: 'relative', width: '200px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div className="visualizer-mock">
                            {Array.from({ length: 15 }).map((_, i) => (
                                <div
                                    key={i}
                                    className={`bar ${isRecording ? 'animate' : ''}`}
                                    style={{ height: isRecording ? `${Math.random() * 60 + 20}%` : '4px', transition: 'height 0.15s ease' }}
                                />
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={isRecording ? stopRecording : startRecording}
                        className={isRecording ? 'btn-stop' : 'btn-primary'}
                        style={{ width: '100%', maxWidth: '200px' }}
                    >
                        {isRecording ? 'Berhenti Rekam' : 'Mulai Rekaman'}
                    </button>

                    {errorMessage && (
                        <div style={{ marginTop: '1rem', color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.9rem', textAlign: 'center', width: '100%', maxWidth: '300px' }}>
                            ⚠️ {errorMessage}
                        </div>
                    )}
                </>
            )}

            <style jsx>{`
        .record-indicator {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #475569;
        }
        .record-indicator.active {
          background: #ef4444;
          box-shadow: 0 0 10px #ef4444;
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.5); opacity: 0.5; }
          100% { transform: scale(1); opacity: 1; }
        }
        .visualizer-mock {
          display: flex;
          align-items: center;
          gap: 4px;
          height: 100%;
        }
        .bar {
          width: 6px;
          background: var(--primary);
          border-radius: 3px;
        }
        .btn-stop {
          padding: 12px 24px;
          background: #ef4444;
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
        }
        .btn-stop:hover {
          background: #dc2626;
          transform: scale(1.02);
        }
        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid rgba(255, 255, 255, 0.1);
          border-left-color: var(--primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
}
