const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

async function downloadPdf(path, filename) {
  const token = localStorage.getItem('auth_token');

  const response = await fetch(`${BASE_URL}/api${path}`, {
    headers: {
      'Accept': 'application/pdf',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    throw new Error('Erreur lors de la génération du PDF.');
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export const exportsService = {
  etatDeCaisse: (monthId) =>
    downloadPdf(`/exports/months/${monthId}/etat-caisse`, `etat-caisse-${monthId}.pdf`),

  depensesMensuelles: (monthId) =>
    downloadPdf(`/exports/months/${monthId}/depenses`, `depenses-${monthId}.pdf`),

  chargesFixes: () =>
    downloadPdf('/exports/charges-fixes', 'charges-fixes.pdf'),
};
