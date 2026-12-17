import { Head, router } from '@inertiajs/react';
import { CalendarPlus, CheckCircle2, Clock3, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';

type Inspection = {
    id: number;
    inspection_code: string;
    fish_cage_id: number;
    assigned_inspector_id: number;
    scheduled_date: string;
    completed_at: string | null;
    status: 'Scheduled' | 'Completed' | 'Cancelled';
    findings: string | null;
    observations: string | null;
    recommendations: string | null;
    cage?: {
        cage_code: string;
        owner_name: string;
        barangay: string;
        location: string;
    };
    inspector?: { name: string };
    creator?: { name: string };
    completer?: { name: string };
};

type CageOption = {
    id: number;
    cage_code: string;
    owner_name: string;
    barangay: string;
    location: string;
};
type Inspector = { id: number; name: string; assigned_area: string | null };

export default function InspectionManagement({
    inspections,
    cages,
    inspectors,
    canSchedule,
}: {
    inspections: Inspection[];
    cages: CageOption[];
    inspectors: Inspector[];
    canSchedule: boolean;
}) {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [completing, setCompleting] = useState<Inspection | null>(null);
    const [status, setStatus] = useState<'All' | 'Scheduled' | 'Completed'>(
        'All',
    );
    const [search, setSearch] = useState('');
    const [formError, setFormError] = useState('');
    const [scheduleForm, setScheduleForm] = useState({
        fish_cage_id: cages[0]?.id.toString() ?? '',
        assigned_inspector_id: inspectors[0]?.id.toString() ?? '',
        scheduled_date: new Date().toISOString().slice(0, 10),
        findings: '',
        observations: '',
        recommendations: '',
    });
    const [completeForm, setCompleteForm] = useState({
        findings: '',
        observations: '',
        recommendations: '',
    });

    const filtered = useMemo(
        () =>
            inspections.filter((inspection) => {
                const matchesStatus =
                    status === 'All' || inspection.status === status;
                const matchesSearch =
                    `${inspection.inspection_code} ${inspection.cage?.cage_code ?? ''} ${inspection.inspector?.name ?? ''}`
                        .toLowerCase()
                        .includes(search.toLowerCase());
                return matchesStatus && matchesSearch;
            }),
        [inspections, search, status],
    );

    const openSchedule = () => {
        setFormError('');
        setScheduleForm((current) => ({
            ...current,
            fish_cage_id: cages[0]?.id.toString() ?? '',
            assigned_inspector_id: inspectors[0]?.id.toString() ?? '',
        }));
        setIsFormOpen(true);
    };

    const submitSchedule = (event: React.FormEvent) => {
        event.preventDefault();
        if (
            !scheduleForm.fish_cage_id ||
            !scheduleForm.assigned_inspector_id ||
            !scheduleForm.scheduled_date
        ) {
            setFormError('Select a fish cage, inspector, and scheduled date.');
            return;
        }
        router.post(
            '/inspections',
            {
                ...scheduleForm,
                fish_cage_id: Number(scheduleForm.fish_cage_id),
                assigned_inspector_id: Number(
                    scheduleForm.assigned_inspector_id,
                ),
            },
            {
                preserveScroll: true,
                onSuccess: () => setIsFormOpen(false),
                onError: (errors) =>
                    setFormError(
                        Object.values(errors)[0] ??
                            'The inspection could not be scheduled.',
                    ),
            },
        );
    };

    const submitCompletion = (event: React.FormEvent) => {
        event.preventDefault();
        if (!completing || !completeForm.findings.trim()) {
            setFormError('Findings are required to complete an inspection.');
            return;
        }
        router.post(`/inspections/${completing.id}/complete`, completeForm, {
            preserveScroll: true,
            onSuccess: () => setCompleting(null),
            onError: (errors) =>
                setFormError(
                    Object.values(errors)[0] ??
                        'The inspection could not be completed.',
                ),
        });
    };

    return (
        <>
            <Head title="Inspection Management" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                            Field operations
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                            Inspection Management
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Schedule, assign, complete, and review inspections
                        </p>
                    </div>
                    {canSchedule &&
                        cages.length > 0 &&
                        inspectors.length > 0 && (
                            <button
                                type="button"
                                onClick={openSchedule}
                                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white"
                            >
                                <CalendarPlus className="size-4" /> Schedule
                                Inspection
                            </button>
                        )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    {[
                        {
                            label: 'Scheduled',
                            value: inspections.filter(
                                (item) => item.status === 'Scheduled',
                            ).length,
                            icon: Clock3,
                            style: 'bg-amber-50 text-amber-600',
                        },
                        {
                            label: 'Completed',
                            value: inspections.filter(
                                (item) => item.status === 'Completed',
                            ).length,
                            icon: CheckCircle2,
                            style: 'bg-emerald-50 text-emerald-600',
                        },
                        {
                            label: 'Assigned Inspectors',
                            value: new Set(
                                inspections.map(
                                    (item) => item.assigned_inspector_id,
                                ),
                            ).size,
                            icon: Upload,
                            style: 'bg-sky-50 text-[#316D9E]',
                        },
                    ].map((card) => (
                        <div
                            key={card.label}
                            className="rounded-xl border border-slate-200 bg-white p-4"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-500">
                                    {card.label}
                                </p>
                                <div
                                    className={`flex size-9 items-center justify-center rounded-lg ${card.style}`}
                                >
                                    <card.icon className="size-4" />
                                </div>
                            </div>
                            <p className="mt-2 text-2xl font-semibold text-[#344256]">
                                {card.value}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search inspection, cage, or inspector"
                            className="h-10 min-w-[220px] flex-1 rounded-lg border border-slate-200 px-3 text-sm"
                        />
                        <select
                            value={status}
                            onChange={(event) =>
                                setStatus(
                                    event.target.value as
                                        | 'All'
                                        | 'Scheduled'
                                        | 'Completed',
                                )
                            }
                            className="h-10 rounded-lg border border-slate-200 px-3 text-sm"
                        >
                            <option>All</option>
                            <option>Scheduled</option>
                            <option>Completed</option>
                        </select>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[980px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-500 uppercase">
                                    <th className="px-4 py-3">Inspection</th>
                                    <th className="px-4 py-3">Fish Cage</th>
                                    <th className="px-4 py-3">Inspector</th>
                                    <th className="px-4 py-3">Scheduled</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filtered.map((inspection) => (
                                    <tr
                                        key={inspection.id}
                                        className="text-slate-700"
                                    >
                                        <td className="px-4 py-3 font-semibold text-[#344256]">
                                            {inspection.inspection_code}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p>{inspection.cage?.cage_code}</p>
                                            <p className="text-xs text-slate-500">
                                                {inspection.cage?.barangay}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            {inspection.inspector?.name ??
                                                'Unassigned'}
                                        </td>
                                        <td className="px-4 py-3">
                                            {inspection.scheduled_date.slice(
                                                0,
                                                10,
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={
                                                    inspection.status ===
                                                    'Completed'
                                                        ? 'rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700'
                                                        : 'rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700'
                                                }
                                            >
                                                {inspection.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {inspection.status ===
                                            'Scheduled' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setCompleteForm({
                                                            findings:
                                                                inspection.findings ??
                                                                '',
                                                            observations:
                                                                inspection.observations ??
                                                                '',
                                                            recommendations:
                                                                inspection.recommendations ??
                                                                '',
                                                        });
                                                        setFormError('');
                                                        setCompleting(
                                                            inspection,
                                                        );
                                                    }}
                                                    className="text-xs font-semibold text-[#316D9E]"
                                                >
                                                    Mark completed
                                                </button>
                                            ) : (
                                                <span className="text-xs text-slate-500">
                                                    {inspection.completed_at
                                                        ? `Completed ${inspection.completed_at.slice(0, 10)}`
                                                        : 'Reviewed'}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filtered.length === 0 && (
                            <div className="py-12 text-center text-sm text-slate-500">
                                No inspections match the selected filters.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {isFormOpen && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/40 p-4">
                    <form
                        onSubmit={submitSchedule}
                        className="w-full max-w-xl rounded-xl bg-white shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <h2 className="font-semibold text-[#344256]">
                                Schedule Inspection
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIsFormOpen(false)}
                                className="text-sm text-slate-500"
                            >
                                Close
                            </button>
                        </div>
                        <div className="grid gap-4 p-5 sm:grid-cols-2">
                            {formError && (
                                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2">
                                    {formError}
                                </div>
                            )}
                            <label className="text-xs font-medium text-slate-600">
                                Fish Cage *
                                <select
                                    value={scheduleForm.fish_cage_id}
                                    onChange={(event) =>
                                        setScheduleForm((current) => ({
                                            ...current,
                                            fish_cage_id: event.target.value,
                                        }))
                                    }
                                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                >
                                    {cages.map((cage) => (
                                        <option key={cage.id} value={cage.id}>
                                            {cage.cage_code} - {cage.owner_name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="text-xs font-medium text-slate-600">
                                Assigned Inspector *
                                <select
                                    value={scheduleForm.assigned_inspector_id}
                                    onChange={(event) =>
                                        setScheduleForm((current) => ({
                                            ...current,
                                            assigned_inspector_id:
                                                event.target.value,
                                        }))
                                    }
                                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                >
                                    {inspectors.map((inspector) => (
                                        <option
                                            key={inspector.id}
                                            value={inspector.id}
                                        >
                                            {inspector.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="text-xs font-medium text-slate-600 sm:col-span-2">
                                Inspection Date *
                                <input
                                    type="date"
                                    value={scheduleForm.scheduled_date}
                                    onChange={(event) =>
                                        setScheduleForm((current) => ({
                                            ...current,
                                            scheduled_date: event.target.value,
                                        }))
                                    }
                                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                />
                            </label>
                            {(
                                [
                                    ['findings', 'Initial Findings'],
                                    ['observations', 'Observations'],
                                    ['recommendations', 'Recommendations'],
                                ] as const
                            ).map(([field, label]) => (
                                <label
                                    key={field}
                                    className="text-xs font-medium text-slate-600 sm:col-span-2"
                                >
                                    {label}
                                    <textarea
                                        value={scheduleForm[field]}
                                        onChange={(event) =>
                                            setScheduleForm((current) => ({
                                                ...current,
                                                [field]: event.target.value,
                                            }))
                                        }
                                        className="mt-1 min-h-20 w-full rounded-lg border border-slate-200 p-3 text-sm"
                                    />
                                </label>
                            ))}
                        </div>
                        <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
                            <button
                                type="button"
                                onClick={() => setIsFormOpen(false)}
                                className="h-10 rounded-lg border border-slate-200 px-4 text-sm text-slate-600"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="h-10 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white"
                            >
                                Schedule Inspection
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {completing && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/40 p-4">
                    <form
                        onSubmit={submitCompletion}
                        className="w-full max-w-xl rounded-xl bg-white shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <h2 className="font-semibold text-[#344256]">
                                Complete {completing.inspection_code}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setCompleting(null)}
                                className="text-sm text-slate-500"
                            >
                                Close
                            </button>
                        </div>
                        <div className="grid gap-4 p-5">
                            {formError && (
                                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                    {formError}
                                </div>
                            )}
                            {(
                                [
                                    ['findings', 'Findings'],
                                    ['observations', 'Observations'],
                                    ['recommendations', 'Recommendations'],
                                ] as const
                            ).map(([field, label]) => (
                                <label
                                    key={field}
                                    className="text-xs font-medium text-slate-600"
                                >
                                    {label}
                                    {field === 'findings' && ' *'}
                                    <textarea
                                        required={field === 'findings'}
                                        value={completeForm[field]}
                                        onChange={(event) =>
                                            setCompleteForm((current) => ({
                                                ...current,
                                                [field]: event.target.value,
                                            }))
                                        }
                                        className="mt-1 min-h-20 w-full rounded-lg border border-slate-200 p-3 text-sm"
                                    />
                                </label>
                            ))}
                        </div>
                        <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
                            <button
                                type="button"
                                onClick={() => setCompleting(null)}
                                className="h-10 rounded-lg border border-slate-200 px-4 text-sm text-slate-600"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="h-10 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white"
                            >
                                Mark Completed
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}
