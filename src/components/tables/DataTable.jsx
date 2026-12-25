import React from 'react';
import {
  MagnifyingGlass,
  CaretUp,
  CaretDown,
  CaretUpDown,
  CaretLeft,
  CaretRight,
} from '@phosphor-icons/react';
import EmptyState from '../common/EmptyState';
import { useSortFilter } from '../../hooks/useSortFilter';
import { usePagination } from '../../hooks/usePagination';

export default function DataTable({
  data = [],
  columns = [],
  rowKey,
  searchKeys = [],
  searchPlaceholder = 'Search records...',
  filters = [],
  toolbarActions,
  defaultSortKey = null,
  defaultSortDir = 'asc',
  pageSize = 8,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
}) {
  const { search, setSearch, sortKey, sortDir, toggleSort, processed } = useSortFilter(data, {
    defaultSortKey,
    defaultSortDir,
    searchKeys,
  });

  const {
    page,
    setPage,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    paginatedItems,
  } = usePagination(processed, pageSize);

  const showToolbar = searchKeys.length > 0 || filters.length > 0 || toolbarActions;

  return (
    <div className="card">
      {showToolbar && (
        <div className="table-toolbar">
          <div className="toolbar-filters">
            {searchKeys.length > 0 && (
              <div className="search-box">
                <span className="search-box-icon" aria-hidden="true">
                  <MagnifyingGlass size={15} />
                </span>
                <input
                  type="search"
                  className="form-input"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                />
              </div>
            )}
            {filters.map((f) => (
              <select
                key={f.key}
                className="toolbar-filter-select"
                value={f.value}
                onChange={(e) => {
                  f.onChange(e.target.value);
                  setPage(1);
                }}
                aria-label={f.label}
              >
                <option value="">{f.label}</option>
                {f.options.map((opt) => {
                  const val = typeof opt === 'object' ? opt.value : opt;
                  const lbl = typeof opt === 'object' ? opt.label : opt;
                  return (
                    <option key={val} value={val}>
                      {lbl}
                    </option>
                  );
                })}
              </select>
            ))}
          </div>
          {toolbarActions && <div className="page-actions">{toolbarActions}</div>}
        </div>
      )}

      {paginatedItems.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                {columns.map((col) => {
                  const isSorted = sortKey === col.sortKey || (col.sortable && sortKey === col.key);
                  const activeKey = col.sortKey || col.key;
                  return (
                    <th
                      key={col.key}
                      className={col.sortable ? 'sortable' : ''}
                      style={col.width ? { width: col.width } : undefined}
                      onClick={() => col.sortable && toggleSort(activeKey)}
                    >
                      <span className="th-inner">
                        {col.header}
                        {col.sortable && (
                          <span aria-hidden="true" style={{ opacity: isSorted ? 1 : 0.4 }}>
                            {isSorted ? (
                              sortDir === 'asc' ? (
                                <CaretUp size={12} weight="bold" />
                              ) : (
                                <CaretDown size={12} weight="bold" />
                              )
                            ) : (
                              <CaretUpDown size={12} />
                            )}
                          </span>
                        )}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {paginatedItems.map((row, idx) => {
                const id = typeof rowKey === 'function' ? rowKey(row) : row[rowKey] ?? idx;
                return (
                  <tr key={id}>
                    {columns.map((col) => (
                      <td key={col.key} className={col.className || ''}>
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalItems > 0 && (
        <div className="table-pagination">
          <span className="tabular">
            Showing <strong>{startIndex}</strong>–<strong>{endIndex}</strong> of{' '}
            <strong>{totalItems}</strong> records
          </span>
          {totalPages > 1 && (
            <div className="pagination-controls">
              <button
                type="button"
                className="page-btn"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <CaretLeft size={13} weight="bold" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .map((p, i, arr) => {
                  const prev = arr[i - 1];
                  return (
                    <React.Fragment key={p}>
                      {prev && p - prev > 1 && (
                        <span className="text-muted" style={{ padding: '0 4px' }}>
                          …
                        </span>
                      )}
                      <button
                        type="button"
                        className={`page-btn ${p === page ? 'active' : ''}`}
                        onClick={() => setPage(p)}
                      >
                        {p}
                      </button>
                    </React.Fragment>
                  );
                })}
              <button
                type="button"
                className="page-btn"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
              >
                <CaretRight size={13} weight="bold" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
