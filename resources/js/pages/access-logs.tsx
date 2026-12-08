import { Head } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';

const logs = [
    { time: '2026-12-08 13:08:24', user: 'Juan Dela Cruz', resource: 'FC-2026-0248', action: 'View', decision: 'PERMIT' },
    { time: '2026-12-08 12:51:10', user: 'Juan Dela Cruz', resource: 'FC-2026-0241', action: 'Update', decision: 'DENY' },
    { time: '2026-12-08 12:32:44', user: 'Marco Reyes', resource: 'FC-2026-0227', action: 'Verify', decision: 'PERMIT' },
    { time: '2026-12-08 11:58:02', user: 'Aira Santos', resource: 'FC-2026-0236', action: 'Delete', decision: 'DENY' },
];

export default function AccessLogs() {
    const [search, setSearch] = useState('');
    const [decision, setDecision] = useState<'All' | 'PERMIT' | 'DENY'>('All');
    const filtered = useMemo(() => logs.filter((log) =>
        (decision === 'All' || log.decision === decision)
        && `${log.user} ${log.resource} ${log.action}`.toLowerCase().includes(search.toLowerCase())
    ), [decision, search]);

    return (
        <>
            <Head title="Access Decision Logs" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F5F7FA] p-4 md:p-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2878A5]">Security audit trail</p>
                    <h1 className="mt-1 text-2xl font-semibold text-[#263445]">Access Decision Logs</h1>
                    <p className="mt-1 text-sm text-slate-500">Prototype PERMIT and DENY evaluation records</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white">
                    <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
                        <div className="relative min-w-[220px] flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search user, resource, or action" className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm" /></div>
                        <select value={decision} onChange={(event) => setDecision(event.target.value as 'All' | 'PERMIT' | 'DENY')} className="h-10 rounded-lg border border-slate-200 px-3 text-sm"><option>All</option><option>PERMIT</option><option>DENY</option></select>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead><tr className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slate-500"><th className="px-4 py-3">Timestamp</th><th className="px-4 py-3">User</th><th className="px-4 py-3">Resource</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Decision</th></tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {filtered.map((log) => (
                                    <tr key={`${log.time}-${log.resource}`} className="text-slate-700"><td className="px-4 py-3">{log.time}</td><td className="px-4 py-3">{log.user}</td><td className="px-4 py-3 font-medium">{log.resource}</td><td className="px-4 py-3">{log.action}</td><td className="px-4 py-3"><span className={log.decision === 'PERMIT' ? 'rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700' : 'rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700'}>{log.decision}</span></td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
