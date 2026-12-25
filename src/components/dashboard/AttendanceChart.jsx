import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div
      style={{
        backgroundColor: '#0F1F3D',
        color: '#FFFFFF',
        padding: '8px 12px',
        borderRadius: 8,
        fontSize: 12,
        boxShadow: '0 8px 20px rgba(15,31,61,0.2)',
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 3 }}>{item.fullName || item.date || label}</div>
      <div style={{ color: '#93C5FD' }}>
        Attendance: <strong style={{ color: '#FFFFFF' }}>{payload[0].value}%</strong>
      </div>
      {item.records !== undefined && (
        <div style={{ color: '#CBD5E1', marginTop: 2 }}>{item.records} attendance records</div>
      )}
      {item.present !== undefined && (
        <div style={{ color: '#CBD5E1', marginTop: 2 }}>
          Present: {item.present} · Absent: {item.absent}
        </div>
      )}
    </div>
  );
}

export default function AttendanceChart({
  data = [],
  dataKey = 'attendance',
  xKey = 'name',
  threshold = 75,
  height = 250,
  barColor = '#2563EB',
}) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 12, fill: '#475569' }}
            axisLine={{ stroke: '#DCE3EE' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: '#475569' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(37, 99, 235, 0.06)' }} />
          {threshold && (
            <ReferenceLine
              y={threshold}
              stroke="#DC2626"
              strokeDasharray="4 4"
              label={{
                value: `${threshold}% min`,
                position: 'insideTopRight',
                fill: '#B91C1C',
                fontSize: 11,
                fontWeight: 600,
              }}
            />
          )}
          <Bar dataKey={dataKey} fill={barColor} radius={[6, 6, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
