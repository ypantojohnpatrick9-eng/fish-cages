import { Head, router } from '@inertiajs/react';
import { AlertTriangle, Clock3, MapPin, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

type MonitoringRecord = {
    id: number;
    fish_cage_id: number;
    cage_code: string;
    owner_name: string;
    barangay: string;
    location: string;
    species: string;
    monitoring_date: string;
    estimated_population: number | null;
    fish_condition: string;
    water_condition: string | null;
    feed_information: string | null;
    mortality_observations: string | null;
    remarks: string | null;
    recorded_by: string | null;
};

type CageOption = {
    id: number;
    cage_code: string;
    owner_name: string;
    barangay: string;
    species: string;
};

const emptyForm = {
    fish_cage_id: '',
    monitoring_date: '',
    fish_species: '',
    estimated_population: '',
    fish_condition: 'Healthy',
    water_condition: '',
    feed_information: '',
    mortality_observations: '',
    remarks: '',
};

export default function CageMonitoring({
    records,
    cages,
    canCreate,
}: {
    records: MonitoringRecord[];
    cages: CageOption[];
    canCreate: boolean;
}) {
    const [search, setSearch] = useState('');
    const [condition, setCondition] = useState('All');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<MonitoringRecord | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState('');

    const filtered = useMemo(
        () =>
            records.filter(
                (record) =>
                    (condition === 'All' ||
                        record.fish_condition === condition) &&
                    `${record.cage_code} ${record.owner_name} ${record.barangay}`
                        .toLowerCase()
                        .includes(search.toLowerCase()),
            ),
        [condition, records, search],
    );

    const openCreate = () => {
        setEditing(null);
        setForm({
            ...emptyForm,
            fish_cage_id: cages[0]?.id.toString() ?? '',
            monitoring_date: new Date().toISOString().slice(0, 10),
            fish_species: cages[0]?.species ?? '',
        });
        setFormError('');
        setDialogOpen(true);
    };

    const openEdit = (record: MonitoringRecord) => {
        setEditing(record);
        setForm({
            fish_cage_id: record.fish_cage_id.toString(),
            monitoring_date: record.monitoring_date,
            fish_species: record.species,
            estimated_population: record.estimated_population?.toString() ?? '',
            fish_condition: record.fish_condition,
            water_condition: record.water_condition ?? '',
            feed_information: record.feed_information ?? '',
            mortality_observations: record.mortality_observations ?? '',
            remarks: record.remarks ?? '',
        });
        setFormError('');
        setDialogOpen(true);
    };

    return (
        <>
            <Head title="Cage Monitoring" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                            Operational monitoring
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                            Cage Monitoring
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Database-backed fish condition and water
                            observations
                        </p>
                    </div>
                    {canCreate && cages.length > 0 && (
                        <button
                            type="button"
                            onClick={openCreate}
                            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white"
                        >
                            <Plus className="size-4" /> Add Monitoring Record
                        </button>
                    )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    {[
                        {
                            label: 'Monitoring Records',
                            value: records.length,
                            icon: Clock3,
                            style: 'text-amber-600 bg-amber-50',
                        },
                        {
                            label: 'Healthy Cages',
                            value: records.filter(
                                (item) => item.fish_condition === 'Healthy',
                            ).length,
                            icon: MapPin,
                            style: 'text-emerald-600 bg-emerald-50',
                        },
                        {
                            label: 'Mortality Observations',
                            value: records.filter((item) =>
                                item.mortality_observations?.trim(),
                            ).length,
                            icon: AlertTriangle,
                            style: 'text-rose-600 bg-rose-50',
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

                <div className="rounded-xl border border-slate-200 bg-white">
                    <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
                        <div className="relative min-w-[220px] flex-1">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500" />
                            <input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search cage ID, owner, or barangay"
                                className="h-10 w-full rounded-lg border border-slate-200 pr-3 pl-9 text-sm outline-none"
                            />
                        </div>
                        <select
                            value={condition}
                            onChange={(event) =>
                                setCondition(event.target.value)
                            }
                            className="h-10 rounded-lg border border-slate-200 px-3 text-sm text-slate-600"
                        >
                            <option>All</option>
                            <option>Healthy</option>
                            <option>Fair</option>
                            <option>Poor</option>
                            <option>Under Observation</option>
                        </select>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-500 uppercase">
                                    <th className="px-4 py-3">Fish Cage</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3">Species</th>
                                    <th className="px-4 py-3">Population</th>
                                    <th className="px-4 py-3">
                                        Fish Condition
                                    </th>
                                    <th className="px-4 py-3">Recorded By</th>
                                    <th className="px-4 py-3 text-right">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filtered.map((record) => (
                                    <tr
                                        key={record.id}
                                        className="text-slate-700"
                                    >
                                        <td className="px-4 py-3">
                                            <p className="font-semibold text-[#344256]">
                                                {record.cage_code}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {record.barangay}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            {record.monitoring_date}
                                        </td>
                                        <td className="px-4 py-3">
                                            {record.species}
                                        </td>
                                        <td className="px-4 py-3">
                                            {record.estimated_population?.toLocaleString() ??
                                                'Not recorded'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                                                {record.fish_condition}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {record.recorded_by ?? 'Unknown'}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(record)}
                                                className="text-xs font-semibold text-[#316D9E]"
                                            >
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filtered.length === 0 && (
                            <div className="py-12 text-center text-sm text-slate-500">
                                No monitoring records match the selected
                                filters.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {dialogOpen && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/40 p-4">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (
                                !form.fish_species ||
                                !form.fish_condition ||
                                !form.monitoring_date
                            ) {
                                setFormError(
                                    'Complete the monitoring date, species, and fish condition.',
                                );
                                return;
                            }
                            const payload = {
                                ...form,
                                fish_cage_id: Number(form.fish_cage_id),
                                estimated_population: form.estimated_population
                                    ? Number(form.estimated_population)
                                    : null,
                            };
                            const options = {
                                preserveScroll: true,
                                onSuccess: () => setDialogOpen(false),
                                onError: (errors: Record<string, string>) =>
                                    setFormError(
                                        Object.values(errors)[0] ??
                                            'The monitoring record could not be saved.',
                                    ),
                            };
                            if (editing) {
                                const {
                                    fish_cage_id: _fishCageId,
                                    ...updatePayload
                                } = payload;
                                router.patch(
                                    `/cage-monitoring/${editing.id}`,
                                    updatePayload,
                                    options,
                                );
                            } else {
                                router.post(
                                    '/cage-monitoring',
                                    payload,
                                    options,
                                );
                            }
                        }}
                        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <h2 className="font-semibold text-[#344256]">
                                {editing
                                    ? 'Edit Monitoring Record'
                                    : 'Add Monitoring Record'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setDialogOpen(false)}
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
                            {!editing && (
                                <label className="text-xs font-medium text-slate-600">
                                    Fish Cage *
                                    <select
                                        value={form.fish_cage_id}
                                        onChange={(event) => {
                                            const cage = cages.find(
                                                (item) =>
                                                    item.id ===
                                                    Number(event.target.value),
                                            );
                                            setForm((current) => ({
                                                ...current,
                                                fish_cage_id:
                                                    event.target.value,
                                                fish_species:
                                                    cage?.species ??
                                                    current.fish_species,
                                            }));
                                        }}
                                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                    >
                                        {cages.map((cage) => (
                                            <option
                                                key={cage.id}
                                                value={cage.id}
                                            >
                                                {cage.cage_code} -{' '}
                                                {cage.owner_name}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}
                            <label className="text-xs font-medium text-slate-600">
                                Monitoring Date *
                                <input
                                    type="date"
                                    value={form.monitoring_date}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            monitoring_date: event.target.value,
                                        }))
                                    }
                                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                />
                            </label>
                            <label className="text-xs font-medium text-slate-600">
                                Fish Species *
                                <input
                                    value={form.fish_species}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            fish_species: event.target.value,
                                        }))
                                    }
                                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                />
                            </label>
                            <label className="text-xs font-medium text-slate-600">
                                Estimated Population
                                <input
                                    type="number"
                                    min="0"
                                    value={form.estimated_population}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            estimated_population:
                                                event.target.value,
                                        }))
                                    }
                                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                />
                            </label>
                            <label className="text-xs font-medium text-slate-600">
                                Fish Condition *
                                <select
                                    value={form.fish_condition}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            fish_condition: event.target.value,
                                        }))
                                    }
                                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                >
                                    <option>Healthy</option>
                                    <option>Fair</option>
                                    <option>Poor</option>
                                    <option>Under Observation</option>
                                </select>
                            </label>
                            {(
                                [
                                    ['water_condition', 'Water Condition'],
                                    ['feed_information', 'Feed Information'],
                                    [
                                        'mortality_observations',
                                        'Mortality Observations',
                                    ],
                                    ['remarks', 'Remarks'],
                                ] as const
                            ).map(([field, label]) => (
                                <label
                                    key={field}
                                    className="text-xs font-medium text-slate-600 sm:col-span-2"
                                >
                                    {label}
                                    <textarea
                                        value={form[field]}
                                        onChange={(event) =>
                                            setForm((current) => ({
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
                                onClick={() => setDialogOpen(false)}
                                className="h-10 rounded-lg border border-slate-200 px-4 text-sm text-slate-600"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="h-10 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white"
                            >
                                {editing ? 'Save Changes' : 'Save Record'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}
