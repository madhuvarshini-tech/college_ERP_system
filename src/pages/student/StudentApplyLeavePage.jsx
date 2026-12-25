import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PaperPlaneTilt } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import FormField from '../../components/forms/FormField';
import { LEAVE_TYPES } from '../../data/schemaMeta';
import { todayIso } from '../../utils/formatters';
import { isDateOrderValid, isRequired, validateFields } from '../../utils/validators';

export default function StudentApplyLeavePage() {
  const { user } = useAuth();
  const { submitLeaveRequest } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    type: 'MEDICAL',
    from_date: todayIso(),
    to_date: todayIso(),
    note: '',
  });
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateFields({
      type: !isRequired(form.type) ? 'Select a leave type.' : '',
      from_date: !isRequired(form.from_date) ? 'Start date is required.' : '',
      to_date: !isDateOrderValid(form.from_date, form.to_date)
        ? 'End date must be on or after start date.'
        : '',
      note: !isRequired(form.note) ? 'Provide a brief reason for your leave.' : '',
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    submitLeaveRequest({
      student_id: user.linked_id,
      type: form.type,
      from_date: form.from_date,
      to_date: form.to_date,
      note: form.note,
    });
    toast.success('Leave application submitted', `${form.type} request added to My Leave Requests.`);
    navigate('/student/leaves');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Apply for Leave"
        subtitle="Submit a new leave application to LEAVE_REQUESTS for faculty/admin review."
      />

      <Card title="Leave Application Form" subtitle="All fields are validated before saving to mock state.">
        <form onSubmit={handleSubmit} className="form-grid" style={{ maxWidth: 680 }}>
          <FormField
            label="Leave Type"
            name="type"
            type="select"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            options={LEAVE_TYPES}
            required
            span2
            error={errors.type}
          />
          <FormField
            label="From Date"
            name="from_date"
            type="date"
            value={form.from_date}
            onChange={(e) => setForm({ ...form, from_date: e.target.value })}
            required
            error={errors.from_date}
          />
          <FormField
            label="To Date"
            name="to_date"
            type="date"
            value={form.to_date}
            onChange={(e) => setForm({ ...form, to_date: e.target.value })}
            required
            error={errors.to_date}
          />
          <FormField
            label="Reason"
            name="note"
            type="textarea"
            rows={4}
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="Describe the reason for your leave request..."
            required
            span2
            error={errors.note}
          />
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => navigate('/student/leaves')}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={PaperPlaneTilt}>
              Submit Leave Application
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
