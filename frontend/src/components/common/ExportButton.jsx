import { useState } from 'react';

export default function ExportButton({ onClick, label = 'Exporter PDF' }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleClick() {
    setLoading(true);
    setError('');
    try {
      await onClick();
    } catch {
      setError('Erreur lors de l\'export.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        className="btn btn-export"
        onClick={handleClick}
        disabled={loading}
        title={label}
      >
        {loading ? 'Export...' : label}
      </button>
      {error && <span style={{ color: '#c62828', fontSize: '0.8em', marginLeft: 6 }}>{error}</span>}
    </>
  );
}
