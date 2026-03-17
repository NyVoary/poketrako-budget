import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

function formatMoney(value) {
  return Number(value).toLocaleString('fr-FR');
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(255,255,255,0.95)',
      backdropFilter: 'blur(12px)',
      border: '1px solid rgba(99,102,241,0.15)',
      borderRadius: '12px',
      padding: '10px 14px',
      boxShadow: '0 8px 24px rgba(99,102,241,0.12)',
      fontSize: '0.82rem',
    }}>
      <div style={{ fontWeight: 700, marginBottom: 4 }}>{label}</div>
      {payload.map((entry, i) => (
        <div key={i} style={{ color: entry.color, marginTop: 2 }}>
          {entry.name}: {formatMoney(entry.value)} Ar
        </div>
      ))}
    </div>
  );
};

export default function ComparisonChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="empty-message">Aucune donnée de comparaison.</p>;
  }

  return (
    <div className="chart-container">
      <h3>Prévu vs Réel</h3>
      <ResponsiveContainer width="100%" height={Math.max(200, data.length * 54)}>
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.08)" horizontal={false} />
          <XAxis type="number" tickFormatter={formatMoney} tick={{ fontSize: 11, fill: '#6B7294' }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12, fill: '#1E1B4B', fontWeight: 600 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: '0.8rem', fontWeight: 600 }} />
          <Bar dataKey="planned" name="Prévu" fill="#8B5CF6" radius={[0, 8, 8, 0]} barSize={16} />
          <Bar dataKey="actual" name="Réel" fill="#10B981" radius={[0, 8, 8, 0]} barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
