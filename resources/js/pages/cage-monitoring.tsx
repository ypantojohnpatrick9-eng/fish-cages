import { Head } from '@inertiajs/react';
import { AlertTriangle, Clock3, MapPin, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

type MonitoringStatus = 'Active' | 'Inactive' | 'Pending Verification' | 'Under Inspection' | 'Removed' | 'Relocated';

type MonitoringRecord = {
    id: string;
    owner: string;
    location: string;
    status: MonitoringStatus;
    lastInspection: string;
    inspector: string;
};

const initialRecords: MonitoringRecord[] = [
    { id: 'FC-2026-0248', owner: 'Juan Dela Cruz', location: 'Malalag Proper', status: 'Active', lastInspection: '2026-11-28', inspector: 'Marco Reyes' },
    { id: 'FC-2026-0241', owner: 'Maria Santos', location: 'Lapu-lapu', status: 'Pending Verification', lastInspection: '2026-11-22', inspector: 'Lea Gomez' },
    { id: 'FC-2026-0236', owner: 'Pedro Ramirez', location: 'Bucana', status: 'Inactive', lastInspection: '2026-10-30', inspector: 'Marco Reyes' },
    { id: 'FC-2026-0227', owner: 'Ana Villanueva', location: 'Pitu', status: 'Under Inspection', lastInspection: '2026-12-01', inspector: 'Lea Gomez' },
    { id: 'DET-2026-007', owner: 'Unassigned', location: 'Lapu-lapu', status: 'Removed', lastInspection: 'Not inspected', inspector: 'Unassigned' },
];

export default function CageMonitoring() {
    const [records, setRecords] = useState(initialRecords);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<MonitoringStatus | 'All'>('All');

    const filtered = useMemo(() => records.filter((record) =>
        (status === 'All' || record.status === status)
        && (record.id.toLowerCase().includes(search.toLowerCase())
            || record.owner.toLowerCase().includes(search.toLowerCase()))
    ), [records, search, status]);

    const changeStatus = (record: MonitoringRecord, nextStatus: MonitoringStatus) => {
        if (!window.confirm(`Change ${record.id} monitoring status to ${nextStatus}?`)) return;
        setRecords((current) => current.map((item) =>
            item.id === record.id ? { ...item, status: nextStatus } : item));
    };

    return (
        <>
            <Head title="Cage Monitoring" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F5F7FA] p-4 md:p-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2878A5]">Operational monitoring</p>
                    <h1 className="mt-1 text-2xl font-semibold text-[#263445]">Cage Monitoring</h1>
                    <p className="mt-1 text-sm text-slate-500">Prototype status, inspection, and location-change overview</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    {[
                        { label: 'Under Inspection', value: records.filter((item) => item.status === 'Under Inspection').length, icon: Clock3, style: 'text-amber-600 bg-amber-50' },
                        { label: 'Potentially Removed', value: records.filter((item) => item.status === 'Removed').length, icon: AlertTriangle, style: 'text-rose-600 bg-rose-50' },
                        { label: 'Relocation Review', value: records.filter((item) => item.status === 'Relocated').length, icon: MapPin, style: 'text-[#2878A5] bg-sky-50' },
                    ].map((card) => (
                        <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-4">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-500">{card.label}</p>
                                <div className={`flex size-9 items-center justify-center rounded-lg ${card.style}`}>
                                    <card.icon className="size-4" />
                                </div>
                            </div>
                            <p className="mt-2 text-2xl font-semibold text-[#263445]">{card.value}</p>
                        </div>
                    ))}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white">
                    <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
                        <div className="relative min-w-[220px] flex-1">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search ID or owner" className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none" />
                        </div>
                        <select value={status} onChange={(event) => setStatus(event.target.value as MonitoringStatus | 'All')} className="h-10 rounded-lg border border-slate-200 px-3 text-sm text-slate-600">
                            <option>All</option>
                            <option>Active</option>
                            <option>Inactive</option>
                            <option>Pending Verification</option>
                            <option>Under Inspection</option>
                            <option>Removed</option>
                            <option>Relocated</option>
                        </select>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left text-sm">
                            <thead><tr className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slate-500">
                                <th className="px-4 py-3">Fish Cage ID</th><th className="px-4 py-3">Owner</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Current Status</th><th className="px-4 py-3">Last Inspection</th><th className="px-4 py-3">Assigned Inspector</th>
                            </tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {filtered.map((record) => (
                                    <tr key={record.id} className="text-slate-700">
                                        <td className="px-4 py-3 font-semibold text-[#263445]">{record.id}</td>
                                        <td className="px-4 py-3">{record.owner}</td>
                                        <td className="px-4 py-3">{record.location}</td>
                                        <td className="px-4 py-3">
                                            <select value={record.status} onChange={(event) => changeStatus(record, event.target.value as MonitoringStatus)} className="rounded-md border border-slate-200 px-2 py-1 text-xs">
                                                <option>Active</option><option>Inactive</option><option>Pending Verification</option><option>Under Inspection</option><option>Removed</option><option>Relocated</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-3">{record.lastInspection}</td>
                                        <td className="px-4 py-3">{record.inspector}</td>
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
