import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, Area, AreaChart } from 'recharts';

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

export default function EvolutionChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="empty-message">Pas assez de données pour l'évolution.</p>;
  }

  return (
    <div className="chart-container">
      <h3>Évolution sur {data.length} mois</h3>
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data} margin={{ left: 20, right: 20, top: 10 }}>
          <defs>
            <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradExpenses" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradBalance" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366F1" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.06)" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6B7294', fontWeight: 500 }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={formatMoney} tick={{ fontSize: 11, fill: '#6B7294' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: '0.8rem', fontWeight: 600 }} />
          <Area type="monotone" dataKey="revenue" name="Revenus" stroke="#10B981" strokeWidth={2.5} fill="url(#gradRevenue)" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
          <Area type="monotone" dataKey="total_expenses" name="Dépenses" stroke="#EF4444" strokeWidth={2.5} fill="url(#gradExpenses)" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
          <Area type="monotone" dataKey="balance" name="Solde" stroke="#6366F1" strokeWidth={2.5} fill="url(#gradBalance)" dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
