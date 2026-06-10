'use client';

import type { Tip } from '@/domain/tips';
import { BulbIcon } from './Icons';

export function TipCard({ tip, onNext }: { tip: Tip; onNext: () => void }) {
  return (
    <button
      className="card fade-in"
      style={{ width: '100%', textAlign: 'left', display: 'block' }}
      onClick={onNext}
    >
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <span
          style={{
            width: 38,
            height: 38,
            borderRadius: 13,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            background: 'linear-gradient(135deg, var(--accent), var(--primary))',
            color: '#fff',
            boxShadow: '0 6px 14px rgba(22,104,201,0.35)',
          }}
        >
          <BulbIcon size={20} />
        </span>
        <div style={{ flex: 1 }} key={tip.title}>
          <div className="fade-in" style={{ fontSize: 16, fontWeight: 800, marginBottom: 4 }}>
            {tip.title}
          </div>
          <div className="fade-in" style={{ fontSize: 14, color: 'var(--text-lo)', lineHeight: 1.45 }}>
            {tip.body}
          </div>
        </div>
      </div>
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: 'var(--primary-dk)',
          textAlign: 'right',
          marginTop: 10,
        }}
      >
        Tap for another tip
      </div>
    </button>
  );
}
