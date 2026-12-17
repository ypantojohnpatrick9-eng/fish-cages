import { Head, Link } from '@inertiajs/react';
import { CalendarDays, ClipboardCheck } from 'lucide-react';

type Inspection = {
    id: number;
    inspection_code: string;
    cage_code: string | null;
    barangay: string | null;
    location: string | null;
    scheduled_date: string | null;
    status: string;
    findings: string | null;
    recommendations: string | null;
};

function InspectionCard({ inspection }: { inspection: Inspection }) {
    const completed = inspection.status === 'Completed';

    return (
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#316D9E]">
                        <ClipboardCheck className="size-5" />
                    </span>
                    <div>
                        <h2 className="font-semibold text-[#344256]">
                            {inspection.inspection_code}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            {inspection.cage_code} · {inspection.location},{' '}
                            {inspection.barangay}
                        </p>
                    </div>
                </div>
                <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                        completed
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                    }`}
                >
                    {inspection.status}
                </span>
            </div>

            <p className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                <CalendarDays className="size-4 text-slate-500" />
                Inspection date: {inspection.scheduled_date ?? 'Not scheduled'}
            </p>

            {completed && (
                <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                    <div>
                        <h3 className="text-xs font-semibold text-slate-500">
                            Published findings
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
                            {inspection.findings ||
                                'No findings were recorded.'}
                        </p>
                    </div>
                    <div>
                        <h3 className="text-xs font-semibold text-slate-500">
                            Recommendations
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
                            {inspection.recommendations ||
                                'No recommendations were recorded.'}
                        </p>
                    </div>
                </div>
            )}
        </article>
    );
}

export default function OwnerInspectionUpdates({
    inspections,
}: {
    inspections: Inspection[];
}) {
    const upcoming = inspections.filter(
        (inspection) => inspection.status !== 'Completed',
    );
    const completed = inspections.filter(
        (inspection) => inspection.status === 'Completed',
    );

    return (
        <>
            <Head title="Inspection Updates" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <header>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                        My records
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                        Inspection Updates
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Schedules and completed findings for inspections linked
                        to your cages.
                    </p>
                </header>

                <section
                    className="space-y-3"
                    aria-label="Scheduled inspections"
                >
                    <h2 className="font-semibold text-[#344256]">
                        Schedules and in-progress inspections
                    </h2>
                    {upcoming.length > 0 ? (
                        upcoming.map((inspection) => (
                            <InspectionCard
                                key={inspection.id}
                                inspection={inspection}
                            />
                        ))
                    ) : (
                        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500">
                            No upcoming inspections are assigned to your cages.
                        </p>
                    )}
                </section>

                <section
                    className="space-y-3"
                    aria-label="Completed inspections"
                >
                    <h2 className="font-semibold text-[#344256]">
                        Completed inspections
                    </h2>
                    {completed.length > 0 ? (
                        completed.map((inspection) => (
                            <InspectionCard
                                key={inspection.id}
                                inspection={inspection}
                            />
                        ))
                    ) : (
                        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500">
                            Completed inspection findings will appear here when
                            staff record them.
                        </p>
                    )}
                </section>

                <p className="text-xs leading-relaxed text-slate-500">
                    This page is view-only. Owners cannot schedule inspections
                    or create or approve official inspection results.
                </p>
                <Link
                    href="/my-fish-cages"
                    className="text-sm font-semibold text-[#316D9E] hover:underline"
                >
                    Back to My Fish Cages
                </Link>
            </div>
        </>
    );
}
