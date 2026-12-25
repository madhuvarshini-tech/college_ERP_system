import React from 'react';

export default function Tabs({ tabs, activeTab, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`tab-btn ${active ? 'active' : ''}`}
            onClick={() => onChange(tab.id)}
          >
            {Icon && <Icon size={15} weight={active ? 'bold' : 'regular'} />}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span className="badge badge-neutral" style={{ padding: '1px 6px', fontSize: 11 }}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
