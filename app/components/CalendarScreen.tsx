"use client";

import { CalendarDays, ChevronLeft, ChevronRight, Clock3, Plus, Trash2, X } from "lucide-react";
import { useMemo, useState, type CSSProperties } from "react";
import {
  getCalendarAgendaEntries,
  getUpcomingAgendaEntries,
  localDateKey,
  type CalendarAgendaEntry,
  type TaskDueAgendaEntry,
} from "../calendarAgenda";
import { useI18n } from "../i18n";
import type { CalendarEvent, CalendarEventType, WorkspaceStore } from "../types";

interface CalendarScreenProps {
  store: WorkspaceStore;
  initialEntryId?: string;
  onSave: (event: CalendarEvent) => void;
  onDelete: (id: string) => void;
  onNewId: () => string;
}

const eventTypes: CalendarEventType[] = ["meeting", "planned", "note"];

export function CalendarScreen({ store, initialEntryId, onSave, onDelete, onNewId }: CalendarScreenProps) {
  const { language, locale } = useI18n();
  const tr = language === "tr";
  const today = localDateKey(new Date());
  const calendarEntries = useMemo(() => getCalendarAgendaEntries(store), [store]);
  const initialAgendaEntry = initialEntryId ? calendarEntries.find((item) => item.id === initialEntryId) : undefined;
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [editing, setEditing] = useState<CalendarEvent | null>(() => {
    if (initialAgendaEntry?.kind !== "event") return null;
    return store.calendarEvents.find((item) => item.id === initialAgendaEntry.eventId) ?? null;
  });
  const [taskDetails, setTaskDetails] = useState<TaskDueAgendaEntry | null>(() => initialAgendaEntry?.kind === "task" ? initialAgendaEntry : null);
  const upcoming = useMemo(() => getUpcomingAgendaEntries(store, { limit: 8 }), [store]);
  const entriesByDate = useMemo(() => {
    const result = new Map<string, CalendarAgendaEntry[]>();
    calendarEntries.forEach((entry) => result.set(entry.date, [...(result.get(entry.date) ?? []), entry]));
    return result;
  }, [calendarEntries]);
  const cells = useMemo(() => {
    const first = new Date(month);
    const mondayIndex = (first.getDay() + 6) % 7;
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - mondayIndex);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return { date, key: localDateKey(date), currentMonth: date.getMonth() === month.getMonth() };
    });
  }, [month]);

  const openNew = (date = today) => {
    setTaskDetails(null);
    setEditing({
      id: onNewId(),
      title: "",
      date,
      type: "planned",
      note: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const openEntry = (entry: CalendarAgendaEntry) => {
    if (entry.kind === "task") {
      setEditing(null);
      setTaskDetails(entry);
      return;
    }
    const event = store.calendarEvents.find((item) => item.id === entry.eventId);
    if (event) {
      setTaskDetails(null);
      setEditing(event);
    }
  };

  const entryContext = (entry: CalendarAgendaEntry) => {
    if (entry.kind === "task") return `${entry.workspaceName} · ${entry.projectName} · ${entry.boardTitle}`;
    if (entry.startTime) return `${entry.startTime}${entry.endTime ? `–${entry.endTime}` : ""}`;
    return tr ? "Tüm gün" : "All day";
  };

  return (
    <main className="shell-page calendar-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">{tr ? "ZAMAN YÖNETİMİ" : "TIME MANAGEMENT"}</span>
          <h1>{tr ? "Ortak Takvim" : "Shared Calendar"}</h1>
          <p>{tr ? "Tüm çalışma alanlarınızdaki planları ve görev son tarihlerini çakışmaları fark ederek yönetin." : "Manage plans and task due dates across all workspaces and spot scheduling conflicts."}</p>
        </div>
        <button className="primary-button large" onClick={() => openNew()}><Plus size={17} /> {tr ? "Etkinlik ekle" : "Add event"}</button>
      </header>

      <div className="calendar-layout">
        <section className="calendar-card">
          <header className="calendar-toolbar">
            <button className="icon-button" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label={tr ? "Önceki ay" : "Previous month"}><ChevronLeft size={18} /></button>
            <h2>{new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month)}</h2>
            <button className="icon-button" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label={tr ? "Sonraki ay" : "Next month"}><ChevronRight size={18} /></button>
            <button className="text-button" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>{tr ? "Bugün" : "Today"}</button>
          </header>
          <div className="calendar-weekdays">
            {Array.from({ length: 7 }, (_, index) => {
              const date = new Date(2026, 0, 5 + index);
              return <span key={index}>{new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date)}</span>;
            })}
          </div>
          <div className="calendar-grid">
            {cells.map((cell) => {
              const entries = entriesByDate.get(cell.key) ?? [];
              const cellLabel = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(cell.date);
              return (
                <div
                  key={cell.key}
                  className={`calendar-day ${cell.currentMonth ? "" : "outside"} ${cell.key === today ? "today" : ""}`}
                >
                  <button
                    type="button"
                    className="calendar-day-create"
                    onClick={() => openNew(cell.key)}
                    aria-label={tr ? `${cellLabel} tarihine etkinlik ekle` : `Add an event on ${cellLabel}`}
                  >
                    <strong>{cell.date.getDate()}</strong>
                  </button>
                  <span className="calendar-cell-events">
                    {entries.slice(0, 3).map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        className={`calendar-entry-chip ${entry.kind === "task" ? "task" : entry.type}`}
                        style={entry.kind === "task" ? { "--workspace-color": entry.workspaceColor } as CSSProperties : undefined}
                        title={`${entry.title} · ${entryContext(entry)}`}
                        aria-label={`${entry.title}. ${entryContext(entry)}`}
                        onClick={(event) => { event.stopPropagation(); openEntry(entry); }}
                      >
                        {entry.title}
                      </button>
                    ))}
                    {entries.length > 3 && <em>+{entries.length - 3}</em>}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="upcoming-card">
          <header><CalendarDays size={19} /><div><span className="eyebrow">{tr ? "YAKLAŞANLAR" : "UPCOMING"}</span><h2>{tr ? "Sıradaki planlar" : "Next plans"}</h2></div></header>
          <div className="upcoming-list">
            {upcoming.map((entry) => (
              <button key={entry.id} type="button" className="upcoming-entry" onClick={() => openEntry(entry)}>
                <time>{new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(new Date(`${entry.date}T12:00:00`))}</time>
                <span className="upcoming-entry-copy">
                  <strong>{entry.title}</strong>
                  <small>{entry.kind === "task" && <i className="agenda-workspace-dot" style={{ background: entry.workspaceColor }} />}{entryContext(entry)}</small>
                </span>
              </button>
            ))}
            {upcoming.length === 0 && <p className="calendar-empty">{tr ? "Yaklaşan kayıt yok." : "No upcoming entries."}</p>}
          </div>
        </aside>
      </div>

      {editing && (
        <EventEditor
          event={editing}
          onClose={() => setEditing(null)}
          onDelete={store.calendarEvents.some((event) => event.id === editing.id) ? () => { onDelete(editing.id); setEditing(null); } : undefined}
          onSave={(event) => { onSave({ ...event, updatedAt: new Date().toISOString() }); setEditing(null); }}
        />
      )}
      {taskDetails && <TaskDetails entry={taskDetails} onClose={() => setTaskDetails(null)} />}
    </main>
  );
}

function EventEditor({ event, onClose, onSave, onDelete }: { event: CalendarEvent; onClose: () => void; onSave: (event: CalendarEvent) => void; onDelete?: () => void }) {
  const { language } = useI18n();
  const tr = language === "tr";
  const [draft, setDraft] = useState(event);
  const typeLabels: Record<CalendarEventType, string> = { meeting: tr ? "Toplantı" : "Meeting", planned: tr ? "Planlı iş" : "Planned work", note: tr ? "Not" : "Note" };
  return (
    <div className="modal-scrim" onMouseDown={onClose}>
      <section className="modal-card event-editor" onMouseDown={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label={tr ? "Takvim kaydı" : "Calendar entry"}>
        <header><div><span className="eyebrow">{tr ? "ORTAK AJANDA" : "SHARED AGENDA"}</span><h2>{event.title ? tr ? "Etkinliği düzenle" : "Edit event" : tr ? "Yeni etkinlik" : "New event"}</h2></div><Clock3 size={20} /></header>
        <div className="modal-content">
          <p className="calendar-global-note">{tr ? "Bu kayıt tüm çalışma alanlarında görünür." : "This entry is visible in every workspace."}</p>
          <label className="field-label">{tr ? "Başlık" : "Title"}<input autoFocus value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
          <div className="field-grid">
            <label className="field-label">{tr ? "Tarih" : "Date"}<input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></label>
            <label className="field-label">{tr ? "Tür" : "Type"}<select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as CalendarEventType })}>{eventTypes.map((type) => <option key={type} value={type}>{typeLabels[type]}</option>)}</select></label>
          </div>
          <div className="field-grid">
            <label className="field-label">{tr ? "Başlangıç" : "Start"}<input type="time" value={draft.startTime ?? ""} onChange={(e) => setDraft({ ...draft, startTime: e.target.value || undefined })} /></label>
            <label className="field-label">{tr ? "Bitiş" : "End"}<input type="time" value={draft.endTime ?? ""} onChange={(e) => setDraft({ ...draft, endTime: e.target.value || undefined })} /></label>
          </div>
          <label className="field-label">{tr ? "Kısa not" : "Short note"}<textarea rows={3} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></label>
          <div className="modal-actions">
            {onDelete && <button className="danger-ghost" onClick={onDelete}><Trash2 size={15} /> {tr ? "Sil" : "Delete"}</button>}
            <div className="spacer" />
            <button className="secondary-button" onClick={onClose}>{tr ? "Vazgeç" : "Cancel"}</button>
            <button className="primary-button" disabled={!draft.title.trim() || !draft.date} onClick={() => onSave({ ...draft, title: draft.title.trim() })}>{tr ? "Kaydet" : "Save"}</button>
          </div>
        </div>
      </section>
    </div>
  );
}

function TaskDetails({ entry, onClose }: { entry: TaskDueAgendaEntry; onClose: () => void }) {
  const { language, locale } = useI18n();
  const tr = language === "tr";
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${entry.date}T12:00:00`));
  return (
    <div className="modal-scrim" onMouseDown={onClose}>
      <section className="modal-card task-due-details" onMouseDown={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label={tr ? "Görev son tarihi ayrıntıları" : "Task due date details"}>
        <header>
          <div><span className="eyebrow">{tr ? "KANBAN KAYNAKLI" : "FROM KANBAN"}</span><h2>{entry.title}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label={tr ? "Kapat" : "Close"}><X size={18} /></button>
        </header>
        <div className="modal-content task-due-content">
          <dl>
            <div><dt>{tr ? "Son tarih" : "Due date"}</dt><dd>{date}</dd></div>
            <div><dt>{tr ? "Çalışma alanı" : "Workspace"}</dt><dd><i className="agenda-workspace-dot" style={{ background: entry.workspaceColor }} />{entry.workspaceName}</dd></div>
            <div><dt>{tr ? "Proje" : "Project"}</dt><dd>{entry.projectName}</dd></div>
            <div><dt>{tr ? "Kanban panosu" : "Kanban board"}</dt><dd>{entry.boardTitle}</dd></div>
          </dl>
          <p className="calendar-readonly-note">{tr ? "Bu kayıt Kanban görevinden gelir. Takvimden değiştirilemez veya silinemez; güncelleme kaynak görev üzerinde yapılır." : "This entry comes from a Kanban task. It cannot be changed or deleted from the calendar; update it on the source task."}</p>
          <div className="modal-actions"><div className="spacer" /><button className="primary-button" onClick={onClose}>{tr ? "Kapat" : "Close"}</button></div>
        </div>
      </section>
    </div>
  );
}
