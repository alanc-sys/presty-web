import { useState } from 'react';
import { AppShell } from '../../components/AppShell';
import { Drawer } from '../../components/Drawer';
import { BcraCard, ScoreGauge } from '../../components/ScoreGauge';
import { StatusBadge } from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';

export function BorrowersPage() {
  const {
    borrowers,
    lenderInviteCode,
    verifyBorrower,
    toggleBlockBorrower,
    getCreditProfile,
    notify
  } = useApp();

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const selectedBorrower = borrowers.find((b) => b.borrowerUserId === selectedUserId) || null;
  const selectedProfile = selectedUserId ? getCreditProfile(selectedUserId) : null;

  return (
    <AppShell
      title="Clientes y KYC"
      subtitle="Verificación por prestamista, código de invitación, bloqueos locales y perfil crediticio"
      actions={
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => notify(`Código ${lenderInviteCode} copiado para invitar clientes`)}
        >
          Invite Code: {lenderInviteCode}
        </button>
      }
    >
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Cartera de Prestatarios ({borrowers.length})</h2>
            <div className="card-sub">
              Privacidad estricta: solo podés ver perfiles documentales y crediticios de usuarios con vínculo en lender_borrowers
            </div>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Prestatario</th>
                <th>Origen</th>
                <th>Score Presty</th>
                <th>BCRA</th>
                <th>Estado Vínculo</th>
                <th className="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {borrowers.map((b) => {
                const cp = getCreditProfile(b.borrowerUserId);
                return (
                  <tr
                    key={b.borrowerUserId}
                    className="clickable"
                    onClick={() => setSelectedUserId(b.borrowerUserId)}
                  >
                    <td>
                      <div style={{ fontWeight: 600 }}>{b.fullName}</div>
                      <div className="text-muted mono" style={{ fontSize: 12 }}>
                        {b.documentType} {b.documentNumber} · {b.phone}
                      </div>
                    </td>
                    <td><span className="badge badge-neutral">{b.origin}</span></td>
                    <td>
                      <span className="mono" style={{ fontWeight: 700, fontSize: 15 }}>{cp.internalScore}</span>{' '}
                      <StatusBadge status={cp.riskBand} />
                    </td>
                    <td>
                      {b.bcra.fetchStatus === 'SUCCESS' ? (
                        <span className={`badge ${(b.bcra.worstSituation || 1) <= 1 ? 'badge-emerald' : 'badge-warning'}`}>
                          Sit. {b.bcra.worstSituation}
                        </span>
                      ) : (
                        <span className="badge badge-neutral">{b.bcra.fetchStatus}</span>
                      )}
                    </td>
                    <td><StatusBadge status={b.blocked ? 'BLOCKED' : b.status} /></td>
                    <td className="text-right" onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        {b.status === 'PENDING_VERIFICATION' ? (
                          <button
                            type="button"
                            className="btn btn-emerald btn-sm"
                            onClick={() => verifyBorrower(b.borrowerUserId)}
                          >
                            Aprobar KYC
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setSelectedUserId(b.borrowerUserId)}
                            >
                              Ver Perfil
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${b.blocked ? 'btn-secondary' : 'btn-danger-soft'}`}
                              onClick={() => toggleBlockBorrower(b.borrowerUserId)}
                            >
                              {b.blocked ? 'Desbloquear' : 'Bloquear'}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={Boolean(selectedBorrower && selectedProfile)}
        title={selectedBorrower?.fullName || ''}
        subtitle={selectedBorrower ? `GET /api/v1/credit-profiles/${selectedBorrower.borrowerUserId} · Sin identidades de terceros` : ''}
        onClose={() => setSelectedUserId(null)}
        footer={
          <button type="button" className="btn btn-secondary" onClick={() => setSelectedUserId(null)}>
            Cerrar
          </button>
        }
      >
        {selectedBorrower && selectedProfile && (
          <>
            <div className="surface-box kv-list">
              <div className="kv-row"><span className="text-muted">Documento</span><span className="mono">{selectedBorrower.documentType} {selectedBorrower.documentNumber}</span></div>
              <div className="kv-row"><span className="text-muted">Teléfono / Email</span><span>{selectedBorrower.phone} · {selectedBorrower.email}</span></div>
              <div className="kv-row"><span className="text-muted">Domicilio</span><span>{selectedBorrower.address}</span></div>
            </div>

            <div>
              <h3 className="card-title" style={{ marginBottom: 8 }}>Score Interno Presty (0–1000)</h3>
              <ScoreGauge profile={selectedProfile} />
            </div>

            <div>
              <h3 className="card-title" style={{ marginBottom: 8 }}>BCRA Central de Deudores</h3>
              <BcraCard profile={selectedProfile} />
            </div>
          </>
        )}
      </Drawer>
    </AppShell>
  );
}
