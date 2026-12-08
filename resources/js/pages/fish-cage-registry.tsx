import { Head } from '@inertiajs/react';
import {
    ChevronDown,
    Edit3,
    Eye,
    Plus,
    Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';

type CageStatus = 'Active' | 'Inactive' | 'Pending Verification';

type CageRecord = {
    id: string;
    owner: string;
    contact: string;
    barangay: string;
    location: string;
    latitude: string;
    longitude: string;
    cageType: string;
    species: string;
    dimensions: string;
    registrationDate: string;
    status: CageStatus;
};

const initialRecords: CageRecord[] = [
    { id: 'FC-2026-0248', owner: 'Juan Dela Cruz', contact: '0917 000 1001', barangay: 'Malalag Proper', location: 'Malalag Bay Zone A', latitude: '6.5948', longitude: '125.4026', cageType: 'Floating Rectangular', species: 'Milkfish', dimensions: '10m x 10m x 5m', registrationDate: '2026-12-02', status: 'Active' },
    { id: 'FC-2026-0241', owner: 'Maria Santos', contact: '0917 000 1002', barangay: 'Lapu-lapu', location: 'Coastal Marker 3', latitude: '6.6012', longitude: '125.4094', cageType: 'Circular HDPE', species: 'Tilapia', dimensions: '12m diameter', registrationDate: '2026-11-26', status: 'Pending Verification' },
    { id: 'FC-2026-0236', owner: 'Pedro Ramirez', contact: '0917 000 1003', barangay: 'Bucana', location: 'Bucana Coastal Zone', latitude: '6.5869', longitude: '125.3971', cageType: 'Floating Rectangular', species: 'Milkfish', dimensions: '8m x 8m x 4m', registrationDate: '2026-11-18', status: 'Inactive' },
    { id: 'FC-2026-0227', owner: 'Ana Villanueva', contact: '0917 000 1004', barangay: 'Pitu', location: 'Pitu Bay Zone', latitude: '6.6105', longitude: '125.3942', cageType: 'Square Net Pen', species: 'Grouper', dimensions: '15m x 15m x 6m', registrationDate: '2026-11-12', status: 'Active' },
    { id: 'FC-2026-0219', owner: 'Ramon Lopez', contact: '0917 000 1005', barangay: 'Malalag Proper', location: 'Malalag Bay Zone C', latitude: '6.5886', longitude: '125.4081', cageType: 'Floating Rectangular', species: 'Milkfish', dimensions: '10m x 10m x 5m', registrationDate: '2026-10-28', status: 'Active' },
];

const emptyRecord: CageRecord = {
    id: '',
    owner: '',
    contact: '',
    barangay: '',
    location: '',
    latitude: '',
    longitude: '',
    cageType: '',
    species: '',
    dimensions: '',
    registrationDate: '',
    status: 'Pending Verification',
};

function StatusBadge({ status }: { status: CageStatus }) {
    const styles: Record<CageStatus, string> = {
        Active: 'bg-emerald-50 text-emerald-700',
        Inactive: 'bg-slate-100 text-slate-600',
        'Pending Verification': 'bg-amber-50 text-amber-700',
    };

    return (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>
            {status}
        </span>
    );
}

export default function FishCageRegistry() {
    const [records, setRecords] = useState(initialRecords);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<CageStatus | 'All'>('All');
    const [barangay, setBarangay] = useState('All Barangays');
    const [dialogMode, setDialogMode] = useState<'create' | 'edit' | 'view' | null>(null);
    const [formRecord, setFormRecord] = useState<CageRecord>(emptyRecord);
    const [formError, setFormError] = useState('');

    const filteredRecords = useMemo(() => records.filter((record) => {
        const matchesSearch = record.id.toLowerCase().includes(search.toLowerCase())
            || record.owner.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = status === 'All' || record.status === status;
        const matchesBarangay = barangay === 'All Barangays' || record.barangay === barangay;
        return matchesSearch && matchesStatus && matchesBarangay;
    }), [barangay, records, search, status]);

    const openCreate = () => {
        setFormRecord({
            ...emptyRecord,
            id: `FC-2026-${String(records.length + 249).padStart(4, '0')}`,
            registrationDate: '2026-12-08',
        });
        setFormError('');
        setDialogMode('create');
    };

    const openRecord = (record: CageRecord, mode: 'edit' | 'view') => {
        setFormRecord({ ...record });
        setFormError('');
        setDialogMode(mode);
    };

    const submitForm = (event: FormEvent) => {
        event.preventDefault();
        const requiredFields = [
            formRecord.id,
            formRecord.owner,
            formRecord.contact,
            formRecord.barangay,
            formRecord.location,
            formRecord.latitude,
            formRecord.longitude,
            formRecord.cageType,
            formRecord.species,
            formRecord.registrationDate,
        ];

        if (requiredFields.some((value) => !value.trim())) {
            setFormError('Complete all required registration fields.');
            return;
        }

        if (!window.confirm(dialogMode === 'edit'
            ? 'Save changes to this prototype fish cage record?'
            : 'Add this fish cage to the temporary prototype registry?')) {
            return;
        }

        if (dialogMode === 'edit') {
            setRecords((current) => current.map((record) =>
                record.id === formRecord.id ? formRecord : record));
        } else {
            setRecords((current) => [formRecord, ...current]);
        }
        setDialogMode(null);
    };

    const updateStatus = (record: CageRecord, nextStatus: CageStatus) => {
        if (!window.confirm(`Change ${record.id} status to ${nextStatus}?`)) return;
        setRecords((current) => current.map((item) =>
            item.id === record.id ? { ...item, status: nextStatus } : item));
    };

    return (
        <>
            <Head title="Fish Cage Registry" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F5F7FA] p-4 md:p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2878A5]">
                            Registration management
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#263445]">
                            Fish Cage Registry
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Prototype records — changes remain temporary for this session
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#163A5F] px-4 text-sm font-semibold text-white shadow-sm"
                    >
                        <Plus className="size-4" />
                        Register Fish Cage
                    </button>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                    <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-4">
                        <div className="relative min-w-[220px] flex-1">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search cage ID or owner"
                                className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-[#2878A5]"
                            />
                        </div>
                        <label className="relative">
                            <select
                                value={status}
                                onChange={(event) => setStatus(event.target.value as CageStatus | 'All')}
                                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm text-slate-600 outline-none"
                            >
                                <option>All</option>
                                <option>Active</option>
                                <option>Inactive</option>
                                <option>Pending Verification</option>
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-3 -translate-y-1/2 text-slate-400" />
                        </label>
                        <label className="relative">
                            <select
                                value={barangay}
                                onChange={(event) => setBarangay(event.target.value)}
                                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm text-slate-600 outline-none"
                            >
                                <option>All Barangays</option>
                                <option>Malalag Proper</option>
                                <option>Lapu-lapu</option>
                                <option>Bucana</option>
                                <option>Pitu</option>
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-3 -translate-y-1/2 text-slate-400" />
                        </label>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[960px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase tracking-wide text-slate-500">
                                    <th className="px-4 py-3 font-semibold">Cage ID</th>
                                    <th className="px-4 py-3 font-semibold">Owner</th>
                                    <th className="px-4 py-3 font-semibold">Barangay</th>
                                    <th className="px-4 py-3 font-semibold">Species</th>
                                    <th className="px-4 py-3 font-semibold">Status</th>
                                    <th className="px-4 py-3 font-semibold">Registered</th>
                                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredRecords.map((record) => (
                                    <tr key={record.id} className="text-slate-700 hover:bg-slate-50/60">
                                        <td className="px-4 py-3 font-semibold text-[#263445]">{record.id}</td>
                                        <td className="px-4 py-3">{record.owner}</td>
                                        <td className="px-4 py-3">{record.barangay}</td>
                                        <td className="px-4 py-3">{record.species}</td>
                                        <td className="px-4 py-3">
                                            <select
                                                value={record.status}
                                                onChange={(event) => updateStatus(record, event.target.value as CageStatus)}
                                                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600"
                                            >
                                                <option>Active</option>
                                                <option>Inactive</option>
                                                <option>Pending Verification</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">{record.registrationDate}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => openRecord(record, 'view')}
                                                    className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-[#2878A5]"
                                                    title="View cage"
                                                >
                                                    <Eye className="size-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openRecord(record, 'edit')}
                                                    className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-[#2878A5]"
                                                    title="Edit cage"
                                                >
                                                    <Edit3 className="size-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredRecords.length === 0 && (
                            <div className="py-12 text-center text-sm text-slate-500">
                                No prototype records match the selected filters.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {dialogMode && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/40 p-4">
                    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-[#2878A5]">
                                    {dialogMode === 'view' ? 'Fish cage information' : 'Prototype registry record'}
                                </p>
                                <h2 className="mt-1 text-lg font-semibold text-[#263445]">
                                    {dialogMode === 'create' ? 'Register Fish Cage' : formRecord.id}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDialogMode(null)}
                                className="rounded-md px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
                            >
                                Close
                            </button>
                        </div>

                        {dialogMode === 'view' ? (
                            <div className="grid gap-5 p-5 sm:grid-cols-2">
                                {[
                                    ['Owner', formRecord.owner],
                                    ['Contact Information', formRecord.contact],
                                    ['Barangay', formRecord.barangay],
                                    ['Specific Location', formRecord.location],
                                    ['Latitude', formRecord.latitude],
                                    ['Longitude', formRecord.longitude],
                                    ['Cage Type', formRecord.cageType],
                                    ['Fish Species', formRecord.species],
                                    ['Cage Dimensions', formRecord.dimensions],
                                    ['Date of Registration', formRecord.registrationDate],
                                    ['Status', formRecord.status],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <p className="text-xs text-slate-400">{label}</p>
                                        <p className="mt-1 text-sm font-medium text-[#263445]">{value}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <form onSubmit={submitForm} className="p-5">
                                {formError && (
                                    <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                        {formError}
                                    </div>
                                )}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {([
                                        ['id', 'Fish Cage ID', true],
                                        ['owner', 'Owner Name', true],
                                        ['contact', 'Contact Information', true],
                                        ['barangay', 'Barangay', true],
                                        ['location', 'Specific Location', true],
                                        ['latitude', 'Latitude', true],
                                        ['longitude', 'Longitude', true],
                                        ['cageType', 'Cage Type', true],
                                        ['species', 'Fish Species', true],
                                        ['dimensions', 'Cage Dimensions', false],
                                        ['registrationDate', 'Date of Registration', true],
                                    ] as [keyof CageRecord, string, boolean][]).map(([field, label, required]) => (
                                        <label key={field} className="text-xs font-medium text-slate-600">
                                            {label}
                                            {required && <span className="ml-1 text-rose-500">*</span>}
                                            <input
                                                type={field === 'registrationDate' ? 'date' : 'text'}
                                                value={formRecord[field]}
                                                onChange={(event) => setFormRecord((current) => ({
                                                    ...current,
                                                    [field]: event.target.value,
                                                }))}
                                                className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-[#263445] outline-none focus:border-[#2878A5]"
                                            />
                                        </label>
                                    ))}
                                    <label className="text-xs font-medium text-slate-600">
                                        Registration Status
                                        <select
                                            value={formRecord.status}
                                            onChange={(event) => setFormRecord((current) => ({
                                                ...current,
                                                status: event.target.value as CageStatus,
                                            }))}
                                            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-[#263445] outline-none"
                                        >
                                            <option>Active</option>
                                            <option>Inactive</option>
                                            <option>Pending Verification</option>
                                        </select>
                                    </label>
                                </div>
                                <div className="mt-5 flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setDialogMode(null)}
                                        className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-600"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="h-10 rounded-lg bg-[#163A5F] px-4 text-sm font-semibold text-white"
                                    >
                                        {dialogMode === 'edit' ? 'Save Changes' : 'Add Fish Cage'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
