import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

function formatMoney(value) {
  return Number(value).toLocaleString('fr-FR');
}

export default function EvolutionChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="empty-message">Pas assez de données pour l'évolution.</p>;
  }

  return (
    <div className="chart-container">
      <h3>Évolution sur {data.length} mois</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ left: 20, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border, #E5E7EB)" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={formatMoney} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(value, name) => [`${formatMoney(value)} Ar`, name]} />
          <Legend />
          <Line type="monotone" dataKey="revenue" name="Revenus" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="total_expenses" name="Dépenses" stroke="#EF4444" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="balance" name="Solde" stroke="#6366F1" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
