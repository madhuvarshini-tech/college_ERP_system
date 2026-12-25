import React, { useMemo, useState } from 'react';
import {
  DownloadSimple,
  Eye,
  ArrowCounterClockwise,
  ArrowRight,
  ClockCounterClockwise,
  ChalkboardTeacher,
  ShieldCheck,
  CheckSquare,
  EnvelopeOpen,
} from '@phosphor-icons/react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { useModal } from '../../hooks/useModal';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import DataTable from '../../components/tables/DataTable';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { formatDateTime } from '../../utils/formatters';

const ACTION_TYPES = [
  'Attendance Marked',
  'Attendance Corrected',
];

const STATUS_BADGE = {
  SUCCESS: 'success',
  WARNING: 'warning',
  INFO: 'info',
  FAILED: 'danger',
};

function isoDateOnly(ts) {
  return String(ts || '').slice(0, 10);
}

function getOccupation(log) {
  if (log.occupation) return log.occupation;
  if (log.user_role === 'ADMIN') return 'System Administrator';
  if (log.user_role === 'FACULTY') return 'Faculty Member';
  return 'Staff';
}

export default function AuditLogPage() {
  const { db, getDept } = useData();
  const { toast } = useToast();
  const detailModal = useModal();

  const [deptFilter, setDeptFilter] = useState('');
  const [datePreset, setDatePreset] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [dateError, setDateError] = useState('');

  const [appliedRange, setAppliedRange] = useState({ from: '', to: '', preset: 'ALL' });
  const [roleFilter, setRoleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Only Attendance marking & modification logs by Faculty & Administrator (no leave/other modules, no student access)
  const allLogs = useMemo(() => {
    const raw = (db._systemAuditLogs || []).filter(
      (l) =>
        l.user_role !== 'STUDENT' &&
        (l.action_type === 'Attendance Marked' || l.action_type === 'Attendance Corrected')
    );
    return raw.map((log) => {
      const dept = log.department_id ? getDept(log.department_id) : null;
      return {
        ...log,
        occupation: getOccupation(log),
        department_name: dept ? `${dept.code} — ${dept.name}` : 'Institution-Wide',
        department_code: dept?.code || 'ALL',
      };
    });
  }, [db._systemAuditLogs, getDept]);

  const stats = useMemo(() => {
    return {
      total: allLogs.length,
      faculty: allLogs.filter((l) => l.user_role === 'FACULTY').length,
      admin: allLogs.filter((l) => l.user_role === 'ADMIN').length,
      corrected: allLogs.filter((l) => l.action_type === 'Attendance Corrected').length,
      marked: allLogs.filter((l) => l.action_type === 'Attendance Marked').length,
    };
  }, [allLogs]);

  const handlePresetChange = (preset) => {
    setDatePreset(preset);
    setDateError('');
    const today = new Date();
    const toIso = today.toISOString().slice(0, 10);

    if (preset === 'ALL') {
      setFromDate('');
      setToDate('');
      setAppliedRange({ from: '', to: '', preset: 'ALL' });
    } else if (preset === 'TODAY') {
      setFromDate(toIso);
      setToDate(toIso);
      setAppliedRange({ from: toIso, to: toIso, preset: 'TODAY' });
    } else if (preset === '7D') {
      const d = new Date(today);
      d.setDate(d.getDate() - 6);
      const fromIso = d.toISOString().slice(0, 10);
      setFromDate(fromIso);
      setToDate(toIso);
      setAppliedRange({ from: fromIso, to: toIso, preset: '7D' });
    } else if (preset === '30D') {
      const d = new Date(today);
      d.setDate(d.getDate() - 29);
      const fromIso = d.toISOString().slice(0, 10);
      setFromDate(fromIso);
      setToDate(toIso);
      setAppliedRange({ from: fromIso, to: toIso, preset: '30D' });
    }
  };

  const handleApplyDateFilter = () => {
    if (fromDate && toDate && new Date(toDate) < new Date(fromDate)) {
      setDateError('To Date cannot be earlier than From Date.');
      toast.error('Invalid Date Range', 'To Date must be on or after From Date.');
      return;
    }
    setDateError('');
    setDatePreset('CUSTOM');
    setAppliedRange({ from: fromDate, to: toDate, preset: 'CUSTOM' });
  };

  const handleResetFilters = () => {
    setDeptFilter('');
    setDatePreset('ALL');
    setFromDate('');
    setToDate('');
    setDateError('');
    setAppliedRange({ from: '', to: '', preset: 'ALL' });
    setRoleFilter('');
    setActionFilter('');
    setStatusFilter('');
  };

  const filteredLogs = useMemo(() => {
    return allLogs.filter((log) => {
      if (deptFilter && String(log.department_id) !== deptFilter) return false;
      const logDate = isoDateOnly(log.timestamp);
      if (appliedRange.from && logDate < appliedRange.from) return false;
      if (appliedRange.to && logDate > appliedRange.to) return false;
      if (roleFilter && log.user_role !== roleFilter) return false;
      if (actionFilter && log.action_type !== actionFilter) return false;
      if (statusFilter && log.status !== statusFilter) return false;
      return true;
    });
  }, [allLogs, deptFilter, appliedRange, roleFilter, actionFilter, statusFilter]);

  const handleExportCsv = () => {
    if (filteredLogs.length === 0) {
      toast.warning('Nothing to export', 'No audit records match your current filters.');
      return;
    }
    const headers = [
      'Log ID',
      'Date and Time',
      'Changed Data Type',
      'Affected Record',
      'Previous Value',
      'Updated Value',
      'Changed By',
      'User ID',
      'Occupation',
      'Role',
      'Department',
      'Action Performed',
      'Reason',
      'Status',
    ];
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csvRows = [
      headers.map(escape).join(','),
      ...filteredLogs.map((l) =>
        [
          l.audit_id,
          l.timestamp,
          l.module,
          l.affected_record_id,
          l.previous_value,
          l.new_value,
          l.user_name,
          l.user_id,
          l.occupation,
          l.user_role,
          l.department_name,
          l.action_type,
          l.reason,
          l.status,
        ]
          .map(escape)
          .join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `college-erp-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('CSV Exported', `Exported ${filteredLogs.length} filtered audit record(s).`);
  };

  const columns = [
    { key: 'audit_id', header: 'Log ID', sortable: true, render: (r) => <span className="mono fw-600">{r.audit_id}</span> },
    { key: 'timestamp', header: 'Date & Time', sortable: true, render: (r) => <span className="tabular">{formatDateTime(r.timestamp)}</span> },
    {
      key: 'module',
      header: 'Data Type & Record',
      sortable: true,
      render: (r) => (
        <div>
          <div className="fw-600">{r.module}</div>
          <div className="mono text-muted" style={{ fontSize: 11.5 }}>{r.affected_record_id}</div>
        </div>
      ),
    },
    {
      key: 'change',
      header: 'Changed Data (Before → After)',
      render: (r) => (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Badge variant="neutral">{r.previous_value}</Badge>
          <ArrowRight size={13} weight="bold" className="text-muted" />
          <Badge variant="success">{r.new_value}</Badge>
        </div>
      ),
    },
    {
      key: 'user_name',
      header: 'Changed By',
      sortable: true,
      render: (r) => (
        <div>
          <div className="fw-600">{r.user_name}</div>
          <div className="mono text-muted" style={{ fontSize: 11.5 }}>{r.user_id}</div>
        </div>
      ),
    },
    {
      key: 'occupation',
      header: 'Occupation & Role',
      sortable: true,
      render: (r) => (
        <div>
          <div style={{ fontSize: 12.5 }}>{r.occupation}</div>
          <Badge variant="navy" style={{ marginTop: 2 }}>{r.user_role}</Badge>
        </div>
      ),
    },
    { key: 'department_code', header: 'Dept', sortable: true, render: (r) => <Badge variant="neutral">{r.department_code}</Badge> },
    { key: 'action_type', header: 'Action', sortable: true },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (r) => <Badge variant={STATUS_BADGE[r.status] || 'neutral'} dot>{r.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Details',
      render: (r) => (
        <Button variant="secondary" size="sm" icon={Eye} onClick={() => detailModal.open(r)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Audit Log Management"
        subtitle="Monitor, track and review attendance marking and modification logs across all departments."
        actions={
          <Button variant="primary" icon={DownloadSimple} onClick={handleExportCsv}>
            Export CSV ({filteredLogs.length})
          </Button>
        }
      />

      {/* Summary Statistics */}
      <div className="stats-grid cols-5">
        <StatCard label="Total Attendance Logs" value={stats.total} meta="All attendance events" icon={ClockCounterClockwise} />
        <StatCard label="Faculty Changes" value={stats.faculty} meta="Faculty attendance actions" icon={ChalkboardTeacher} tone="navy" />
        <StatCard label="Admin Changes" value={stats.admin} meta="Admin adjustments" icon={ShieldCheck} />
        <StatCard label="Attendance Corrected" value={stats.corrected} meta="Status modifications" icon={CheckSquare} tone="warning" />
        <StatCard label="Sessions Marked" value={stats.marked} meta="Completed class sessions" icon={EnvelopeOpen} tone="success" />
      </div>

      {/* Compact Filter Bar */}
      <Card compact>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {[
                { id: 'ALL', label: 'All Dates' },
                { id: 'TODAY', label: 'Today' },
                { id: '7D', label: 'Last 7 Days' },
                { id: '30D', label: 'Last 30 Days' },
              ].map((p) => (
                <Button
                  key={p.id}
                  variant={datePreset === p.id ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => handlePresetChange(p.id)}
                >
                  {p.label}
                </Button>
              ))}
            </div>
            <Button variant="ghost" size="sm" icon={ArrowCounterClockwise} onClick={handleResetFilters}>
              Reset Filters
            </Button>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              className="toolbar-filter-select"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="Filter by department"
            >
              <option value="">All Departments</option>
              {db.DEPARTMENTS.map((d) => (
                <option key={d.department_id} value={String(d.department_id)}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>

            <select
              className="toolbar-filter-select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by role"
            >
              <option value="">All Roles (Faculty &amp; Admin)</option>
              <option value="FACULTY">FACULTY</option>
              <option value="ADMIN">ADMIN</option>
            </select>

            <select
              className="toolbar-filter-select"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              aria-label="Filter by action type"
            >
              <option value="">All Action Types</option>
              {ACTION_TYPES.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>

            <select
              className="toolbar-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All Statuses</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="INFO">INFO</option>
              <option value="WARNING">WARNING</option>
            </select>

            <input
              type="date"
              className="toolbar-filter-select"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                if (dateError) setDateError('');
              }}
              aria-label="From Date"
              title="From Date"
            />
            <input
              type="date"
              className="toolbar-filter-select"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                if (dateError) setDateError('');
              }}
              aria-label="To Date"
              title="To Date"
            />
            <Button variant="navy" size="sm" onClick={handleApplyDateFilter} style={{ height: 36 }}>
              Apply Dates
            </Button>
          </div>
          {dateError && <div className="form-error">{dateError}</div>}
        </div>
      </Card>

      {/* Audit History Table */}
      <DataTable
        data={filteredLogs}
        columns={columns}
        rowKey="audit_id"
        searchKeys={['audit_id', 'user_id', 'user_name', 'occupation', 'department_name', 'action_type', 'module', 'affected_record_id', 'previous_value', 'new_value', 'reason']}
        searchPlaceholder="Search by who changed it, ID, occupation, data type, or record..."
        defaultSortKey="timestamp"
        defaultSortDir="desc"
        pageSize={8}
        emptyTitle="No matching audit records"
        emptyDescription="No audit logs match the selected filters."
      />

      {/* Detailed Activity Modal */}
      <Modal
        isOpen={detailModal.isOpen && Boolean(detailModal.data)}
        onClose={detailModal.close}
        title={detailModal.data ? `Audit Activity Details — ${detailModal.data.audit_id}` : 'Activity Details'}
        subtitle={detailModal.data ? `${detailModal.data.module} · ${detailModal.data.action_type}` : ''}
        size="md"
        footer={<Button variant="secondary" onClick={detailModal.close}>Close</Button>}
      >
        {detailModal.data && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">Audit Log ID</span>
                <span className="detail-value mono">{detailModal.data.audit_id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Date &amp; Time</span>
                <span className="detail-value tabular">{formatDateTime(detailModal.data.timestamp)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Changed By</span>
                <span className="detail-value">
                  {detailModal.data.user_name} ({detailModal.data.user_id})
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Occupation &amp; Role</span>
                <span className="detail-value">
                  {detailModal.data.occupation} · <Badge variant="navy">{detailModal.data.user_role}</Badge>
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Department</span>
                <span className="detail-value">{detailModal.data.department_name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Changed Data Type &amp; Record</span>
                <span className="detail-value">
                  {detailModal.data.module} — <span className="mono">{detailModal.data.affected_record_id}</span>
                </span>
              </div>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 6,
                border: '1px solid var(--border-default)',
                backgroundColor: 'var(--bg-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div className="detail-label">Data Change Summary</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <span className="text-muted" style={{ fontSize: 12 }}>Previous Status: </span>
                  <Badge variant="neutral">{detailModal.data.previous_value}</Badge>
                </div>
                <ArrowRight size={14} weight="bold" className="text-muted" />
                <div>
                  <span className="text-muted" style={{ fontSize: 12 }}>Updated Status: </span>
                  <Badge variant="success">{detailModal.data.new_value}</Badge>
                </div>
              </div>
              <div style={{ fontSize: 13, marginTop: 4 }}>
                <span className="text-muted">Modified By: </span>
                <strong>{detailModal.data.user_id}</strong> ({detailModal.data.user_name}, {detailModal.data.occupation})
              </div>
              <div style={{ fontSize: 13 }}>
                <span className="text-muted">Reason: </span>
                <span>{detailModal.data.reason || '—'}</span>
              </div>
            </div>

            <p className="form-helper">
              Audit records are strictly administrator-only and cannot be edited or deleted by users.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
