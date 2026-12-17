import { Head } from '@inertiajs/react';
import { Download, Printer, Search } from 'lucide-react';
import { useState } from 'react';

type ReportType =
    | 'Fish Cage Inventory'
    | 'Distribution by Barangay'
    | 'Active and Inactive Cages'
    | 'Pending Registrations'
    | 'Inspection Reports'
    | 'Monitoring Reports';

type ReportRow = Record<string, string | number | null>;
type ReportColumn = { key: string; label: string };

const reportTypes: ReportType[] = [
    'Fish Cage Inventory',
    'Distribution by Barangay',
    'Active and Inactive Cages',
    'Pending Registrations',
    'Inspection Reports',
    'Monitoring Reports',
];

const statusesByReport: Record<ReportType, string[]> = {
    'Fish Cage Inventory': [
        'Active',
        'Inactive',
        'Pending Verification',
        'Correction Requested',
        'Rejected',
    ],
    'Distribution by Barangay': [
        'Active',
        'Inactive',
        'Pending Verification',
        'Correction Requested',
        'Rejected',
    ],
    'Active and Inactive Cages': ['Active', 'Inactive'],
    'Pending Registrations': ['Pending Verification', 'Correction Requested'],
    'Inspection Reports': ['Scheduled', 'Completed'],
    'Monitoring Reports': [
        'Active',
        'Inactive',
        'Pending Verification',
        'Correction Requested',
        'Rejected',
    ],
};

export default function Reports({
    rows,
    columns,
    distribution,
    summary,
    filters,
}: {
    rows: ReportRow[];
    columns: ReportColumn[];
    distribution: { name: string; value: number }[];
    summary: {
        inventory: number;
        barangays: number;
        pending: number;
        inspections: number;
        monitoring: number;
    };
    filters: {
        type: ReportType;
        from: string;
        to: string;
        search: string;
        status: string;
    };
}) {
    const [report, setReport] = useState<ReportType>(filters.type);
    const [search, setSearch] = useState(filters.search);
    const [fromDate, setFromDate] = useState(filters.from);
    const [toDate, setToDate] = useState(filters.to);
    const [status, setStatus] = useState(filters.status);

    const applyFilters = () => {
        const params = new URLSearchParams();
        params.set('type', report);
        if (fromDate) params.set('from', fromDate);
        if (toDate) params.set('to', toDate);
        if (search) params.set('search', search);
        if (status) params.set('status', status);
        window.location.href = `/reports${params.toString() ? `?${params.toString()}` : ''}`;
    };

    const exportCsv = () => {
        const params = new URLSearchParams();
        params.set('type', report);
        if (fromDate) params.set('from', fromDate);
        if (toDate) params.set('to', toDate);
        if (search) params.set('search', search);
        if (status) params.set('status', status);
        window.location.href = `/reports/export${params.toString() ? `?${params.toString()}` : ''}`;
    };

    return (
        <>
            <Head title="Reports and Analytics" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                            Analytics and reporting
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                            Reports and Analytics
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Authorized database report views and exports
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600"
                        >
                            <Printer className="size-4" />
                            Print
                        </button>
                        <button
                            type="button"
                            onClick={exportCsv}
                            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#193B5A] px-3 text-sm font-semibold text-white"
                        >
                            <Download className="size-4" />
                            Export CSV
                        </button>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    {[
                        ['Inventory', summary.inventory, 'Registered cages'],
                        ['Distribution', summary.barangays, 'Barangay areas'],
                        ['Pending', summary.pending, 'Awaiting verification'],
                        [
                            'Monitoring',
                            summary.monitoring,
                            'Monitoring records',
                        ],
                        [
                            'Inspections',
                            summary.inspections,
                            'Inspection records',
                        ],
                    ].map(([label, value, note]) => (
                        <div
                            key={String(label)}
                            className="rounded-xl border border-slate-200 bg-white p-4"
                        >
                            <p className="text-sm text-slate-500">
                                {String(label)}
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-[#344256]">
                                {String(value)}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                {String(note)}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-wrap items-end gap-3">
                        <label className="text-xs font-medium text-slate-600">
                            Report Type
                            <select
                                value={report}
                                onChange={(event) => {
                                    setReport(event.target.value as ReportType);
                                    setStatus('');
                                }}
                                className="mt-1 h-10 min-w-56 rounded-lg border border-slate-200 px-3 text-sm"
                            >
                                {reportTypes.map((type) => (
                                    <option key={type}>{type}</option>
                                ))}
                            </select>
                        </label>
                        <label className="text-xs font-medium text-slate-600">
                            From
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(event) =>
                                    setFromDate(event.target.value)
                                }
                                className="mt-1 h-10 rounded-lg border border-slate-200 px-3 text-sm"
                            />
                        </label>
                        <label className="text-xs font-medium text-slate-600">
                            To
                            <input
                                type="date"
                                value={toDate}
                                onChange={(event) =>
                                    setToDate(event.target.value)
                                }
                                className="mt-1 h-10 rounded-lg border border-slate-200 px-3 text-sm"
                            />
                        </label>
                        <label className="text-xs font-medium text-slate-600">
                            Status
                            <select
                                value={status}
                                onChange={(event) =>
                                    setStatus(event.target.value)
                                }
                                className="mt-1 h-10 rounded-lg border border-slate-200 px-3 text-sm"
                            >
                                <option value="">All</option>
                                {statusesByReport[report].map((value) => (
                                    <option key={value}>{value}</option>
                                ))}
                            </select>
                        </label>
                        <div className="relative min-w-[220px] flex-1">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500" />
                            <input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search report records"
                                className="mt-[19px] h-10 w-full rounded-lg border border-slate-200 pr-3 pl-9 text-sm"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={applyFilters}
                            className="h-10 rounded-lg bg-[#3979B7] px-4 text-sm font-semibold text-white"
                        >
                            Apply
                        </button>
                    </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="border-b border-slate-100 px-5 py-4">
                            <h2 className="font-semibold text-[#344256]">
                                {report}
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                {rows.length} authorized rows displayed
                            </p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-500 uppercase">
                                        {columns.map((column) => (
                                            <th
                                                key={column.key}
                                                className="px-4 py-3"
                                            >
                                                {column.label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {rows.map((row, index) => (
                                        <tr
                                            key={String(
                                                row.id ??
                                                    row.inspection_code ??
                                                    row.barangay ??
                                                    index,
                                            )}
                                            className="text-slate-700"
                                        >
                                            {columns.map(
                                                (column, columnIndex) => (
                                                    <td
                                                        key={column.key}
                                                        className={`px-4 py-3 ${columnIndex === 0 ? 'font-semibold text-[#344256]' : ''}`}
                                                    >
                                                        {row[column.key] ?? '—'}
                                                    </td>
                                                ),
                                            )}
                                        </tr>
                                    ))}
                                    {rows.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={columns.length}
                                                className="px-4 py-8 text-center text-sm text-slate-500"
                                            >
                                                No records match these filters.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <h2 className="font-semibold text-[#344256]">
                            Distribution by Barangay
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Authorized inventory share
                        </p>
                        <div className="mt-5 space-y-4">
                            {distribution.map((area) => {
                                const maximum = Math.max(
                                    1,
                                    ...distribution.map((item) => item.value),
                                );
                                return (
                                    <div key={area.name}>
                                        <div className="mb-1.5 flex justify-between text-xs">
                                            <span className="text-slate-600">
                                                {area.name}
                                            </span>
                                            <span className="text-slate-500">
                                                {area.value}
                                            </span>
                                        </div>
                                        <div className="h-2 rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-[#3979B7]"
                                                style={{
                                                    width: `${(area.value / maximum) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
