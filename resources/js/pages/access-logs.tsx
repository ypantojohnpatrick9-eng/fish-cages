import { Head } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';

type AccessLogRow = {
    id: number;
    created_at: string;
    action: string;
    target_resource: string | null;
    decision: 'PERMIT' | 'DENY';
    reason: string;
    user?: { name: string } | null;
};

export default function AccessLogs({ logs }: { logs: AccessLogRow[] }) {
    const [search, setSearch] = useState('');
    const [decision, setDecision] = useState<'All' | 'PERMIT' | 'DENY'>('All');
    const filtered = useMemo(
        () =>
            logs.filter(
                (log) =>
                    (decision === 'All' || log.decision === decision) &&
                    `${log.user?.name ?? 'Unknown'} ${log.target_resource ?? ''} ${log.action} ${log.reason}`
                        .toLowerCase()
                        .includes(search.toLowerCase()),
            ),
        [decision, search],
    );

    return (
        <>
            <Head title="Access Decision Logs" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                        Security audit trail
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                        Access Decision Logs
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Recorded PERMIT and DENY authorization decisions
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white">
                    <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
                        <div className="relative min-w-[220px] flex-1">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500" />
                            <input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search user, resource, or action"
                                className="h-10 w-full rounded-lg border border-slate-200 pr-3 pl-9 text-sm"
                            />
                        </div>
                        <select
                            value={decision}
                            onChange={(event) =>
                                setDecision(
                                    event.target.value as
                                        | 'All'
                                        | 'PERMIT'
                                        | 'DENY',
                                )
                            }
                            className="h-10 rounded-lg border border-slate-200 px-3 text-sm"
                        >
                            <option>All</option>
                            <option>PERMIT</option>
                            <option>DENY</option>
                        </select>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-500 uppercase">
                                    <th className="px-4 py-3">Timestamp</th>
                                    <th className="px-4 py-3">User</th>
                                    <th className="px-4 py-3">Resource</th>
                                    <th className="px-4 py-3">Action</th>
                                    <th className="px-4 py-3">Decision</th>
                                    <th className="px-4 py-3">Reason</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filtered.map((log) => (
                                    <tr key={log.id} className="text-slate-700">
                                        <td className="px-4 py-3">
                                            {log.created_at}
                                        </td>
                                        <td className="px-4 py-3">
                                            {log.user?.name ?? 'Unknown'}
                                        </td>
                                        <td className="px-4 py-3 font-medium">
                                            {log.target_resource ?? 'System'}
                                        </td>
                                        <td className="px-4 py-3">
                                            {log.action}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={
                                                    log.decision === 'PERMIT'
                                                        ? 'rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700'
                                                        : 'rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700'
                                                }
                                            >
                                                {log.decision}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs">
                                            {log.reason}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
