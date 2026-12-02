import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  Check,
  CheckCircle2,
  Eye,
  FileCheck2,
  Flag,
  Gauge,
  Globe2,
  History,
  KeyRound,
  Landmark,
  Lock,
  PlusCircle,
  Rocket,
  ScanLine,
  Shield,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Wallet
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatARS, round2 } from '../lib/engines';

const AMOUNT_PRESETS = [
  { label: '$ 250k', val: 250000 },
  { label: '$ 500k', val: 500000 },
  { label: '$ 1M', val: 1000000 },
  { label: '$ 2.5M', val: 2500000 }
];

const TERM_PRESETS = [3, 6, 12, 18];
const MONTHLY_RATE = 0.68 / 12; // 68% TNA referencial

export function LandingPage() {
  const { enterDemo, joinByInviteCode, notify } = useApp();
  const navigate = useNavigate();

  const [system, setSystem] = useState<'frances' | 'directo'>('frances');
  const [amount, setAmount] = useState(500000);
  const [term, setTerm] = useState(6);
  const [bridgeCode, setBridgeCode] = useState('');

  const openDemo = (role: 'LENDER' | 'BORROWER') => {
    enterDemo(role);
    navigate(role === 'LENDER' ? '/lender/portfolio' : '/borrower/loans');
  };

  const quote = useMemo(() => {
    const r = MONTHLY_RATE;
    if (system === 'frances') {
      const factor = Math.pow(1 + r, term);
      const monthly = round2((amount * (r * factor)) / (factor - 1));
      const total = round2(monthly * term);
      return {
        monthly,
        total,
        note: 'Sistema Francés (cuota fija con amortización creciente)'
      };
    }
    const totalInterest = round2(amount * r * term);
    const total = round2(amount + totalInterest);
    const monthly = round2(total / term);
    return {
      monthly,
      total,
      note: 'Sistema Directo (interés lineal fijo sobre capital inicial)'
    };
  }, [amount, term, system]);

  const handleValidateBridge = () => {
    const trimmed = bridgeCode.trim();
    if (!trimmed) {
      notify('Ingresá un código de invitación para validarlo', 'Ejemplo: PRESTY-ALFA-2026');
      return;
    }
    joinByInviteCode(trimmed);
    setBridgeCode('');
    enterDemo('BORROWER');
    navigate('/borrower/bridge');
  };

  const fmtWholeARS = (n: number) => '$ ' + Math.round(n).toLocaleString('es-AR');

  return (
    <div className="landing-root">
      {/* Sticky Translucent Navbar */}
      <header className="landing-header">
        <div className="landing-container landing-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Link to="/" className="brand-mark">
              <span className="brand-logo" style={{ background: 'var(--emerald)' }}>P</span>
              <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
                <span className="brand-name" style={{ fontSize: 18 }}>Presty</span>
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--emerald)' }}>
                  Argentina
                </span>
              </span>
            </Link>
            <span className="landing-infra-pill">
              <Landmark size={14} /> Infraestructura de Crédito Privado
            </span>
          </div>

          <nav className="landing-nav" aria-label="Secciones principales">
            <a href="#prestamistas">Para Prestamistas</a>
            <a href="#prestatarios">Para Prestatarios</a>
            <a href="#bridge">Modelo Bridge</a>
            <a href="#mision">Misión y Visión</a>
            <a href="#seguridad">Seguridad AR</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <a href="#simulador-bridge" className="btn btn-ghost btn-sm landing-hide-xs">
              <BadgeCheck size={16} color="var(--emerald)" /> Verificar Bridge
            </a>
            <Link to="/auth" className="btn btn-emerald">
              Ingresar a la Plataforma
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* HERO + INTERACTIVE HYBRID BRIDGE SIMULATOR */}
        <section id="simulador-bridge" className="landing-hero">
          <div className="landing-orb landing-orb-left" aria-hidden="true" />
          <div className="landing-orb landing-orb-right" aria-hidden="true" />

          <div className="landing-container landing-hero-grid">
            {/* Left Value Prop */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="landing-reg-badge">
                <BadgeCheck size={16} color="var(--emerald)" />
                <strong>Argentina · Registro Inmutable</strong>
                <span style={{ opacity: 0.4 }}>•</span>
                <span className="text-muted">Sincronización BCRA y CUIT</span>
              </div>

              <div>
                <h1 className="landing-hero-title">
                  Crédito personal con{' '}
                  <span className="landing-wavy">reglas claras</span>, cuentas exactas y reputación real.
                </h1>
                <p className="landing-hero-lead">
                  El sistema operativo para prestamistas independientes y el pasaporte crediticio de sus
                  prestatarios en Argentina: transformamos el préstamo privado informal en una operación
                  auditable, transparente y escalable.
                </p>
              </div>

              <div className="landing-feature-pills">
                <span><FileCheck2 size={16} color="var(--emerald)" /> Imputación en orden transparente</span>
                <span><ScanLine size={16} color="var(--emerald)" /> Lectura inteligente de comprobantes</span>
                <span><ShieldCheck size={16} color="var(--emerald)" /> Score Portable 0–1000</span>
              </div>

              {/* Dual CTA Role Switcher */}
              <div className="landing-role-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="landing-icon-circle emerald">
                    <Sparkles size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>¿Cómo operás hoy en Presty?</div>
                    <div className="text-muted" style={{ fontSize: 12.5 }}>
                      Elegí tu rol y explorá la plataforma en vivo.
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openDemo('LENDER')}>
                    Soy Prestamista
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openDemo('BORROWER')}>
                    Soy Prestatario
                  </button>
                </div>
              </div>
            </div>

            {/* Right Interactive Simulator Card */}
            <div className="landing-sim-card">
              <div className="landing-sim-header">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--emerald)' }}>
                    <span>Simulador Hybrid Bridge</span>
                    <span className="landing-live-dot" />
                  </div>
                  <h2 className="card-title" style={{ fontSize: 20, marginTop: 2 }}>
                    Cotizador Peso por Peso (ARS)
                  </h2>
                </div>
                <div className="segmented" style={{ width: 170 }}>
                  <button
                    type="button"
                    className={system === 'frances' ? 'active' : ''}
                    onClick={() => setSystem('frances')}
                  >
                    Francés
                  </button>
                  <button
                    type="button"
                    className={system === 'directo' ? 'active' : ''}
                    onClick={() => setSystem('directo')}
                  >
                    Directo
                  </button>
                </div>
              </div>

              {/* Amount Slider */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor="landing-amount" style={{ fontWeight: 600, fontSize: 13.5 }}>
                    Capital del Préstamo (ARS)
                  </label>
                  <span className="landing-readout-pill mono">{fmtWholeARS(amount)}</span>
                </div>
                <input
                  id="landing-amount"
                  type="range"
                  min={100000}
                  max={5000000}
                  step={50000}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="landing-slider"
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }} className="text-muted mono">
                  <span>$ 100.000</span>
                  <span>$ 2.500.000</span>
                  <span>$ 5.000.000</span>
                </div>
                <div className="chip-row" style={{ marginTop: 2 }}>
                  {AMOUNT_PRESETS.map((p) => (
                    <button
                      key={p.val}
                      type="button"
                      className={`chip ${amount === p.val ? 'active' : ''}`}
                      onClick={() => setAmount(p.val)}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Term Slider */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor="landing-term" style={{ fontWeight: 600, fontSize: 13.5 }}>
                    Plazo de Devolución
                  </label>
                  <span className="landing-readout-pill mono">
                    {term} {term === 1 ? 'cuota' : 'cuotas'}
                  </span>
                </div>
                <input
                  id="landing-term"
                  type="range"
                  min={1}
                  max={24}
                  step={1}
                  value={term}
                  onChange={(e) => setTerm(Number(e.target.value))}
                  className="landing-slider"
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }} className="text-muted">
                  <span>1 mes</span>
                  <span>12 meses</span>
                  <span>24 meses</span>
                </div>
                <div className="chip-row" style={{ marginTop: 2 }}>
                  {TERM_PRESETS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`chip ${term === m ? 'active' : ''}`}
                      onClick={() => setTerm(m)}
                    >
                      {m} meses
                    </button>
                  ))}
                </div>
              </div>

              {/* Quote Spotlight */}
              <div className="landing-quote-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                      Cuota mensual estimada
                    </div>
                    <div className="text-muted" style={{ fontSize: 11.5 }}>{quote.note}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                    <span className="font-display num" style={{ fontSize: 34, fontWeight: 800, color: 'var(--emerald)' }}>
                      {fmtWholeARS(quote.monthly)}
                    </span>
                    <span className="text-muted" style={{ fontWeight: 600 }}>/mes</span>
                  </div>
                </div>

                <div className="landing-metrics-4">
                  <div>
                    <span className="text-muted" style={{ fontSize: 11 }}>TNA Referencial</span>
                    <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>68,00%</div>
                  </div>
                  <div>
                    <span className="text-muted" style={{ fontSize: 11 }}>TEA Referencial</span>
                    <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>93,50%</div>
                  </div>
                  <div>
                    <span className="text-muted" style={{ fontSize: 11 }}>Total a Devolver</span>
                    <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>{formatARS(quote.total)}</div>
                  </div>
                  <div>
                    <span className="text-muted" style={{ fontSize: 11 }}>Registro</span>
                    <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--emerald)' }}>100% Inmutable</div>
                  </div>
                </div>
              </div>

              {/* Dual Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                <button type="button" className="btn btn-emerald" onClick={() => openDemo('LENDER')}>
                  <PlusCircle size={16} /> Acceder como Prestamista
                </button>
                <button type="button" className="btn btn-primary" onClick={() => openDemo('BORROWER')}>
                  <ShieldCheck size={16} /> Acceder como Prestatario
                </button>
              </div>

              {/* Bridge Invite Code Input */}
              <div className="landing-bridge-input">
                <KeyRound size={16} color="var(--ink-muted)" style={{ marginLeft: 8, flexShrink: 0 }} />
                <input
                  type="text"
                  value={bridgeCode}
                  onChange={(e) => setBridgeCode(e.target.value)}
                  placeholder="¿Tenés un Código Bridge? Ej: PRESTY-ALFA-2026"
                />
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleValidateBridge}>
                  Validar
                </button>
              </div>

              <p className="text-muted" style={{ margin: 0, textAlign: 'center', fontSize: 11.5 }}>
                Simulación referencial sujeta al acuerdo entre las partes. Cada operación queda registrada sin alteraciones.
              </p>
            </div>
          </div>
        </section>

        {/* MISIÓN Y VISIÓN */}
        <section id="mision" className="landing-band-tinted">
          <div className="landing-container" style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
            <div style={{ textAlign: 'center', maxWidth: 740, margin: '0 auto' }}>
              <span className="pill-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                <Flag size={13} /> Manifiesto Presty Argentina
              </span>
              <h2 className="landing-section-title">Infraestructura institucional para el crédito privado real</h2>
              <p className="landing-section-sub">
                El crédito personal entre privados mueve millones en Argentina cada día sin reglas ni tecnología.
                Llegó la hora de profesionalizarlo con transparencia y sin intermediarios abusivos.
              </p>
            </div>

            <div className="equal-col">
              <article className="landing-manifesto-card light">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div className="landing-icon-square emerald"><Rocket size={24} /></div>
                  <div>
                    <div className="landing-eyebrow">Nuestra Misión</div>
                    <h3 className="landing-card-h3">Profesionalizar y transparentar el crédito entre privados</h3>
                  </div>
                  <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.65, color: 'var(--ink-secondary)' }}>
                    “Profesionalizar y transparentar el crédito personal entre privados en Argentina, reemplazando
                    planillas de Excel, cuadernos y acuerdos informales por una plataforma con reglas claras,
                    trazabilidad contable exacta y reputación crediticia portable.”
                  </p>
                </div>
                <div className="landing-card-foot emerald">
                  <CheckCircle2 size={17} /> Fin de la arbitrariedad, inicio de la claridad contractual
                </div>
              </article>

              <article className="landing-manifesto-card dark">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div className="landing-icon-square dark"><Globe2 size={24} /></div>
                  <div>
                    <div className="landing-eyebrow light">Nuestra Visión</div>
                    <h3 className="landing-card-h3" style={{ color: '#ffffff' }}>
                      La infraestructura de confianza del crédito en Latinoamérica
                    </h3>
                  </div>
                  <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.65, color: '#dae2fd' }}>
                    “Convertirnos en la infraestructura de confianza del crédito personal en Latinoamérica: el
                    estándar donde cada préstamo privado se origina con términos claros, cada peso se concilia en
                    un registro auditable y cada buen pagador lleva consigo su reputación más allá de la banca tradicional.”
                  </p>
                </div>
                <div className="landing-card-foot dark">
                  <BadgeCheck size={17} /> Pasaporte crediticio con validez regional
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* MODELO HYBRID BRIDGE (PRESTAMISTAS + PRESTATARIOS) */}
        <section id="bridge" className="landing-section">
          <div className="landing-container" style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap' }}>
              <div style={{ maxWidth: 560 }}>
                <div className="landing-eyebrow">Modelo Hybrid Bridge</div>
                <h2 className="landing-section-title" style={{ marginTop: 6 }}>
                  Dos mundos unidos por un protocolo exacto
                </h2>
              </div>
              <p className="text-muted" style={{ maxWidth: 440, margin: 0, fontSize: 15 }}>
                Presty empodera al prestamista profesionalizando su cobranza y premia al prestatario construyendo
                su activo más valioso: su reputación de cumplimiento.
              </p>
            </div>

            <div className="equal-col">
              {/* Prestamistas */}
              <article id="prestamistas" className="landing-bridge-card emerald-outline">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="pill-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Wallet size={14} /> Para Prestamistas Independientes
                  </span>
                  <span className="text-muted" style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Operating System
                  </span>
                </div>
                <div>
                  <h3 className="landing-card-h3">Control total, cobranza asistida y cero cuentas confusas</h3>
                  <p className="text-muted" style={{ margin: '8px 0 0', fontSize: 14.5 }}>
                    Reemplazá la fragilidad de WhatsApp y Excel con un sistema de grado bancario que cuida tu
                    capital y la relación con tus clientes.
                  </p>
                </div>
                <div className="landing-mini-grid">
                  <div className="landing-mini-tile">
                    <strong className="text-emerald"><Lock size={15} /> Cartera 100% Privada</strong>
                    <p>Acceso por invitación directa o directorio opcional. Tus clientes nunca quedan expuestos.</p>
                  </div>
                  <div className="landing-mini-tile">
                    <strong className="text-emerald"><Calculator size={15} /> Cuotas y Punitorios</strong>
                    <p>Automatización de vencimientos, recargos y cronogramas sin fricción manual ni discusiones.</p>
                  </div>
                  <div className="landing-mini-tile">
                    <strong className="text-emerald"><ScanLine size={15} /> Confirmación OCR</strong>
                    <p>Lectura inteligente de comprobantes con imputación ordenada de punitorios, interés y capital.</p>
                  </div>
                  <div className="landing-mini-tile">
                    <strong className="text-emerald"><TrendingUp size={15} /> Score + BCRA</strong>
                    <p>Evaluación de historial entre prestamistas y consulta de Central de Deudores BCRA en un clic.</p>
                  </div>
                </div>
                <button type="button" className="landing-link-btn emerald" onClick={() => openDemo('LENDER')}>
                  Comenzar a operar mi cartera <ArrowRight size={16} />
                </button>
              </article>

              {/* Prestatarios */}
              <article id="prestatarios" className="landing-bridge-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-info" style={{ gap: 6 }}>
                    <UserCheck size={14} /> Para Prestatarios
                  </span>
                  <span className="text-muted" style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Credit Passport
                  </span>
                </div>
                <div>
                  <h3 className="landing-card-h3">Condiciones fijas desde el día 1 y pasaporte de reputación</h3>
                  <p className="text-muted" style={{ margin: '8px 0 0', fontSize: 14.5 }}>
                    Tus pagos puntuales dejan de perderse en el olvido: cada cuota cumplida a término fortalece tu
                    puntaje crediticio verificable.
                  </p>
                </div>
                <div className="landing-mini-grid">
                  <div className="landing-mini-tile">
                    <strong><Lock size={15} /> Condiciones Congeladas</strong>
                    <p>Términos claros sin letra chica ni cambios sorpresivos durante la vida del préstamo.</p>
                  </div>
                  <div className="landing-mini-tile">
                    <strong><Gauge size={15} /> Score Presty 0–1000</strong>
                    <p>Puntaje transparente que reconoce tu cumplimiento real más allá de un recibo de sueldo.</p>
                  </div>
                  <div className="landing-mini-tile">
                    <strong><FileCheck2 size={15} /> Comprobantes Digitales</strong>
                    <p>Historial ordenado de cada transferencia reportada y cada cuota cancelada al instante.</p>
                  </div>
                  <div className="landing-mini-tile">
                    <strong><Globe2 size={15} /> Reputación Portable</strong>
                    <p>Llevá tu historial a nuevos prestamistas para acceder a mejores montos y tasas más convenientes.</p>
                  </div>
                </div>
                <button type="button" className="landing-link-btn" onClick={() => openDemo('BORROWER')}>
                  Consultar mi Pasaporte Crediticio <ArrowRight size={16} />
                </button>
              </article>
            </div>
          </div>
        </section>

        {/* LOS 4 PILARES FUNDAMENTALES */}
        <section className="landing-band-tinted">
          <div className="landing-container" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            <div style={{ maxWidth: 640 }}>
              <div className="landing-eyebrow">Arquitectura de Confianza</div>
              <h2 className="landing-section-title" style={{ marginTop: 6 }}>
                Los 4 Pilares Fundamentales de Presty
              </h2>
              <p className="landing-section-sub" style={{ margin: '6px 0 0' }}>
                Principios financieros diseñados para la economía real argentina.
              </p>
            </div>

            <div className="kpi-grid">
              {[
                { icon: Eye, title: 'Transparencia Radical', desc: 'Tasas, cronogramas, imputación de pagos y puntaje crediticio explicables peso por peso, sin costos ocultos.', foot: 'Explicabilidad Total' },
                { icon: History, title: 'Integridad Contable', desc: 'Ningún saldo se edita ni se borra. Cada movimiento queda registrado de forma permanente y auditable.', foot: 'Cero Alteraciones' },
                { icon: Shield, title: 'Privacidad por Vínculo', desc: 'Los datos y perfiles solo se comparten cuando existe una relación real entre prestamista y prestatario.', foot: 'Carteras Protegidas' },
                { icon: Sparkles, title: 'Reputación Portable', desc: 'Cumplir a tiempo construye un capital reputacional propio y verificable frente a nuevos prestamistas.', foot: 'Activo Financiero Propio' }
              ].map((p) => {
                const Icon = p.icon;
                return (
                  <article key={p.title} className="card card-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div className="landing-icon-circle emerald"><Icon size={20} /></div>
                      <h3 className="card-title" style={{ fontSize: 17 }}>{p.title}</h3>
                      <p className="text-muted" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55 }}>{p.desc}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--emerald)' }}>
                      <Check size={15} /> {p.foot}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* COMPARATIVA: CRÉDITO INFORMAL VS PRESTY */}
        <section className="landing-section">
          <div className="landing-container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto' }}>
              <div className="landing-eyebrow">Evolución Necesaria</div>
              <h2 className="landing-section-title" style={{ marginTop: 6 }}>El Crédito Informal vs. Presty</h2>
              <p className="landing-section-sub">
                Por qué dejar el cuaderno y WhatsApp transforma tu manera de prestar y cobrar.
              </p>
            </div>

            <div className="card" style={{ overflow: 'hidden' }}>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Dimensión Operativa</th>
                      <th style={{ color: 'var(--error)' }}>Crédito Informal (Excel / Cuaderno / WhatsApp)</th>
                      <th style={{ color: 'var(--emerald)', background: 'var(--emerald-soft)' }}>Presty (Modelo Hybrid Bridge)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Registro de Operaciones', 'Planillas editables o cuadernos propensos a errores y extravíos.', 'Registro contable inmutable con historial peso por peso'],
                      ['Validación de Transferencias', 'Capturas sueltas por chat, difíciles de rastrear y conciliar.', 'Lectura asistida por OCR con verificación de monto y destino'],
                      ['Historial del Pagador', 'Cero historial formal. Si cambia de prestamista empieza desde cero.', 'Pasaporte Crediticio con Score 0–1000 portable y transparente'],
                      ['Evaluación de Riesgo', 'Intuición subjetiva sin visibilidad de deudas en otros circuitos.', 'Historial cross-lender + consulta a Central de Deudores BCRA'],
                      ['Privacidad de Cartera', 'Riesgo constante de filtración de contactos y clientes.', 'Privacidad por Vínculo: datos blindados por relación']
                    ].map(([dim, bad, good]) => (
                      <tr key={dim}>
                        <td style={{ fontWeight: 600 }}>{dim}</td>
                        <td className="text-muted">{bad}</td>
                        <td style={{ fontWeight: 600, color: 'var(--emerald)', background: '#f3fdf8' }}>{good}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* SEGURIDAD Y CUMPLIMIENTO EN ARGENTINA */}
        <section id="seguridad" className="landing-section" style={{ paddingTop: 0 }}>
          <div className="landing-container">
            <div className="landing-security-panel">
              <div className="two-col" style={{ alignItems: 'center', gap: 32 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <span className="landing-dark-pill">
                    <BadgeCheck size={14} /> Estándares Bancarios para Argentina
                  </span>
                  <h2 className="landing-section-title" style={{ color: '#ffffff' }}>
                    Tecnología de grado institucional adaptada al ecosistema local
                  </h2>
                  <p style={{ margin: 0, color: '#bec6e0', fontSize: 15.5, lineHeight: 1.6 }}>
                    Combinamos consulta a bases de solvencia locales con trazabilidad exacta para que cada
                    acuerdo entre partes tenga claridad total de principio a fin.
                  </p>
                  <div className="kpi-grid-3" style={{ marginBottom: 0 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16, color: '#6cf8bb' }}>BCRA Directo</div>
                      <div style={{ fontSize: 12.5, color: '#bec6e0', marginTop: 4 }}>
                        Consulta a la Central de Deudores del Banco Central.
                      </div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16, color: '#6cf8bb' }}>DNI y CUIT/CUIL</div>
                      <div style={{ fontSize: 12.5, color: '#bec6e0', marginTop: 4 }}>
                        Perfil documental reutilizable verificado por tu prestamista.
                      </div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16, color: '#6cf8bb' }}>Registro Inmutable</div>
                      <div style={{ fontSize: 12.5, color: '#bec6e0', marginTop: 4 }}>
                        Cada cuota y ajuste queda auditado sin borrados.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="landing-monitor-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ color: '#ffffff' }}>Monitor de Integridad Argentina</strong>
                    <span style={{ color: '#6cf8bb', fontSize: 12, fontWeight: 700 }}>● Operativo</span>
                  </div>
                  {[
                    ['Central de Deudores BCRA', 'En línea'],
                    ['Cálculo Francés y Directo', 'Verificado'],
                    ['Conciliación Contable', '100% Exacta']
                  ].map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#dae2fd' }}>
                        <span>{k}</span>
                        <span style={{ color: '#6cf8bb', fontWeight: 600 }}>{v}</span>
                      </div>
                      <div style={{ height: 6, borderRadius: 99, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
                        <div style={{ width: '100%', height: '100%', background: '#6cf8bb' }} />
                      </div>
                    </div>
                  ))}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.12)', fontSize: 12, color: '#bec6e0' }}>
                    <ShieldCheck size={24} color="#6cf8bb" style={{ flexShrink: 0 }} />
                    <span>Protección de datos personales bajo la Ley 25.326 de la República Argentina.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM EMERALD CTA */}
        <section className="landing-section" style={{ paddingTop: 0 }}>
          <div className="landing-container">
            <div className="landing-cta-banner">
              <div style={{ maxWidth: 560 }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6cf8bb' }}>
                  El Futuro del Crédito Privado
                </div>
                <h2 className="landing-section-title" style={{ color: '#ffffff', marginTop: 6 }}>
                  Comenzá a operar con reglas claras hoy
                </h2>
                <p style={{ margin: '8px 0 0', color: 'rgba(255,255,255,0.86)', fontSize: 16 }}>
                  Digitalizá tu cartera o activá tu pasaporte crediticio en menos de 3 minutos.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to="/auth" className="btn btn-secondary" style={{ background: '#ffffff', color: 'var(--ink)' }}>
                  Crear Cuenta Gratis
                </Link>
                <button
                  type="button"
                  className="btn"
                  style={{ background: 'rgba(108, 248, 187, 0.22)', color: '#ffffff', border: '1px solid rgba(108, 248, 187, 0.45)' }}
                  onClick={() => openDemo('LENDER')}
                >
                  Ver Demostración
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER + AVISO REGULATORIO ARGENTINA */}
      <footer className="landing-footer">
        <div className="landing-container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div className="landing-footer-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="brand-mark">
                <span className="brand-logo" style={{ background: 'var(--emerald)' }}>P</span>
                <span className="brand-name">Presty</span>
                <span className="pill-tag">Argentina</span>
              </div>
              <p className="text-muted" style={{ margin: 0, fontSize: 13, maxWidth: 340 }}>
                Infraestructura tecnológica de registro y gestión para el crédito personal entre privados en la
                República Argentina.
              </p>
            </div>

            <div>
              <div className="landing-footer-head">Para Prestamistas</div>
              <ul className="landing-footer-links">
                <li><button type="button" onClick={() => openDemo('LENDER')}>Dashboard de Cartera</button></li>
                <li><button type="button" onClick={() => { enterDemo('LENDER'); navigate('/lender/payments'); }}>Conciliación con OCR</button></li>
                <li><button type="button" onClick={() => { enterDemo('LENDER'); navigate('/lender/borrowers'); }}>Consulta Score y BCRA</button></li>
              </ul>
            </div>

            <div>
              <div className="landing-footer-head">Para Prestatarios</div>
              <ul className="landing-footer-links">
                <li><button type="button" onClick={() => { enterDemo('BORROWER'); navigate('/borrower/credit-profile'); }}>Pasaporte Crediticio (0–1000)</button></li>
                <li><button type="button" onClick={() => openDemo('BORROWER')}>Seguimiento de Cuotas</button></li>
                <li><button type="button" onClick={() => { enterDemo('BORROWER'); navigate('/borrower/bridge'); }}>Directorio Bridge</button></li>
              </ul>
            </div>

            <div>
              <div className="landing-footer-head">Contacto</div>
              <ul className="landing-footer-links">
                <li>Lun a Vie · 9:00 a 18:00 ART</li>
                <li style={{ fontWeight: 600, color: 'var(--ink)' }}>soporte@presty.com.ar</li>
                <li style={{ fontWeight: 600, color: 'var(--ink)' }}>Buenos Aires, Argentina</li>
              </ul>
            </div>
          </div>

          <div className="surface-box" style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--ink-secondary)' }}>
            <strong style={{ color: 'var(--ink)' }}>Aviso Regulatorio y Alcance del Servicio en Argentina:</strong>{' '}
            Presty es una plataforma tecnológica de gestión de carteras, cálculo financiero, conciliación de
            pagos asistida y pasaporte de reputación crediticia. Presty no es una entidad financiera bajo la Ley
            N° 21.526, no capta depósitos del público ni realiza intermediación financiera con fondos de terceros.
            Todos los créditos son pactados libremente entre privados bajo el Código Civil y Comercial de la Nación.
            Los datos personales se resguardan conforme a la Ley N° 25.326.
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: 12 }} className="text-muted">
            <span>© 2026 Presty Argentina. Todos los derechos reservados.</span>
            <span>Crédito privado con reglas claras y trazabilidad real.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
