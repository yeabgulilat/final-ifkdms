import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import { buildListQuery } from '../lib/listQuery';

/**
 * Server-paginated list fetch for table pages.
 */
export function usePaginatedFetch(path, { limit = 25, filters = {}, enabled = true } = {}) {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit, pages: 1 });
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const filtersString = JSON.stringify(filters);

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    const loadData = async () => {
      setLoading(true);
      try {
        const qs = buildListQuery({ page, limit, search, ...filters });
        const res = await api.get(`${path}?${qs}`);
        if (!active) return;
        setData(res.data ?? []);
        if (res.pagination) {
          setPagination(res.pagination);
        } else {
          setPagination({ total: res.data?.length ?? 0, page, limit, pages: 1 });
        }
      } catch {
        if (!active) return;
        setData([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [path, limit, page, search, enabled, filtersString, refreshTrigger]);

  const goToPage = (p) => {
    setPage(p);
  };

  const applySearch = (s) => {
    setSearch(s);
    setPage(1);
  };

  const refresh = () => setRefreshTrigger((prev) => prev + 1);

  return { data, pagination, loading, search, page, setPage: goToPage, setSearch: applySearch, refresh };
}
