import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AuthPage() {
  const { login, register, demoMode, setDemoMode, enterDemo } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('alan@financiera-alfa.ar');
  const [password, setPassword] = useState('Password123!');
  const [fullName, setFullName] = useState('');
  const [requestedRole, setRequestedRole] = useState<'BORROWER' | 'LENDER'>('LENDER');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (tab === 'login') {
        await login(email, password);
        navigate('/lender/portfolio');
      } else {
        await register(email, password, fullName || 'Usuario Presty', requestedRole);
        navigate(requestedRole === 'LENDER' ? '/lender/portfolio' : '/borrower/loans');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo autenticar contra el servidor');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
      {/* Left Institutional Brand Column */}
      <div
        style={{
          background: 'var(--primary-container)',
          color: '#ffffff',
          padding: '48px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 32
        }}
      >
        <Link to="/" className="brand-mark" style={{ color: '#ffffff' }}>
          <span className="brand-logo" style={{ background: '#10b981', color: '#002113' }}>P</span>
          <span className="brand-name">Presty</span>
        </Link>

        <div style={{ maxWidth: 440 }}>
          <h1 className="font-display" style={{ fontSize: 34, lineHeight: 1.18, margin: '0 0 16px' }}>
            Crédito personal con reglas claras, cuentas exactas y reputación real.
          </h1>
          <p style={{ color: '#bec6e0', fontSize: 15, margin: 0 }}>
            Gestioná tus préstamos en pesos argentinos (ARS) con historial inmutable, perfil verificado
            reutilizable y seguimiento transparente para ambas partes.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, color: '#dae2fd' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={16} color="#6cf8bb" /> Historial de cuotas y pagos sin alteraciones
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={16} color="#6cf8bb" /> Score crediticio transparente 0–1000 + BCRA
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={16} color="#6cf8bb" /> Privacidad estricta por vínculo prestamista-prestatario
          </div>
        </div>
      </div>

      {/* Right Auth Card */}
      <div style={{ display: 'grid', placeItems: 'center', padding: '32px 24px', background: 'var(--bg)' }}>
        <div className="card" style={{ width: '100%', maxWidth: 440 }}>
          <div className="card-header">
            <div className="segmented" style={{ width: '100%' }}>
              <button type="button" className={tab === 'login' ? 'active' : ''} onClick={() => setTab('login')}>
                Iniciar Sesión
              </button>
              <button type="button" className={tab === 'register' ? 'active' : ''} onClick={() => setTab('register')}>
                Crear Cuenta
              </button>
            </div>
          </div>

          <form className="card-body" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="surface-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div style={{ fontSize: 12 }}>
                <strong>Modo de conexión:</strong>{' '}
                <span className="text-muted">{demoMode ? 'Demo interactivo local' : 'Backend Spring Boot (:8080)'}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setDemoMode(!demoMode)}
              >
                Cambiar a {demoMode ? 'Live API' : 'Demo'}
              </button>
            </div>

            {tab === 'register' && (
              <div className="field">
                <label htmlFor="auth-name">Nombre completo</label>
                <input
                  id="auth-name"
                  className="input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej: María Gómez"
                  required
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">Correo electrónico</label>
              <input
                id="auth-email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="auth-pass">Contraseña</label>
              <input
                id="auth-pass"
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {tab === 'register' && (
              <div className="field">
                <label htmlFor="auth-role">Tipo de cuenta</label>
                <select
                  id="auth-role"
                  className="select"
                  value={requestedRole}
                  onChange={(e) => setRequestedRole(e.target.value as 'BORROWER' | 'LENDER')}
                >
                  <option value="BORROWER">Prestatario (recibir y seguir préstamos)</option>
                  <option value="LENDER">Solicitar cuenta Prestamista</option>
                </select>
              </div>
            )}

            {error && <div className="alert alert-error">{error}</div>}

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%', marginTop: 4 }}>
              {submitting ? 'Procesando...' : tab === 'login' ? 'Ingresar a Presty' : 'Crear cuenta'}
            </button>

            <div style={{ display: 'flex', gap: 8, paddingTop: 10, borderTop: '1px solid var(--outline-variant)' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ flex: 1 }}
                onClick={() => {
                  enterDemo('LENDER');
                  navigate('/lender/portfolio');
                }}
              >
                Demo Prestamista
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ flex: 1 }}
                onClick={() => {
                  enterDemo('BORROWER');
                  navigate('/borrower/loans');
                }}
              >
                Demo Prestatario
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
