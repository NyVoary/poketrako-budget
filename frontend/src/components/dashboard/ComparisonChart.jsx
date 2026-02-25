import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

function formatMoney(value) {
  return Number(value).toLocaleString('fr-FR');
}

export default function ComparisonChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="empty-message">Aucune donnée de comparaison.</p>;
  }

  return (
    <div className="chart-container">
      <h3>Prévu vs Réel</h3>
      <ResponsiveContainer width="100%" height={Math.max(200, data.length * 50)}>
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border, #E5E7EB)" />
          <XAxis type="number" tickFormatter={formatMoney} />
          <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value, name) => [`${formatMoney(value)} Ar`, name]} />
          <Legend />
          <Bar dataKey="planned" name="Prévu" fill="#6366F1" radius={[0, 4, 4, 0]} />
          <Bar dataKey="actual" name="Réel" fill="#10B981" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
