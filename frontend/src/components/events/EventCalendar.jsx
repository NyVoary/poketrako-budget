import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';

export default function EventCalendar({ events, onEventClick }) {
  const calendarEvents = events.map(evt => ({
    id: String(evt.id),
    title: evt.name,
    start: evt.start_date,
    end: evt.end_date
      ? new Date(new Date(evt.end_date).getTime() + 86400000).toISOString().split('T')[0]
      : undefined,
    extendedProps: { event: evt },
  }));

  function handleEventClick(info) {
    onEventClick?.(info.event.extendedProps.event);
  }

  return (
    <div className="event-calendar">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        events={calendarEvents}
        eventClick={handleEventClick}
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
