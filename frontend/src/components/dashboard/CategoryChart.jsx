import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#6366F1', '#8B5CF6', '#D946EF', '#EC4899', '#10B981', '#06B6D4', '#F59E0B', '#3B82F6'];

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
      <div style={{ color: payload[0]?.color || '#6366F1' }}>
        {formatMoney(payload[0].value)} Ar
      </div>
    </div>
  );
};

export default function CategoryChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="empty-message">Aucune dépense ce mois.</p>;
  }

  return (
    <div className="chart-container">
      <h3>Dépenses par catégorie</h3>
      <ResponsiveContainer width="100%" height={Math.max(200, data.length * 44)}>
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
          <XAxis type="number" tickFormatter={formatMoney} tick={{ fontSize: 11, fill: '#6B7294' }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12, fill: '#1E1B4B', fontWeight: 600 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="amount" radius={[0, 8, 8, 0]} barSize={20}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
