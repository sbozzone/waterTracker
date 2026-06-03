'use client';

import type { Tip } from '@/domain/tips';

export function TipCard({ tip, onNext }: { tip: Tip; onNext: () => void }) {
  return (
    <button className="card fade-in" style={{ width: '100%', textAlign: 'left', display: 'block' }} onClick={onNext}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <span style={{ fontSize: 22 }}>💡</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>{tip.title}</div>
          <div style={{ fontSize: 14, color: 'var(--text-lo)', lineHeight: 1.4 }}>{tip.body}</div>
        </div>
      </div>
      <div style={{ fontSize: 12, color: 'var(--accent)', textAlign: 'right', marginTop: 8 }}>Tap for another</div>
    </button>
  );
}
