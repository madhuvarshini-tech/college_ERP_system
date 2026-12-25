import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';

export default function StudentGuardiansPage() {
  const { user } = useAuth();
  const { db, getStudent } = useData();
  const student = getStudent(user?.linked_id);
  const guardians = db.GUARDIANS.filter((g) => g.student_id === user?.linked_id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="My Guardians"
        subtitle={`Read-only guardian contact records linked to ${student?.name || 'your profile'} (${student?.roll_no || ''}).`}
        actions={<Badge variant="info">Read-Only Access</Badge>}
      />

      <Card title="Registered Guardians" subtitle="Records from GUARDIANS entity" compact>
        {guardians.length === 0 ? (
          <p className="text-muted">No guardian records are currently on file. Contact administration to update.</p>
        ) : (
          <div className="table-scroll" style={{ margin: '-14px -20px' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Guardian ID</th>
                  <th>Name</th>
                  <th>Relation</th>
                  <th>Phone</th>
                </tr>
              </thead>
              <tbody>
                {guardians.map((g) => (
                  <tr key={g.guardian_id}>
                    <td className="mono">#{g.guardian_id}</td>
                    <td className="fw-600">{g.name}</td>
                    <td><Badge variant="navy">{g.relation}</Badge></td>
                    <td className="mono">{g.phone}</td>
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
