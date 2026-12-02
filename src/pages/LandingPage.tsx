import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Lock, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function LandingPage() {
  const { enterDemo } = useApp();
  const navigate = useNavigate();

  const openDemo = (role: 'LENDER' | 'BORROWER') => {
    enterDemo(role);
    navigate(role === 'LENDER' ? '/lender/portfolio' : '/borrower/loans');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Top Navbar */}
      <header
        style={{
          background: 'rgba(248, 249, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid var(--outline-variant)',
          position: 'sticky',
          top: 0,
          zIndex: 20
        }}
      >
        <div
          style={{
            maxWidth: 1180,
            margin: '0 auto',
            padding: '16px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16
          }}
        >
          <Link to="/" className="brand-mark">
            <span className="brand-logo">P</span>
            <span className="brand-name">Presty</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link to="/auth" className="btn btn-secondary btn-sm">Iniciar sesión</Link>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => openDemo('LENDER')}>
              Probar Demo
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '72px 24px 56px' }}>
        <div style={{ maxWidth: 760 }}>
          <span className="pill-tag" style={{ display: 'inline-block', marginBottom: 18 }}>
            Argentina · ARS · Modelo Hybrid Bridge
          </span>
          <h1
            className="font-display"
            style={{
              margin: 0,
              fontSize: 'clamp(2.25rem, 5vw, 3.5rem)',
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              color: 'var(--ink)'
            }}
          >
            Crédito personal con reglas claras, cuentas exactas y reputación real.
          </h1>
          <p
            style={{
              marginTop: 20,
              fontSize: 18,
              lineHeight: 1.6,
              color: 'var(--ink-secondary)',
              maxWidth: 660
            }}
          >
            El sistema operativo para prestamistas independientes y el pasaporte crediticio de sus clientes:
            reemplazá planillas por un libro mayor inmutable, amortización exacta, waterfall de pagos y
            score transparente 0–1000.
          </p>

          <div style={{ marginTop: 32, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button type="button" className="btn btn-primary" onClick={() => openDemo('LENDER')}>
              Entrar como Prestamista <ArrowRight size={16} />
            </button>
            <button type="button" className="btn btn-emerald" onClick={() => openDemo('BORROWER')}>
              Entrar como Prestatario
            </button>
            <Link to="/auth" className="btn btn-secondary">
              Conectar a Backend Local
            </Link>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '0 24px 72px' }}>
        <div className="kpi-grid-3">
          <article className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <BookOpenCheck size={22} color="#006c49" />
            <h2 className="card-title" style={{ fontSize: 17 }}>Libro Mayor Inmutable</h2>
            <p className="text-muted" style={{ margin: 0, fontSize: 13.5 }}>
              Cada desembolso, cuota, punitorio y reversión LIFO se registra con precisión decimal exacta
              (`NUMERIC(18,4)`) en un ledger append-only siempre conciliado.
            </p>
          </article>

          <article className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <ShieldCheck size={22} color="#006c49" />
            <h2 className="card-title" style={{ fontSize: 17 }}>Score 0–1000 + BCRA</h2>
            <p className="text-muted" style={{ margin: 0, fontSize: 13.5 }}>
              Reputación portable entre prestamistas con desglose transparente de cada factor, más
              reporte BCRA Central de Deudores en caché con degradación elegante.
            </p>
          </article>

          <article className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Lock size={22} color="#006c49" />
            <h2 className="card-title" style={{ fontSize: 17 }}>Privacidad por Vínculo</h2>
            <p className="text-muted" style={{ margin: 0, fontSize: 13.5 }}>
              Operá en privado por código de invitación o sumate al directorio Bridge opt-in. Nunca
              exponemos identidades ni carteras de otros prestamistas.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
