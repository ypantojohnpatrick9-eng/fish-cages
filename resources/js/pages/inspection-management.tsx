import { Head } from '@inertiajs/react';
import { CalendarPlus, CheckCircle2, Clock3, Upload } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

type Inspection = {
    id: string;
    cageId: string;
    inspector: string;
    date: string;
    location: string;
    findings: string;
    status: 'Scheduled' | 'Completed';
};

const initialInspections: Inspection[] = [
    { id: 'INS-2026-041', cageId: 'FC-2026-0248', inspector: 'Marco Reyes', date: '2026-12-10', location: 'Malalag Proper', findings: 'Pending field inspection', status: 'Scheduled' },
    { id: 'INS-2026-038', cageId: 'FC-2026-0227', inspector: 'Lea Gomez', date: '2026-12-01', location: 'Pitu', findings: 'Cages operational; minor net repair recommended.', status: 'Completed' },
];

export default function InspectionManagement() {
    const [inspections, setInspections] = useState(initialInspections);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [cageId, setCageId] = useState('');
    const [inspector, setInspector] = useState('');
    const [date, setDate] = useState('');
    const [location, setLocation] = useState('');
    const [findings, setFindings] = useState('');

    const schedule = (event: FormEvent) => {
        event.preventDefault();
        if (!cageId || !inspector || !date || !location) return;
        if (!window.confirm('Schedule this prototype inspection?')) return;

        setInspections((current) => [{
            id: `INS-2026-${String(42 + current.length).padStart(3, '0')}`,
            cageId,
            inspector,
            date,
            location,
            findings: findings || 'Awaiting inspection findings',
            status: 'Scheduled',
        }, ...current]);
        setIsFormOpen(false);
        setCageId('');
        setInspector('');
        setDate('');
        setLocation('');
        setFindings('');
    };

    const completeInspection = (inspection: Inspection) => {
        if (!window.confirm(`Mark ${inspection.id} as completed?`)) return;
        setInspections((current) => current.map((item) =>
            item.id === inspection.id ? { ...item, status: 'Completed' } : item));
    };

    return (
        <>
            <Head title="Inspection Management" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F5F7FA] p-4 md:p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2878A5]">Field operations</p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#263445]">Inspection Management</h1>
                        <p className="mt-1 text-sm text-slate-500">Schedule, assign, and review prototype inspections</p>
                    </div>
                    <button type="button" onClick={() => setIsFormOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#163A5F] px-4 text-sm font-semibold text-white">
                        <CalendarPlus className="size-4" /> Schedule Inspection
                    </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    {[
                        { label: 'Scheduled', value: inspections.filter((item) => item.status === 'Scheduled').length, icon: Clock3, style: 'bg-amber-50 text-amber-600' },
                        { label: 'Completed', value: inspections.filter((item) => item.status === 'Completed').length, icon: CheckCircle2, style: 'bg-emerald-50 text-emerald-600' },
                        { label: 'Assigned Inspectors', value: new Set(inspections.map((item) => item.inspector)).size, icon: Upload, style: 'bg-sky-50 text-[#2878A5]' },
                    ].map((card) => (
                        <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-4">
                            <div className="flex items-center justify-between"><p className="text-sm text-slate-500">{card.label}</p><div className={`flex size-9 items-center justify-center rounded-lg ${card.style}`}><card.icon className="size-4" /></div></div>
                            <p className="mt-2 text-2xl font-semibold text-[#263445]">{card.value}</p>
                        </div>
                    ))}
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full min-w-[920px] text-left text-sm">
                        <thead><tr className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slate-500">
                            <th className="px-4 py-3">Inspection ID</th><th className="px-4 py-3">Fish Cage ID</th><th className="px-4 py-3">Inspector</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th>
                        </tr></thead>
                        <tbody className="divide-y divide-slate-100">
                            {inspections.map((inspection) => (
                                <tr key={inspection.id} className="text-slate-700">
                                    <td className="px-4 py-3 font-semibold text-[#263445]">{inspection.id}</td>
                                    <td className="px-4 py-3">{inspection.cageId}</td>
                                    <td className="px-4 py-3">{inspection.inspector}</td>
                                    <td className="px-4 py-3">{inspection.date}</td>
                                    <td className="px-4 py-3">{inspection.location}</td>
                                    <td className="px-4 py-3"><span className={inspection.status === 'Completed' ? 'rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700' : 'rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700'}>{inspection.status}</span></td>
                                    <td className="px-4 py-3">{inspection.status === 'Scheduled' ? <button type="button" onClick={() => completeInspection(inspection)} className="text-xs font-semibold text-[#2878A5]">Mark completed</button> : <span className="text-xs text-slate-400">Reviewed</span>}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {isFormOpen && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/40 p-4">
                    <form onSubmit={schedule} className="w-full max-w-xl rounded-xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <h2 className="font-semibold text-[#263445]">Schedule Prototype Inspection</h2>
                            <button type="button" onClick={() => setIsFormOpen(false)} className="text-sm text-slate-500">Close</button>
                        </div>
                        <div className="grid gap-4 p-5 sm:grid-cols-2">
                            {[
                                ['Fish Cage ID', cageId, setCageId, 'text'],
                                ['Assigned Inspector', inspector, setInspector, 'text'],
                                ['Inspection Date', date, setDate, 'date'],
                                ['Location', location, setLocation, 'text'],
                            ].map(([label, value, setter, type]) => (
                                <label key={String(label)} className="text-xs font-medium text-slate-600">{String(label)} *
                                    <input required type={String(type)} value={String(value)} onChange={(event) => (setter as (value: string) => void)(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
                                </label>
                            ))}
                            <label className="text-xs font-medium text-slate-600 sm:col-span-2">Findings / Recommendations
                                <textarea value={findings} onChange={(event) => setFindings(event.target.value)} className="mt-1 min-h-24 w-full rounded-lg border border-slate-200 p-3 text-sm" />
                            </label>
                        </div>
                        <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
                            <button type="button" onClick={() => setIsFormOpen(false)} className="h-10 rounded-lg border border-slate-200 px-4 text-sm text-slate-600">Cancel</button>
                            <button type="submit" className="h-10 rounded-lg bg-[#163A5F] px-4 text-sm font-semibold text-white">Schedule Inspection</button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}
