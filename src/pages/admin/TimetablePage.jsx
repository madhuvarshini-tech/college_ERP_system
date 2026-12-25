import React, { useState, useMemo } from 'react';
import { Plus, Trash, CalendarBlank, Table } from '@phosphor-icons/react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { useModal } from '../../hooks/useModal';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Tabs from '../../components/common/Tabs';
import Badge from '../../components/common/Badge';
import DataTable from '../../components/tables/DataTable';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormField from '../../components/forms/FormField';
import WeeklyTimetableGrid from '../../components/dashboard/WeeklyTimetableGrid';
import { DAYS_OF_WEEK, DAY_LABELS, PERIOD_TIMES } from '../../data/schemaMeta';

export default function TimetablePage() {
  const { db, getOffering, getCourse, getFaculty, getSection, getProgram, addRecord, deleteRecord } = useData();
  const { toast } = useToast();
  const [view, setView] = useState('grid');
  const [sectionFilter, setSectionFilter] = useState(String(db.SECTIONS[0]?.section_id || ''));
  const [form, setForm] = useState({ offering_id: '', day_of_week: 'MON', period_no: 1, room: '' });
  const editModal = useModal();
  const deleteModal = useModal();

  const filteredSlots = useMemo(() => {
    if (!sectionFilter) return db.TIMETABLE_SLOTS;
    return db.TIMETABLE_SLOTS.filter((slot) => {
      const off = getOffering(slot.offering_id);
      return off && String(off.section_id) === sectionFilter;
    });
  }, [db.TIMETABLE_SLOTS, sectionFilter, getOffering]);

  const enrichedSlots = useMemo(
    () =>
      filteredSlots.map((slot) => {
        const off = getOffering(slot.offering_id);
        const course = off ? getCourse(off.course_id) : null;
        const fac = off ? getFaculty(off.faculty_id) : null;
        const sec = off ? getSection(off.section_id) : null;
        const prog = sec ? getProgram(sec.program_id) : null;
        return {
          ...slot,
          course_label: course ? `${course.code} — ${course.name}` : '—',
          faculty_name: fac?.name || '—',
          section_label: sec ? `${prog?.code || ''} · Sec ${sec.name}` : '—',
          day_label: DAY_LABELS[slot.day_of_week] || slot.day_of_week,
          time_label: PERIOD_TIMES[slot.period_no] || '',
        };
      }),
    [filteredSlots, getOffering, getCourse, getFaculty, getSection, getProgram]
  );

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.room.trim()) {
      toast.error('Room required', 'Enter a classroom or lab room number.');
      return;
    }
    addRecord('TIMETABLE_SLOTS', 'slot_id', {
      offering_id: Number(form.offering_id),
      day_of_week: form.day_of_week,
      period_no: Number(form.period_no),
      room: form.room.trim().toUpperCase(),
    });
    toast.success('Timetable slot added');
    editModal.close();
  };

  const columns = [
    { key: 'day_label', header: 'Day', sortable: true, render: (r) => <span className="fw-600">{r.day_label}</span> },
    { key: 'period_no', header: 'Period', sortable: true, render: (r) => <span className="tabular">Period {r.period_no} ({r.time_label})</span> },
    { key: 'course_label', header: 'Course', sortable: true },
    { key: 'faculty_name', header: 'Faculty', sortable: true },
    { key: 'section_label', header: 'Section', sortable: true },
    { key: 'room', header: 'Room', sortable: true, render: (r) => <Badge variant="navy">{r.room}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <Button variant="ghost" size="sm" iconOnly icon={Trash} aria-label="Delete slot" onClick={() => deleteModal.open(r)} />
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Timetable Management"
        subtitle="Create and manage TIMETABLE_SLOTS across days, periods, rooms, and course offerings."
        actions={
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              setForm({
                offering_id: db.COURSE_OFFERINGS[0]?.offering_id || '',
                day_of_week: 'MON',
                period_no: 1,
                room: '',
              });
              editModal.open(null);
            }}
          >
            Add Slot
          </Button>
        }
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <Tabs
          activeTab={view}
          onChange={setView}
          tabs={[
            { id: 'grid', label: 'Weekly Grid', icon: CalendarBlank },
            { id: 'list', label: 'Slot Table', icon: Table, count: enrichedSlots.length },
          ]}
        />
        <select
          className="toolbar-filter-select"
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
          aria-label="Filter by section"
        >
          <option value="">All Sections</option>
          {db.SECTIONS.map((s) => {
            const p = getProgram(s.program_id);
            return (
              <option key={s.section_id} value={String(s.section_id)}>
                {p?.code} · Sec {s.name} ({s.batch_year})
              </option>
            );
          })}
        </select>
      </div>

      {view === 'grid' ? (
        <Card title="Weekly Class Schedule" subtitle="Blue: Theory · Green: Lab · Amber: Elective">
          <WeeklyTimetableGrid slots={filteredSlots} showFaculty showSection={!sectionFilter} />
        </Card>
      ) : (
        <DataTable
          data={enrichedSlots}
          columns={columns}
          rowKey="slot_id"
          searchKeys={['course_label', 'faculty_name', 'room', 'day_label']}
          searchPlaceholder="Search course, faculty, or room..."
        />
      )}

      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.close}
        title="Add Timetable Slot"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={editModal.close}>Cancel</Button>
            <Button variant="primary" type="submit" form="slot-form">Add Slot</Button>
          </>
        }
      >
        <form id="slot-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField
            label="Course Offering"
            name="offering_id"
            type="select"
            value={form.offering_id}
            onChange={(e) => setForm({ ...form, offering_id: e.target.value })}
            options={db.COURSE_OFFERINGS.map((o) => {
              const c = getCourse(o.course_id);
              const s = getSection(o.section_id);
              return { value: o.offering_id, label: `${c?.code} — Sec ${s?.name} (Sem ${o.semester})` };
            })}
            required
          />
          <FormField
            label="Day of Week"
            name="day_of_week"
            type="select"
            value={form.day_of_week}
            onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}
            options={DAYS_OF_WEEK.map((d) => ({ value: d, label: DAY_LABELS[d] }))}
          />
          <FormField
            label="Period Number"
            name="period_no"
            type="select"
            value={form.period_no}
            onChange={(e) => setForm({ ...form, period_no: e.target.value })}
            options={[1, 2, 3, 4, 5, 6, 7].map((p) => ({ value: p, label: `Period ${p} (${PERIOD_TIMES[p]})` }))}
          />
          <FormField
            label="Room"
            name="room"
            value={form.room}
            onChange={(e) => setForm({ ...form, room: e.target.value })}
            placeholder="e.g. AB-201"
            required
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        title="Remove Timetable Slot"
        message={`Delete ${deleteModal.data?.day_label} Period ${deleteModal.data?.period_no} (${deleteModal.data?.course_label})?`}
        confirmLabel="Remove"
        onConfirm={() => {
          deleteRecord('TIMETABLE_SLOTS', 'slot_id', deleteModal.data.slot_id);
          toast.success('Timetable slot removed');
        }}
      />
    </div>
  );
}
