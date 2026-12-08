import { Head } from '@inertiajs/react';
import { Download, Printer, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

const reportRows = [
    { date: '2026-12-02', id: 'FC-2026-0248', barangay: 'Malalag Proper', owner: 'Juan Dela Cruz', status: 'Active', category: 'Inventory' },
    { date: '2026-11-26', id: 'FC-2026-0241', barangay: 'Lapu-lapu', owner: 'Maria Santos', status: 'Pending Verification', category: 'Pending' },
    { date: '2026-11-18', id: 'FC-2026-0236', barangay: 'Bucana', owner: 'Pedro Ramirez', status: 'Inactive', category: 'Inactive' },
    { date: '2026-11-12', id: 'FC-2026-0227', barangay: 'Pitu', owner: 'Ana Villanueva', status: 'Active', category: 'Inventory' },
];

export default function Reports() {
    const [report, setReport] = useState('Fish Cage Inventory');
    const [search, setSearch] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const filteredRows = useMemo(() => reportRows.filter((row) => {
        const matchesSearch = `${row.id} ${row.owner} ${row.barangay}`.toLowerCase().includes(search.toLowerCase());
        const matchesFrom = !fromDate || row.date >= fromDate;
        const matchesTo = !toDate || row.date <= toDate;
        return matchesSearch && matchesFrom && matchesTo;
    }), [fromDate, search, toDate]);

    const exportCsv = () => {
        const header = ['Date', 'Fish Cage ID', 'Barangay', 'Owner', 'Status', 'Report Category'];
        const lines = filteredRows.map((row) => [row.date, row.id, row.barangay, row.owner, row.status, row.category]);
        const csv = [header, ...lines].map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'fish-cagemap-prototype-report.csv';
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <>
            <Head title="Reports and Analytics" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F5F7FA] p-4 md:p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2878A5]">Analytics and reporting</p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#263445]">Reports and Analytics</h1>
                        <p className="mt-1 text-sm text-slate-500">Prototype municipal report views and exports</p>
                    </div>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600"><Printer className="size-4" />Print</button>
                        <button type="button" onClick={exportCsv} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#163A5F] px-3 text-sm font-semibold text-white"><Download className="size-4" />Export CSV</button>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        ['Inventory', '248', 'Registered cages'],
                        ['Distribution', '8', 'Barangay areas'],
                        ['Pending', '24', 'Awaiting verification'],
                        ['Inspections', '16', 'Recent reports'],
                    ].map(([label, value, note]) => (
                        <div key={label} className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-semibold text-[#263445]">{value}</p><p className="mt-1 text-xs text-slate-400">{note}</p></div>
                    ))}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-wrap items-end gap-3">
                        <label className="text-xs font-medium text-slate-600">Report Type
                            <select value={report} onChange={(event) => setReport(event.target.value)} className="mt-1 h-10 min-w-56 rounded-lg border border-slate-200 px-3 text-sm">
                                <option>Fish Cage Inventory</option><option>Distribution by Barangay</option><option>Active and Inactive Cages</option><option>Pending Registrations</option><option>Inspection Reports</option><option>Fish Cage Detection Reports</option><option>ABAC Access Logs</option>
                            </select>
                        </label>
                        <label className="text-xs font-medium text-slate-600">From
                            <input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} className="mt-1 h-10 rounded-lg border border-slate-200 px-3 text-sm" />
                        </label>
                        <label className="text-xs font-medium text-slate-600">To
                            <input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} className="mt-1 h-10 rounded-lg border border-slate-200 px-3 text-sm" />
                        </label>
                        <div className="relative min-w-[220px] flex-1">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search report records" className="mt-[19px] h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm" />
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-[#263445]">{report}</h2><p className="mt-1 text-xs text-slate-500">{filteredRows.length} prototype rows displayed</p></div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left text-sm">
                                <thead><tr className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slate-500"><th className="px-4 py-3">Date</th><th className="px-4 py-3">Cage ID</th><th className="px-4 py-3">Barangay</th><th className="px-4 py-3">Owner</th><th className="px-4 py-3">Status</th></tr></thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredRows.map((row) => (
                                        <tr key={row.id} className="text-slate-700"><td className="px-4 py-3">{row.date}</td><td className="px-4 py-3 font-semibold text-[#263445]">{row.id}</td><td className="px-4 py-3">{row.barangay}</td><td className="px-4 py-3">{row.owner}</td><td className="px-4 py-3">{row.status}</td></tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <h2 className="font-semibold text-[#263445]">Distribution by Barangay</h2>
                        <p className="mt-1 text-xs text-slate-500">Prototype inventory share</p>
                        <div className="mt-5 space-y-4">
                            {[
                                ['Malalag Proper', 64, 'bg-[#163A5F]'],
                                ['Lapu-lapu', 52, 'bg-[#2878A5]'],
                                ['Bucana', 48, 'bg-[#20A39E]'],
                                ['Pitu', 35, 'bg-sky-400'],
                            ].map(([label, value, color]) => (
                                <div key={String(label)}><div className="mb-1.5 flex justify-between text-xs"><span className="text-slate-600">{String(label)}</span><span className="text-slate-500">{String(value)}</span></div><div className="h-2 rounded-full bg-slate-100"><div className={`h-full rounded-full ${String(color)}`} style={{ width: `${(Number(value) / 64) * 100}%` }} /></div></div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
