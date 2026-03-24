import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';

function formatMoney(amount) {
  return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export default function TransactionCalendar({ transactions, month, onDateClick }) {
  const calendarEvents = transactions.map(t => ({
    id: String(t.id),
    title: `${t.type === 'expense' ? '-' : '+'}${formatMoney(t.amount)} Ar`,
    start: t.date,
    classNames: [t.type === 'expense' ? 'tx-expense' : 'tx-income'],
    extendedProps: { transaction: t },
  }));

  const initialDate = month
    ? `${month.year}-${String(month.month).padStart(2, '0')}-01`
    : undefined;

  return (
    <div className="transaction-calendar">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        initialDate={initialDate}
        events={calendarEvents}
        dateClick={info => onDateClick?.(info.dateStr)}
        locale="fr"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: '',
        }}
        buttonText={{ today: "Aujourd'hui" }}
        height="auto"
      />
    </div>
  );
}
