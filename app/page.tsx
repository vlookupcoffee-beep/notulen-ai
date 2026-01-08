'use client';

import React, { useState } from 'react';
import Recorder from '@/components/Recorder';

export default function Home() {
  const [showRecorder, setShowRecorder] = useState(false);

  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      {!showRecorder ? (
        <div className="glass animate-fade-in" style={{ maxWidth: '800px', width: '100%', padding: '3rem', textAlign: 'center' }}>
          <h1 className="gradient-text" style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>Notulen AI</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', marginBottom: '2.5rem', lineHeight: '1.6' }}>
            Ubah percakapan menjadi laporan terstruktur secara instan.
            Rekam, transkrip, dan rekap keputusan penting hanya dalam satu klik.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
            <div className="glass-interactive" style={{ padding: '1.5rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎙️</div>
              <h3 style={{ marginBottom: '0.5rem' }}>Smart Record</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Pencatatan suara jernih dengan visualizer aktif.</p>
            </div>
            <div className="glass-interactive" style={{ padding: '1.5rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📝</div>
              <h3 style={{ marginBottom: '0.5rem' }}>AI Summary</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Ekstraksi otomatis poin keputusan dan instruksi kerja.</p>
            </div>
            <div className="glass-interactive" style={{ padding: '1.5rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📂</div>
              <h3 style={{ marginBottom: '0.5rem' }}>Managed Reports</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Penyimpanan terstruktur untuk riwayat rapat Anda.</p>
            </div>
          </div>

          <button className="btn-primary" style={{ fontSize: '1.1rem' }} onClick={() => setShowRecorder(true)}>
            Mulai Rekaman Baru
          </button>
        </div>
      ) : (
        <div className="animate-fade-in" style={{ maxWidth: '500px', width: '100%' }}>
          <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
            <h2 className="gradient-text">Perekaman Aktif</h2>
            <p style={{ color: 'var(--text-muted)' }}>Berbicaralah dengan jelas untuk hasil transkripsi terbaik.</p>
          </div>
          <Recorder />
          <button
            onClick={() => setShowRecorder(false)}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', marginTop: '2rem', cursor: 'pointer', width: '100%' }}
          >
            ← Kembali ke Beranda
          </button>
        </div>
      )}

      <footer style={{ marginTop: '4rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem' }}>
        © 2026 Notulen AI - Powered by Next.js & GPT-4
      </footer>
    </main>
  );
}
