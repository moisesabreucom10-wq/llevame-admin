import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import {
  UserCheck, Clock, CheckCircle, XCircle, Car, FileText, X,
  ChevronRight, ZoomIn, Shield, AlertTriangle, Hash,
  BadgeCheck, Loader2, ExternalLink, Eye, Phone
} from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL — Verificaciones KYC
   ═══════════════════════════════════════════════════════════════════════════ */

const VerificationsPanel = () => {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [dialog, setDialog] = useState(null); // 'approve' | 'reject'
  const [lightbox, setLightbox] = useState(null); // { src, label }
  const [rejectReason, setRejectReason] = useState('');

  /* ─── Firestore realtime ─────────────────────────────────────────────── */
  useEffect(() => {
    const q = query(collection(db, 'conductores_verificaciones'), where('status', '==', 'pending'));
    return onSnapshot(q, async (snap) => {
      const list = [];
      for (const d of snap.docs) {
        const data = d.data();
        let user = {};
        try {
          const u = await getDoc(doc(db, 'llevame_users', d.id));
          if (u.exists()) user = u.data();
        } catch (_) {}
        list.push({ id: d.id, ...data, ...user });
      }
      list.sort((a, b) => (b.submittedAt?.seconds || 0) - (a.submittedAt?.seconds || 0));
      setPending(list);
      setLoading(false);
    }, () => setLoading(false));
  }, []);

  /* ─── Aprobar / Rechazar ─────────────────────────────────────────────── */
  const handleAction = async () => {
    if (!selected) return;
    setProcessing(true);
    const uid = selected.id;
    try {
      if (dialog === 'approve') {
        await updateDoc(doc(db, 'conductores_verificaciones', uid), { status: 'approved', approvedAt: new Date() });
        await updateDoc(doc(db, 'llevame_users', uid), {
          role: 'driver', userType: 'driver', isVerified: true,
          verificationStatus: 'approved', verificationRejectReason: null,
        });
      } else {
        const reason = rejectReason.trim() || 'Documentos ilegibles o inválidos';
        await updateDoc(doc(db, 'conductores_verificaciones', uid), { status: 'rejected', rejectReason: reason, rejectedAt: new Date() });
        await updateDoc(doc(db, 'llevame_users', uid), { verificationStatus: 'rejected', verificationRejectReason: reason, isVerified: false });
      }
      setSelected(null); setDialog(null); setRejectReason('');
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  /* ─── Helpers ────────────────────────────────────────────────────────── */
  const imgs = selected ? {
    selfie:  selected.documentos_kyc?.selfie,
    front:   selected.documentos_kyc?.cedula_frente,
    back:    selected.documentos_kyc?.cedula_reverso,
    carnet:  selected.documentos_vehiculo?.carnet_circulacion,
    poliza:  selected.documentos_vehiculo?.poliza_seguro,
  } : {};

  const initials = (name) => (name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const fmtDate = (ts) => ts?.toDate?.()?.toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' }) || '—';
  const fmtFull = (ts) => ts?.toDate?.()?.toLocaleString('es-VE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) || '—';

  /* ─── Loading ────────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 py-32 text-indigo-400">
        <Loader2 size={24} className="animate-spin" /> <span className="font-bold">Cargando verificaciones...</span>
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════════════════════════════════ */
  return (
    <>
      {/* ─── LIGHTBOX ──────────────────────────────────────────────────── */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px' }}
        >
          <div style={{ maxWidth: '640px', width: '100%' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '11px', fontWeight: 900, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>{lightbox.label}</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <a href={lightbox.src} target="_blank" rel="noreferrer" style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '10px', padding: '8px', color: 'white', display: 'flex', cursor: 'pointer', textDecoration: 'none' }}>
                  <ExternalLink size={16} />
                </a>
                <button onClick={() => setLightbox(null)} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '10px', padding: '8px', color: 'white', cursor: 'pointer' }}>
                  <X size={16} />
                </button>
              </div>
            </div>
            <img src={lightbox.src} alt={lightbox.label} style={{ width: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: '16px' }} />
          </div>
        </div>
      )}

      {/* ─── CONFIRM DIALOG ────────────────────────────────────────────── */}
      {dialog && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 500, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: 'white', borderRadius: '20px', width: '100%', maxWidth: '420px', overflow: 'hidden', boxShadow: '0 25px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ padding: '24px 24px 16px', borderBottom: '1px solid #f3f4f6', background: dialog === 'approve' ? '#f0fdf4' : '#fef2f2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ padding: '10px', borderRadius: '14px', background: dialog === 'approve' ? '#dcfce7' : '#fee2e2', color: dialog === 'approve' ? '#16a34a' : '#dc2626' }}>
                  {dialog === 'approve' ? <BadgeCheck size={22} /> : <AlertTriangle size={22} />}
                </div>
                <div>
                  <div style={{ fontWeight: 900, color: '#111', fontSize: '16px' }}>{dialog === 'approve' ? '¿Aprobar conductor?' : '¿Rechazar solicitud?'}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                    {dialog === 'approve' ? 'Podrá recibir viajes inmediatamente' : 'El conductor verá el motivo en su app'}
                  </div>
                </div>
              </div>
            </div>
            <div style={{ padding: '20px 24px' }}>
              {dialog === 'reject' && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 900, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Motivo del rechazo *</label>
                  <textarea
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    placeholder="Ej: Las fotos de la cédula están borrosas. Favor reenviar con mejor iluminación."
                    autoFocus
                    style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: '13px', resize: 'none', height: '80px', outline: 'none', background: '#f9fafb', fontFamily: 'Inter, system-ui, sans-serif', boxSizing: 'border-box' }}
                  />
                </div>
              )}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => { setDialog(null); setRejectReason(''); }}
                  disabled={processing}
                  style={{ flex: 1, padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px', background: 'white', fontWeight: 700, fontSize: '13px', cursor: 'pointer', color: '#6b7280', fontFamily: 'Inter, system-ui, sans-serif' }}
                >Cancelar</button>
                <button
                  onClick={handleAction}
                  disabled={processing || (dialog === 'reject' && !rejectReason.trim())}
                  style={{
                    flex: 2, padding: '12px', border: 'none', borderRadius: '12px', fontWeight: 900, fontSize: '13px', cursor: 'pointer', color: 'white', fontFamily: 'Inter, system-ui, sans-serif',
                    background: dialog === 'approve' ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'linear-gradient(135deg, #ef4444, #dc2626)',
                    opacity: (processing || (dialog === 'reject' && !rejectReason.trim())) ? 0.5 : 1,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                  }}
                >
                  {processing ? <><Loader2 size={14} className="animate-spin" /> Procesando...</> :
                    dialog === 'approve' ? <><BadgeCheck size={14} /> Aprobar</> : <><XCircle size={14} /> Rechazar</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── LAYOUT PRINCIPAL ──────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px', minHeight: '600px' }}>

        {/* ══════════ COLUMNA IZQUIERDA — COLA ══════════ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

          {/* Contador */}
          <div style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', borderRadius: '16px', padding: '20px', color: 'white', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '100px', height: '100px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.7, marginBottom: '4px' }}>Solicitudes Pendientes</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '42px', fontWeight: 900, lineHeight: 1 }}>{pending.length}</span>
                <span style={{ fontSize: '13px', opacity: 0.6 }}>conductor{pending.length !== 1 ? 'es' : ''}</span>
              </div>
            </div>
          </div>

          {/* Lista */}
          <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #f3f4f6', flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={13} style={{ color: '#9ca3af' }} />
              <span style={{ fontSize: '10px', fontWeight: 900, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em' }}>En cola de revisión</span>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
              {pending.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px 20px', color: '#d1d5db' }}>
                  <CheckCircle size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                  <div style={{ fontWeight: 700, fontSize: '14px', color: '#9ca3af' }}>Sin solicitudes</div>
                  <div style={{ fontSize: '12px', marginTop: '4px' }}>¡Todo al día!</div>
                </div>
              ) : pending.map(d => {
                const sel = selected?.id === d.id;
                return (
                  <div
                    key={d.id}
                    onClick={() => { setSelected(d); setDialog(null); }}
                    style={{
                      padding: '14px 12px', marginBottom: '6px', borderRadius: '14px', cursor: 'pointer', transition: 'all 0.15s',
                      border: sel ? '1px solid #6366f1' : '1px solid transparent',
                      background: sel ? 'linear-gradient(135deg, #4f46e5, #6366f1)' : 'white',
                      boxShadow: sel ? '0 4px 15px rgba(99,102,241,0.25)' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {/* Avatar */}
                      <div style={{
                        width: '40px', height: '40px', borderRadius: '12px', flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 900, fontSize: '13px',
                        background: sel ? 'rgba(255,255,255,0.2)' : '#eef2ff',
                        color: sel ? 'white' : '#4f46e5',
                        overflow: 'hidden',
                      }}>
                        {d.documentos_kyc?.selfie ? (
                          <img src={d.documentos_kyc.selfie} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : initials(d.name)}
                      </div>
                      {/* Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '13px', color: sel ? 'white' : '#111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {d.name || 'Sin Nombre'}
                        </div>
                        <div style={{ fontSize: '11px', color: sel ? 'rgba(255,255,255,0.6)' : '#9ca3af', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {d.vehiculo?.marca} {d.vehiculo?.modelo} · {d.vehiculo?.placa}
                        </div>
                      </div>
                      <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                        <span style={{ fontSize: '10px', color: sel ? 'rgba(255,255,255,0.5)' : '#d1d5db' }}>{fmtDate(d.submittedAt)}</span>
                        <ChevronRight size={13} style={{ color: sel ? 'rgba(255,255,255,0.5)' : '#d1d5db' }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ══════════ COLUMNA DERECHA — DETALLE ══════════ */}
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #f3f4f6', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

          {!selected ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#d1d5db', padding: '60px 20px', textAlign: 'center' }}>
              <div style={{ width: '56px', height: '56px', background: '#f9fafb', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Eye size={24} />
              </div>
              <div style={{ fontWeight: 700, fontSize: '14px', color: '#9ca3af' }}>Selecciona un conductor</div>
              <div style={{ fontSize: '13px', marginTop: '6px', color: '#d1d5db' }}>Haz clic en una solicitud de la izquierda para revisar documentos</div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {/* Photo avatar */}
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '14px', overflow: 'hidden', flexShrink: 0,
                    background: imgs.selfie ? '#000' : '#eef2ff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {imgs.selfie ? (
                      <img src={imgs.selfie} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontWeight: 900, fontSize: '14px', color: '#4f46e5' }}>
                        {initials(selected.firstName ? `${selected.firstName} ${selected.lastName}` : selected.name)}
                      </span>
                    )}
                  </div>
                  <div>
                    <div style={{ fontWeight: 900, color: '#111', fontSize: '15px' }}>
                      {selected.firstName
                        ? `${selected.firstName} ${selected.lastName || ''}`.trim()
                        : (selected.name || 'Sin nombre')
                      }
                    </div>
                    <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      {selected.cedula && (
                        <span style={{ fontFamily: 'ui-monospace, monospace', fontWeight: 700, color: '#4f46e5', background: '#eef2ff', padding: '1px 6px', borderRadius: '6px', fontSize: '10px' }}>
                          CI: {selected.cedulaDisplay || selected.cedula}
                        </span>
                      )}
                      {selected.alias && (
                        <span style={{ color: '#6b7280' }}>{selected.alias}</span>
                      )}
                      <span style={{ width: '3px', height: '3px', borderRadius: '50%', background: '#d1d5db', display: 'inline-block' }} />
                      <span>{fmtFull(selected.submittedAt)}</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} style={{ padding: '6px', borderRadius: '8px', border: 'none', background: '#f3f4f6', cursor: 'pointer', color: '#9ca3af', display: 'flex' }}>
                  <X size={16} />
                </button>
              </div>

              {/* Scroll content */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>

                {/* ── Identidad del conductor ── */}
                <SectionTitle icon={Shield} text="Identidad" />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '20px' }}>
                  <Chip label="Nombre"   value={selected.firstName ? `${selected.firstName} ${selected.lastName || ''}`.trim() : selected.name} />
                  <Chip label="Alias"    value={selected.alias || '—'} />
                  <Chip
                    label="Cédula"
                    value={selected.cedulaDisplay || selected.cedula || '—'}
                    mono
                    highlight={!!selected.cedula}
                  />
                </div>

                {/* ── Datos del vehículo ── */}
                <SectionTitle icon={Car} text="Vehículo" />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px', marginBottom: '28px' }}>
                  <Chip label="Marca"  value={selected.vehiculo?.marca} />
                  <Chip label="Modelo" value={selected.vehiculo?.modelo} />
                  <Chip label="Año"    value={selected.vehiculo?.anio} />
                  <Chip label="Placa"  value={selected.vehiculo?.placa} mono />
                  <Chip label="Tipo"   value={selected.vehiculo?.tipo === 'moto' ? '🏍️ Moto' : '🚗 Carro'} />
                </div>

                {/* ── Documentos KYC ── */}
                <SectionTitle icon={Shield} text="Documentos de Identidad" sub="Clic en imagen para ampliar" />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '28px' }}>
                  <DocumentCard src={imgs.selfie} label="Selfie con cédula" onZoom={setLightbox} />
                  <DocumentCard src={imgs.front}  label="Cédula — Frente"   onZoom={setLightbox} />
                  <DocumentCard src={imgs.back}   label="Cédula — Reverso"  onZoom={setLightbox} />
                </div>

                {/* ── Documentos vehículo ── */}
                <SectionTitle icon={FileText} text="Documentos del Vehículo" sub="Clic en imagen para ampliar" />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '12px' }}>
                  <DocumentCard src={imgs.carnet} label="Carnet de Circulación" onZoom={setLightbox} landscape />
                  <DocumentCard src={imgs.poliza} label="Póliza de Seguro"      onZoom={setLightbox} landscape />
                </div>
              </div>

              {/* Footer */}
              <div style={{ padding: '16px 20px', borderTop: '1px solid #f3f4f6', display: 'flex', gap: '10px', flexShrink: 0, background: '#fafafa' }}>
                <button
                  onClick={() => setDialog('reject')}
                  disabled={processing}
                  style={{
                    flex: 1, padding: '14px', border: '2px solid #fecaca', borderRadius: '14px', background: '#fff5f5',
                    fontWeight: 900, fontSize: '13px', cursor: 'pointer', color: '#dc2626', fontFamily: 'Inter, system-ui, sans-serif',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                    opacity: processing ? 0.4 : 1, transition: 'all 0.15s',
                  }}
                >
                  <XCircle size={16} /> Rechazar
                </button>
                <button
                  onClick={() => setDialog('approve')}
                  disabled={processing}
                  style={{
                    flex: 2, padding: '14px', border: 'none', borderRadius: '14px',
                    background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: 'white',
                    fontWeight: 900, fontSize: '13px', cursor: 'pointer', fontFamily: 'Inter, system-ui, sans-serif',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                    boxShadow: '0 4px 14px rgba(34,197,94,0.35)',
                    opacity: processing ? 0.4 : 1, transition: 'all 0.15s',
                  }}
                >
                  <BadgeCheck size={16} /> Aprobar Conductor
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   SUBCOMPONENTES PUROS
   ═══════════════════════════════════════════════════════════════════════════ */

function SectionTitle({ icon: Icon, text, sub }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
      <div style={{ padding: '6px', borderRadius: '8px', background: '#f3f4f6', color: '#6b7280', display: 'flex' }}>
        <Icon size={13} />
      </div>
      <div>
        <span style={{ fontSize: '12px', fontWeight: 900, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{text}</span>
        {sub && <span style={{ fontSize: '11px', color: '#d1d5db', marginLeft: '8px' }}>{sub}</span>}
      </div>
    </div>
  );
}

function Chip({ label, value, mono, highlight }) {
  return (
    <div style={{ background: highlight ? '#eef2ff' : '#f9fafb', border: `1px solid ${highlight ? '#c7d2fe' : '#f3f4f6'}`, borderRadius: '12px', padding: '10px 12px' }}>
      <div style={{ fontSize: '9px', fontWeight: 900, color: highlight ? '#6366f1' : '#b3b8c4', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '3px' }}>{label}</div>
      <div style={{ fontSize: '14px', fontWeight: 800, color: highlight ? '#4f46e5' : '#111', fontFamily: mono ? 'ui-monospace, monospace' : 'inherit', letterSpacing: mono ? '0.08em' : 'normal' }}>
        {value || '—'}
      </div>
    </div>
  );
}

function DocumentCard({ src, label, onZoom, landscape = false }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const h = landscape ? '140px' : '200px';

  if (!src || error) {
    return (
      <div>
        <div style={{ fontSize: '10px', fontWeight: 900, color: '#b3b8c4', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>{label}</div>
        <div style={{ height: h, borderRadius: '14px', background: '#f9fafb', border: '2px dashed #e5e7eb', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', color: '#d1d5db' }}>
          <FileText size={20} />
          <span style={{ fontSize: '11px', fontWeight: 600 }}>{error ? 'No se pudo cargar' : 'Sin documento'}</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ fontSize: '10px', fontWeight: 900, color: '#b3b8c4', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>{label}</div>
      <div
        onClick={() => onZoom({ src, label })}
        style={{
          height: h, borderRadius: '14px', overflow: 'hidden', cursor: 'zoom-in',
          background: '#111827', border: '1px solid #1f2937', position: 'relative',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        }}
        className="group"
      >
        {!loaded && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Loader2 size={18} className="animate-spin" style={{ color: '#4b5563' }} />
          </div>
        )}
        <img
          src={src}
          alt={label}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          style={{
            position: 'absolute', inset: '4px',
            width: 'calc(100% - 8px)', height: 'calc(100% - 8px)',
            objectFit: 'contain', borderRadius: '10px',
            opacity: loaded ? 1 : 0, transition: 'opacity 0.3s, transform 0.3s',
          }}
        />
        {/* Hover overlay */}
        <div
          style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}
          className="group-hover:bg-black/30"
        >
          <div className="opacity-0 group-hover:opacity-100" style={{ background: 'rgba(255,255,255,0.9)', borderRadius: '12px', padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '5px', transition: 'opacity 0.2s', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
            <ZoomIn size={14} style={{ color: '#111' }} />
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#111' }}>Ampliar</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerificationsPanel;
