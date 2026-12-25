import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';

export default function StudentDocumentsPage() {
  const { user } = useAuth();
  const { db, getStudent } = useData();
  const student = getStudent(user?.linked_id);
  const documents = db.STUDENT_DOCUMENTS.filter((d) => d.student_id === user?.linked_id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="My Documents"
        subtitle={`Document verification status for ${student?.name || 'student'} (${student?.admission_no || ''}).`}
        actions={<Badge variant="info">Read-Only Access</Badge>}
      />

      <Card title="Submitted Academic & Identity Documents" subtitle="Records from STUDENT_DOCUMENTS entity" compact>
        {documents.length === 0 ? (
          <p className="text-muted">No documents recorded on file yet.</p>
        ) : (
          <div className="table-scroll" style={{ margin: '-14px -20px' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Doc ID</th>
                  <th>Document Type</th>
                  <th>Verification Status</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((d) => (
                  <tr key={d.doc_id}>
                    <td className="mono">#{d.doc_id}</td>
                    <td className="fw-600">{d.doc_type}</td>
                    <td><Badge status={d.verified ? 'VERIFIED' : 'UNVERIFIED'} dot /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
