'use client';

export function Splash() {
  return (
    <div
      className="phone"
      style={{
        background: 'linear-gradient(180deg,#EAF6FD,#D6ECF7)',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div className="fade-in" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 80, lineHeight: 1 }}>💧</div>
        <div style={{ fontSize: 44, fontWeight: 800, color: 'var(--primary-dk)', letterSpacing: -0.5, marginTop: 12 }}>
          Hydrate Better
        </div>
        <div className="muted" style={{ marginTop: 8 }}>Win your day early. Hydrate ahead.</div>
      </div>
    </div>
  );
}
