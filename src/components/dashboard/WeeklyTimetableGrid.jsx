import React from 'react';
import { DAYS_OF_WEEK, DAY_LABELS, PERIOD_TIMES } from '../../data/schemaMeta';
import { useData } from '../../context/DataContext';

export default function WeeklyTimetableGrid({ slots = [], showFaculty = true, showSection = false }) {
  const { getOffering, getCourse, getFaculty, getSection, getProgram } = useData();
  const periods = [1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="timetable-wrap">
      <table className="timetable-grid">
        <thead>
          <tr>
            <th style={{ width: 96 }}>Day</th>
            {periods.map((p) => (
              <th key={p}>
                <div>Period {p}</div>
                <div style={{ fontSize: 10.5, fontWeight: 400, color: '#CBD5E1', marginTop: 2 }}>
                  {PERIOD_TIMES[p]}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DAYS_OF_WEEK.map((day) => (
            <tr key={day}>
              <td className="timetable-day-cell">{DAY_LABELS[day].slice(0, 3)}</td>
              {periods.map((period) => {
                const matching = slots.filter(
                  (s) => s.day_of_week === day && Number(s.period_no) === period
                );
                return (
                  <td key={`${day}-${period}`}>
                    {matching.length === 0 ? (
                      <div className="slot-empty">—</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {matching.map((slot) => {
                          const offering = getOffering(slot.offering_id);
                          const course = offering ? getCourse(offering.course_id) : null;
                          const faculty = offering ? getFaculty(offering.faculty_id) : null;
                          const section = offering ? getSection(offering.section_id) : null;
                          const program = section ? getProgram(section.program_id) : null;
                          const typeClass =
                            course?.type === 'LAB'
                              ? 'lab'
                              : course?.type === 'ELECTIVE'
                              ? 'elective'
                              : '';

                          return (
                            <div key={slot.slot_id} className={`slot-card ${typeClass}`}>
                              <span className="slot-code">{course?.code || 'N/A'}</span>
                              <span className="slot-name">{course?.name || 'Course'}</span>
                              <span className="slot-meta">Room {slot.room}</span>
                              {showSection && section && (
                                <span className="slot-meta">
                                  {program?.code} · Sec {section.name}
                                </span>
                              )}
                              {showFaculty && faculty && (
                                <span className="slot-meta">{faculty.name}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
