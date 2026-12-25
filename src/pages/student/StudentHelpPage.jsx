import React from 'react';
import { Link } from 'react-router-dom';
import { Question, ArrowRight } from '@phosphor-icons/react';
import { HELP_TOPICS } from '../../data/studentPortalData';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

export default function StudentHelpPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Student Help Centre"
        subtitle="Guidance on attendance calculation, timetable, leave requests, academic records, and portal support."
      />

      <div className="dashboard-grid-equal">
        {HELP_TOPICS.map((topic) => (
          <Card key={topic.key} title={topic.question} actions={<Question size={17} className="text-muted" />}>
            <p className="text-secondary" style={{ lineHeight: 1.6, marginBottom: 14 }}>
              {topic.answer}
            </p>
            <Link to={topic.route}>
              <Button variant="secondary" size="sm">
                {topic.linkLabel} <ArrowRight size={13} weight="bold" />
              </Button>
            </Link>
          </Card>
        ))}
      </div>

      <Card title="Academic Office Contact" subtitle="For official record corrections or document verification">
        <div className="detail-grid cols-3">
          <div className="detail-item">
            <span className="detail-label">Office</span>
            <span className="detail-value">Academic &amp; ERP Support Desk</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Email</span>
            <span className="detail-value">erp-support@campuscore.edu</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Working Hours</span>
            <span className="detail-value">Mon–Sat · 09:00 AM – 05:00 PM</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
