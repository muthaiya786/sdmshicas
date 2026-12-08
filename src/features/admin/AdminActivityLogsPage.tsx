import {useMemo, useState} from 'react';
import {Activity, Search} from 'lucide-react';
import {Pagination} from '../../components/ui/Pagination';
import {useSdms} from '../../context/SdmsContext';
import {formatDateDisplay} from '../../utils/fileValidation';

export function AdminActivityLogsPage() {
  const {state} = useSdms();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.activityLogs.filter((l) => {
      if (!q) return true;
      return (
        l.action.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q) ||
        l.actorName.toLowerCase().includes(q) ||
        l.targetType.toLowerCase().includes(q)
      );
    });
  }, [state.activityLogs, search]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4361ee]/10 text-[#4361ee]">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
                Admin Activity Audit Logs
              </h1>
              <p className="text-xs text-slate-500">
                Records administrative student updates, document decisions, attendance saves, and
                configuration changes.
              </p>
            </div>
          </div>

          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search action or summary..."
              className="w-full rounded-lg border border-[#e0e6ed] bg-[#f8fafc] py-2 pl-8 pr-3 text-xs outline-none focus:border-[#4361ee] dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Timestamp</th>
                <th className="px-4 py-3 font-semibold">Actor</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Entity</th>
                <th className="px-4 py-3 font-semibold">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No matching activity logs.
                  </td>
                </tr>
              ) : (
                paginated.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/30">
                    <td className="px-4 py-3 font-mono tabular-nums whitespace-nowrap">
                      {formatDateDisplay(log.timestamp)}
                    </td>
                    <td className="px-4 py-3 font-medium">{log.actorName}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-[#4361ee]">
                      {log.action}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500">{log.targetType}</td>
                    <td className="px-4 py-3">{log.summary}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={page}
          pageSize={pageSize}
          totalItems={filtered.length}
          onPageChange={setPage}
        />
      </section>
    </div>
  );
}
