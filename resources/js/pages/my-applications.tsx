import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, FileText, Plus, Upload } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

type StaffDecision = {
    status: string;
    remarks: string | null;
    date: string | null;
    staff_name: string | null;
};

type ApplicationCage = {
    owner_name: string;
    contact: string | null;
    barangay: string;
    location: string;
    latitude: string | null;
    longitude: string | null;
    cage_type: string;
    species: string;
    dimensions: string | null;
    registration_date: string | null;
};

type Application = {
    id: number;
    reference: string;
    type: string;
    submitted_at: string | null;
    status: string;
    cage_status: string;
    staff_remarks: string | null;
    staff_decisions: StaffDecision[];
    cage: ApplicationCage;
    documents: {
        id: number;
        name: string;
        size: number;
        uploaded_at: string | null;
    }[];
    can_respond: boolean;
};

type ApplicationFormData = {
    cage_code: string;
    owner_name: string;
    contact: string;
    barangay: string;
    latitude: string;
    longitude: string;
    cage_type: string;
    species: string;
    custom_species: string;
    dimensions: string;
    registration_date: string;
    supporting_documents: File[];
};

type CorrectionFormData = Omit<
    ApplicationFormData,
    'cage_code' | 'registration_date' | 'supporting_documents'
>;

const OTHER_SPECIES_OPTION = '__other__';

const statusStyles: Record<string, string> = {
    'Pending Review': 'bg-amber-50 text-amber-700',
    'Under Verification': 'bg-sky-50 text-sky-700',
    Approved: 'bg-emerald-50 text-emerald-700',
    Rejected: 'bg-rose-50 text-rose-700',
    'Requires Correction': 'bg-orange-50 text-orange-700',
};

function CorrectionForm({
    application,
    speciesOptions,
}: {
    application: Application;
    speciesOptions: string[];
}) {
    const listedSpecies = speciesOptions.includes(application.cage.species);
    const form = useForm<CorrectionFormData>({
        owner_name: application.cage.owner_name,
        contact: application.cage.contact ?? '',
        barangay: application.cage.barangay,
        latitude: application.cage.latitude ?? '',
        longitude: application.cage.longitude ?? '',
        cage_type: application.cage.cage_type,
        species: listedSpecies
            ? application.cage.species
            : OTHER_SPECIES_OPTION,
        custom_species: listedSpecies ? '' : application.cage.species,
        dimensions: application.cage.dimensions ?? '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(`/fish-cages/${application.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <form
            onSubmit={submit}
            className="mt-4 grid gap-3 rounded-lg border border-orange-200 bg-orange-50/50 p-4 sm:grid-cols-2"
        >
            <p className="text-sm font-semibold text-[#344256] sm:col-span-2">
                Respond to the correction request
            </p>
            {(
                [
                    ['owner_name', 'Owner name'],
                    ['contact', 'Contact number'],
                    ['barangay', 'Barangay'],
                    ['latitude', 'Latitude'],
                    ['longitude', 'Longitude'],
                    ['cage_type', 'Cage type'],
                    ['dimensions', 'Dimensions'],
                ] as const
            ).map(([name, label]) => (
                <label
                    key={name}
                    className="grid gap-1 text-xs font-medium text-slate-600"
                >
                    {label}
                    <input
                        value={form.data[name]}
                        onChange={(event) =>
                            form.setData(name, event.target.value)
                        }
                        className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#3979B7]"
                    />
                    {form.errors[name] && (
                        <span className="text-rose-600">
                            {form.errors[name]}
                        </span>
                    )}
                </label>
            ))}
            <label className="grid gap-1 text-xs font-medium text-slate-600">
                Fish species
                <select
                    required
                    value={form.data.species}
                    onChange={(event) => {
                        const species = event.target.value;
                        form.setData('species', species);
                        if (species !== OTHER_SPECIES_OPTION) {
                            form.setData('custom_species', '');
                        }
                    }}
                    className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#3979B7]"
                >
                    <option value="" disabled>
                        Select a species
                    </option>
                    {speciesOptions.map((species) => (
                        <option key={species} value={species}>
                            {species}
                        </option>
                    ))}
                    <option value={OTHER_SPECIES_OPTION}>Other</option>
                </select>
                {form.errors.species && (
                    <span className="text-rose-600">{form.errors.species}</span>
                )}
            </label>
            {form.data.species === OTHER_SPECIES_OPTION && (
                <label className="grid gap-1 text-xs font-medium text-slate-600">
                    Specify fish species
                    <input
                        required
                        value={form.data.custom_species}
                        onChange={(event) =>
                            form.setData('custom_species', event.target.value)
                        }
                        maxLength={100}
                        className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#3979B7]"
                    />
                    {form.errors.custom_species && (
                        <span className="text-rose-600">
                            {form.errors.custom_species}
                        </span>
                    )}
                </label>
            )}
            <div className="sm:col-span-2">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="inline-flex h-9 items-center justify-center rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white disabled:opacity-60"
                >
                    {form.processing
                        ? 'Sending…'
                        : 'Send corrected information'}
                </button>
            </div>
        </form>
    );
}

export default function MyApplications({
    applications,
    ownerName,
    applicationReference,
    today,
    speciesOptions,
}: {
    applications: Application[];
    ownerName: string;
    applicationReference: string;
    today: string;
    speciesOptions: string[];
}) {
    const [showForm, setShowForm] = useState(false);
    const form = useForm<ApplicationFormData>({
        cage_code: applicationReference,
        owner_name: ownerName,
        contact: '',
        barangay: '',
        latitude: '',
        longitude: '',
        cage_type: 'Floating Rectangular',
        species: '',
        custom_species: '',
        dimensions: '',
        registration_date: today,
        supporting_documents: [],
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/fish-cages', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setShowForm(false),
        });
    };

    return (
        <>
            <Head title="My Applications" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                            My records
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                            My Applications
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Track registration submissions and staff decisions.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowForm((open) => !open)}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white"
                    >
                        <Plus className="size-4" />
                        Submit Registration Application
                    </button>
                </header>

                <p className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm leading-relaxed text-sky-800">
                    This portal uses the existing registration review process as
                    a prototype. New submissions are marked Pending
                    Verification; they do not create an approved cage record.
                </p>

                {showForm && (
                    <form
                        onSubmit={submit}
                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <div className="mb-4">
                            <h2 className="font-semibold text-[#344256]">
                                New fish cage registration application
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Required information is sent to staff for
                                review. The application reference is assigned
                                automatically.
                            </p>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <label className="grid gap-1 text-xs font-medium text-slate-600">
                                Application reference
                                <input
                                    value={form.data.cage_code}
                                    readOnly
                                    className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"
                                />
                            </label>
                            <label className="grid gap-1 text-xs font-medium text-slate-600">
                                Owner
                                <input
                                    value={form.data.owner_name}
                                    readOnly
                                    className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"
                                />
                            </label>
                            {(
                                [
                                    ['contact', 'Contact number', 'text'],
                                    ['barangay', 'Barangay', 'text'],
                                    ['latitude', 'Latitude', 'number'],
                                    ['longitude', 'Longitude', 'number'],
                                    ['cage_type', 'Cage type', 'text'],
                                    ['dimensions', 'Dimensions', 'text'],
                                    [
                                        'registration_date',
                                        'Proposed registration date',
                                        'date',
                                    ],
                                ] as const
                            ).map(([name, label, type]) => (
                                <label
                                    key={name}
                                    className="grid gap-1 text-xs font-medium text-slate-600"
                                >
                                    {label}
                                    <input
                                        type={type}
                                        step={
                                            type === 'number'
                                                ? 'any'
                                                : undefined
                                        }
                                        value={form.data[name]}
                                        onChange={(event) =>
                                            form.setData(
                                                name,
                                                event.target.value,
                                            )
                                        }
                                        className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#3979B7]"
                                    />
                                    {form.errors[name] && (
                                        <span className="text-rose-600">
                                            {form.errors[name]}
                                        </span>
                                    )}
                                </label>
                            ))}
                            <label className="grid gap-1 text-xs font-medium text-slate-600">
                                Fish species
                                <select
                                    required
                                    value={form.data.species}
                                    onChange={(event) => {
                                        const species = event.target.value;
                                        form.setData('species', species);
                                        if (species !== OTHER_SPECIES_OPTION) {
                                            form.setData('custom_species', '');
                                        }
                                    }}
                                    className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#3979B7]"
                                >
                                    <option value="" disabled>
                                        Select a species
                                    </option>
                                    {speciesOptions.map((species) => (
                                        <option key={species} value={species}>
                                            {species}
                                        </option>
                                    ))}
                                    <option value={OTHER_SPECIES_OPTION}>
                                        Other
                                    </option>
                                </select>
                                {form.errors.species && (
                                    <span className="text-rose-600">
                                        {form.errors.species}
                                    </span>
                                )}
                            </label>
                            {form.data.species === OTHER_SPECIES_OPTION && (
                                <label className="grid gap-1 text-xs font-medium text-slate-600">
                                    Specify fish species
                                    <input
                                        required
                                        maxLength={100}
                                        value={form.data.custom_species}
                                        onChange={(event) =>
                                            form.setData(
                                                'custom_species',
                                                event.target.value,
                                            )
                                        }
                                        className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#3979B7]"
                                    />
                                    {form.errors.custom_species && (
                                        <span className="text-rose-600">
                                            {form.errors.custom_species}
                                        </span>
                                    )}
                                </label>
                            )}
                            <label className="grid gap-1 text-xs font-medium text-slate-600 sm:col-span-2 lg:col-span-3">
                                Supporting documents (PDF, JPG, or PNG; up to 5
                                files)
                                <span className="flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-500">
                                    <Upload className="size-4" />
                                    <input
                                        type="file"
                                        multiple
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(event) =>
                                            form.setData(
                                                'supporting_documents',
                                                Array.from(
                                                    event.target.files ?? [],
                                                ),
                                            )
                                        }
                                    />
                                </span>
                                {form.errors.supporting_documents && (
                                    <span className="text-rose-600">
                                        {form.errors.supporting_documents}
                                    </span>
                                )}
                            </label>
                        </div>
                        <p className="mt-3 text-xs text-slate-500">
                            Latitude and longitude are required for staff
                            review. Check the coordinates before submitting.
                        </p>
                        {Object.keys(form.errors).length > 0 && (
                            <p className="mt-3 text-sm text-rose-600">
                                Review the highlighted fields before submitting.
                            </p>
                        )}
                        <div className="mt-5 flex flex-wrap gap-2">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex h-10 items-center justify-center rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                {form.processing
                                    ? 'Submitting…'
                                    : 'Submit for staff review'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-600"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}

                <section className="space-y-4" aria-label="Your applications">
                    {applications.length > 0 ? (
                        applications.map((application) => (
                            <article
                                key={application.id}
                                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="flex items-start gap-3">
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#316D9E]">
                                            <FileText className="size-5" />
                                        </span>
                                        <div>
                                            <h2 className="font-semibold text-[#344256]">
                                                {application.reference}
                                            </h2>
                                            <p className="mt-1 text-sm text-slate-500">
                                                {application.type} · Submitted{' '}
                                                {application.submitted_at ??
                                                    'date unavailable'}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[application.status] ?? 'bg-slate-100 text-slate-600'}`}
                                    >
                                        {application.status}
                                    </span>
                                </div>

                                <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500">
                                            Staff remarks
                                        </p>
                                        <p className="mt-1 text-sm leading-relaxed text-slate-700">
                                            {application.staff_remarks ??
                                                'No staff remarks have been recorded.'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500">
                                            Cage location
                                        </p>
                                        <p className="mt-1 text-sm text-slate-700">
                                            {application.cage.location ===
                                            application.cage.barangay
                                                ? application.cage.barangay
                                                : `${application.cage.location}, ${application.cage.barangay}`}
                                        </p>
                                    </div>
                                </div>

                                <details className="mt-4 border-t border-slate-100 pt-3">
                                    <summary className="cursor-pointer list-none text-sm font-semibold text-[#316D9E]">
                                        View application details
                                    </summary>
                                    <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                                        <div>
                                            <dt className="text-xs text-slate-500">
                                                Owner
                                            </dt>
                                            <dd className="mt-1 text-slate-700">
                                                {application.cage.owner_name}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-slate-500">
                                                Species
                                            </dt>
                                            <dd className="mt-1 text-slate-700">
                                                {application.cage.species}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-slate-500">
                                                Cage type
                                            </dt>
                                            <dd className="mt-1 text-slate-700">
                                                {application.cage.cage_type}
                                            </dd>
                                        </div>
                                        {application.staff_decisions.length >
                                            0 && (
                                            <div className="sm:col-span-2 lg:col-span-3">
                                                <dt className="text-xs text-slate-500">
                                                    Staff decision history
                                                </dt>
                                                <dd className="mt-2 space-y-2">
                                                    {application.staff_decisions.map(
                                                        (decision, index) => (
                                                            <div
                                                                key={`${decision.date}-${index}`}
                                                                className="rounded-md bg-slate-50 p-3 text-xs text-slate-600"
                                                            >
                                                                <p className="font-semibold text-slate-700">
                                                                    {
                                                                        decision.status
                                                                    }
                                                                    {decision.date
                                                                        ? ` · ${decision.date}`
                                                                        : ''}
                                                                    {decision.staff_name
                                                                        ? ` · ${decision.staff_name}`
                                                                        : ''}
                                                                </p>
                                                                {decision.remarks && (
                                                                    <p className="mt-1">
                                                                        {
                                                                            decision.remarks
                                                                        }
                                                                    </p>
                                                                )}
                                                            </div>
                                                        ),
                                                    )}
                                                </dd>
                                            </div>
                                        )}
                                        {application.documents.length > 0 && (
                                            <div className="sm:col-span-2 lg:col-span-3">
                                                <dt className="text-xs text-slate-500">
                                                    Supporting documents
                                                </dt>
                                                <dd className="mt-1 flex flex-wrap gap-3">
                                                    {application.documents.map(
                                                        (document) => (
                                                            <Link
                                                                key={
                                                                    document.id
                                                                }
                                                                href={`/fish-cage-documents/${document.id}`}
                                                                className="text-sm font-medium text-[#316D9E] hover:underline"
                                                            >
                                                                {document.name}
                                                            </Link>
                                                        ),
                                                    )}
                                                </dd>
                                            </div>
                                        )}
                                    </dl>
                                </details>

                                {application.can_respond && (
                                    <CorrectionForm
                                        application={application}
                                        speciesOptions={speciesOptions}
                                    />
                                )}
                            </article>
                        ))
                    ) : (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                            <FileText className="mx-auto size-9 text-slate-300" />
                            <h2 className="mt-3 font-semibold text-[#344256]">
                                No applications yet
                            </h2>
                            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                                Submit a registration application to start
                                tracking its review status.
                            </p>
                            <button
                                type="button"
                                onClick={() => setShowForm(true)}
                                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#316D9E] hover:underline"
                            >
                                Submit an application
                                <ArrowRight className="size-4" />
                            </button>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
