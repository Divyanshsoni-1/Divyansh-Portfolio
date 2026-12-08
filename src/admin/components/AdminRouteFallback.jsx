import '../styles/AdminShared.css';

export default function AdminRouteFallback({ label = 'Verifying Studio Session...' }) {
  return (
    <div className="adm-loading-screen" role="status" aria-live="polite">
      <div className="adm-loading-screen__panel">
        <span className="adm-eyebrow">DIVYANSH SONI // CMS</span>
        <p className="adm-loading-screen__text">{label}</p>
      </div>
    </div>
  );
}
