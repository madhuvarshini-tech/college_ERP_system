import { useState, useMemo } from 'react';

export function useSortFilter(rows, { defaultSortKey = null, defaultSortDir = 'asc', searchKeys = [] } = {}) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState(defaultSortKey);
  const [sortDir, setSortDir] = useState(defaultSortDir);

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const processed = useMemo(() => {
    let result = [...rows];

    if (search.trim() && searchKeys.length > 0) {
      const q = search.trim().toLowerCase();
      result = result.filter((row) =>
        searchKeys.some((k) => {
          const val = typeof k === 'function' ? k(row) : row[k];
          return val !== undefined && val !== null && String(val).toLowerCase().includes(q);
        })
      );
    }

    if (sortKey) {
      result.sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        if (av === bv) return 0;
        if (av === null || av === undefined) return 1;
        if (bv === null || bv === undefined) return -1;
        let cmp;
        if (typeof av === 'number' && typeof bv === 'number') {
          cmp = av - bv;
        } else {
          cmp = String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' });
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }

    return result;
  }, [rows, search, searchKeys, sortKey, sortDir]);

  return {
    search,
    setSearch,
    sortKey,
    sortDir,
    toggleSort,
    processed,
  };
}
