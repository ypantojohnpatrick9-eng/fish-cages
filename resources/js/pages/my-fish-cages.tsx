import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Fish, MapPin } from 'lucide-react';

type OwnerCage = {
    id: number;
    cage_code: string;
    barangay: string;
    location: string;
    species: string;
    cage_type: string;
    dimensions: string | null;
    status: string;
    registration_date: string | null;
    latitude: string | null;
    longitude: string | null;
};

const statusStyles: Record<string, string> = {
    Active: 'bg-emerald-50 text-emerald-700',
    Inactive: 'bg-slate-100 text-slate-600',
    'Pending Verification': 'bg-amber-50 text-amber-700',
    'Correction Requested': 'bg-sky-50 text-sky-700',
    Rejected: 'bg-rose-50 text-rose-700',
};

export default function MyFishCages({ cages }: { cages: OwnerCage[] }) {
    return (
        <>
            <Head title="My Fish Cages" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                            My records
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                            My Fish Cages
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Read-only municipal records linked to your account.
                        </p>
                    </div>
                    <Link
                        href="/my-applications"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-[#193B5A] shadow-sm"
                    >
                        View my applications
                        <ArrowRight className="size-4" />
                    </Link>
                </header>

                {cages.length > 0 ? (
                    <section
                        aria-label="Fish cages owned by your account"
                        className="grid gap-4 lg:grid-cols-2"
                    >
                        {cages.map((cage) => (
                            <article
                                key={cage.id}
                                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3">
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#193B5A]/10 text-[#193B5A]">
                                            <Fish className="size-5" />
                                        </span>
                                        <div>
                                            <h2 className="font-semibold text-[#344256]">
                                                {cage.cage_code}
                                            </h2>
                                            <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                                                <MapPin className="size-3.5" />
                                                {cage.location}, {cage.barangay}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[cage.status] ?? 'bg-slate-100 text-slate-600'}`}
                                    >
                                        {cage.status}
                                    </span>
                                </div>

                                <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-4 text-sm">
                                    <div>
                                        <dt className="text-xs text-slate-500">
                                            Species
                                        </dt>
                                        <dd className="mt-1 font-medium text-slate-700">
                                            {cage.species}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-slate-500">
                                            Registration date
                                        </dt>
                                        <dd className="mt-1 font-medium text-slate-700">
                                            {cage.registration_date ??
                                                'Not recorded'}
                                        </dd>
                                    </div>
                                </dl>

                                <details className="group mt-4 border-t border-slate-100 pt-3">
                                    <summary className="cursor-pointer list-none text-sm font-semibold text-[#316D9E]">
                                        View cage details
                                    </summary>
                                    <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <dt className="text-xs text-slate-500">
                                                Cage type
                                            </dt>
                                            <dd className="mt-1 text-slate-700">
                                                {cage.cage_type}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-slate-500">
                                                Dimensions
                                            </dt>
                                            <dd className="mt-1 text-slate-700">
                                                {cage.dimensions ??
                                                    'Not recorded'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-slate-500">
                                                Coordinates
                                            </dt>
                                            <dd className="mt-1 break-all text-slate-700">
                                                {cage.latitude && cage.longitude
                                                    ? `${cage.latitude}, ${cage.longitude}`
                                                    : 'Not recorded'}
                                            </dd>
                                        </div>
                                    </dl>
                                </details>

                                <p className="mt-4 text-xs leading-relaxed text-slate-500">
                                    Official cage records are read-only here.
                                    For an application update, visit My
                                    Applications.
                                </p>
                            </article>
                        ))}
                    </section>
                ) : (
                    <section className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                        <Fish className="mx-auto size-9 text-slate-300" />
                        <h2 className="mt-3 font-semibold text-[#344256]">
                            No fish cage records yet
                        </h2>
                        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                            When you submit a registration application and it is
                            recorded for review, it will appear in My
                            Applications.
                        </p>
                        <Link
                            href="/my-applications"
                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#316D9E] hover:underline"
                        >
                            Go to My Applications
                            <ArrowRight className="size-4" />
                        </Link>
                    </section>
                )}
            </div>
        </>
    );
}
