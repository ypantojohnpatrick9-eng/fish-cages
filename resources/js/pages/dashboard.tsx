import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, MapPin, Plus, ShieldAlert } from 'lucide-react';
import { dashboard } from '@/routes';
type Summary = {
    total: number;
    active: number;
    inactive: number;
    pending: number;
    rejected: number;
    correction_requested: number;
    owners: number;
    barangays: number;
};

type AreaDistribution = { name: string; value: number };
type StatusDistribution = { label: string; value: number; color: string };
type MonthlyRegistration = { label: string; value: number };
type Activity = {
    title: string;
    detail: string;
    time: string | null;
    tone: string;
};

export default function Dashboard({
    summary,
    areaDistribution,
    statusDistribution,
    monthlyRegistrations,
    activities,
    asOf,
}: {
    summary: Summary;
    areaDistribution: AreaDistribution[];
    statusDistribution: StatusDistribution[];
    monthlyRegistrations: MonthlyRegistration[];
    activities: Activity[];
    asOf: string;
}) {
    const summaryCards = [
        {
            title: 'Total registered',
            value: summary.total,
            note: 'Authorized records',
            valueClass: 'text-[#193B5A]',
        },
        {
            title: 'Active cages',
            value: summary.active,
            note: `${summary.total ? Math.round((summary.active / summary.total) * 100) : 0}% of registered`,
            valueClass: 'text-emerald-600',
        },
        {
            title: 'Pending verification',
            value: summary.pending,
            note: 'Needs review',
            valueClass: 'text-amber-700',
        },
        {
            title: 'Registered owners',
            value: summary.owners,
            note: `Across ${summary.barangays} barangays`,
            valueClass: 'text-[#193B5A]',
        },
    ];

    const attentionItems = [
        {
            label: 'Pending verification',
            value: summary.pending,
            detail: 'Records awaiting review',
            tone: 'border-amber-200 bg-amber-50 text-amber-900',
        },
        {
            label: 'Correction requests',
            value: summary.correction_requested,
            detail: 'Records returned for updates',
            tone: 'border-sky-100 bg-sky-50 text-[#193B5A]',
        },
        {
            label: 'Rejected registrations',
            value: summary.rejected,
            detail: 'Records not approved',
            tone: 'border-rose-100 bg-rose-50 text-rose-900',
        },
    ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                            Municipal fisheries overview
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                            Fish Cage Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Authorized database records for planning and
                            monitoring
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
                            As of {asOf}
                        </div>
                        <Link
                            href="/fish-cage-registry"
                            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#193B5A] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#102a45]"
                        >
                            <Plus className="size-4" />
                            Register cage
                        </Link>
                    </div>
                </header>

                <section
                    aria-label="Municipal fisheries summary"
                    className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
                >
                    {summaryCards.map((card) => (
                        <article
                            key={card.title}
                            className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(38,52,69,0.06)] md:p-5"
                        >
                            <p className="text-xs font-medium text-slate-500">
                                {card.title}
                            </p>
                            <p
                                className={`mt-2 text-3xl font-semibold ${card.valueClass}`}
                            >
                                {card.value}
                            </p>
                            <p className="mt-1.5 text-xs text-slate-500">
                                {card.note}
                            </p>
                        </article>
                    ))}
                </section>

                <section className="grid gap-4 lg:grid-cols-[1.35fr_0.85fr]">
                    <article className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                        <div>
                            <h2 className="font-semibold text-[#344256]">
                                Cage status
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Current registration breakdown
                            </p>
                        </div>
                        <div className="mt-5 space-y-4">
                            {statusDistribution.map((status) => {
                                const percentage = summary.total
                                    ? Math.round(
                                          (status.value / summary.total) * 100,
                                      )
                                    : 0;

                                return (
                                    <div key={status.label}>
                                        <div className="mb-1.5 flex justify-between gap-3 text-xs">
                                            <span className="font-medium text-slate-600">
                                                {status.label}
                                            </span>
                                            <span className="text-slate-500">
                                                {status.value} cages,{' '}
                                                {percentage}%
                                            </span>
                                        </div>
                                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className={`h-full rounded-full ${status.color}`}
                                                style={{
                                                    width: `${percentage}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <p className="mt-5 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                            Figures reflect authorized database records as of{' '}
                            {asOf}.
                        </p>
                    </article>

                    <article className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold text-[#344256]">
                                    Needs attention
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Applications requiring staff review
                                </p>
                            </div>
                            <ShieldAlert className="size-5 text-[#316D9E]" />
                        </div>
                        <div className="mt-4 space-y-2.5">
                            {attentionItems.map((item) => (
                                <div
                                    key={item.label}
                                    className={`flex items-center justify-between gap-3 rounded-lg border p-3 ${item.tone}`}
                                >
                                    <div>
                                        <p className="text-xs font-semibold">
                                            {item.label}
                                        </p>
                                        <p className="mt-0.5 text-[11px] opacity-80">
                                            {item.detail}
                                        </p>
                                    </div>
                                    <span className="text-lg font-semibold tabular-nums">
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <Link
                            href="/fish-cage-registry"
                            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#316D9E] hover:underline"
                        >
                            Open cage registry
                            <ArrowUpRight className="size-3.5" />
                        </Link>
                    </article>
                </section>

                <section className="grid gap-4 lg:grid-cols-2">
                    <article className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold text-[#344256]">
                                    Fish cage distribution by area
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Registered locations within authorized scope
                                </p>
                            </div>
                            <MapPin className="size-5 text-[#316D9E]" />
                        </div>
                        <div className="mt-5 space-y-4">
                            {areaDistribution.map((area) => (
                                <div key={area.name}>
                                    <div className="mb-1.5 flex justify-between text-xs">
                                        <span className="font-medium text-slate-600">
                                            {area.name}
                                        </span>
                                        <span className="text-slate-500">
                                            {area.value}
                                        </span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full rounded-full bg-[#3979B7]"
                                            style={{
                                                width: `${
                                                    areaDistribution.length
                                                        ? (area.value /
                                                              Math.max(
                                                                  ...areaDistribution.map(
                                                                      (item) =>
                                                                          item.value,
                                                                  ),
                                                              )) *
                                                          100
                                                        : 0
                                                }%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </article>

                    <article className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold text-[#344256]">
                                Monthly registration trends
                            </h2>
                            <span className="rounded-full bg-[#3979B7]/10 px-2.5 py-1 text-xs font-semibold text-[#316D9E]">
                                {monthlyRegistrations.reduce(
                                    (sum, month) => sum + month.value,
                                    0,
                                )}{' '}
                                registrations
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Last 12 months
                        </p>
                        <div className="mt-5 flex h-36 items-end gap-2 border-b border-l border-slate-200 px-2">
                            {monthlyRegistrations.map((month) => (
                                <div
                                    key={month.label}
                                    className="group flex h-full flex-1 items-end"
                                >
                                    <div
                                        className="w-full rounded-t-sm bg-[#3979B7] transition-colors group-hover:bg-[#3979B7]"
                                        style={{
                                            height: `${
                                                monthlyRegistrations.length
                                                    ? (month.value /
                                                          Math.max(
                                                              1,
                                                              ...monthlyRegistrations.map(
                                                                  (item) =>
                                                                      item.value,
                                                              ),
                                                          )) *
                                                      100
                                                    : 0
                                            }%`,
                                        }}
                                        title={`${month.value} registrations`}
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="mt-2 flex justify-between px-1 text-[10px] text-slate-500">
                            {monthlyRegistrations.map((month) => (
                                <span key={month.label}>{month.label}</span>
                            ))}
                        </div>
                    </article>
                </section>

                <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="font-semibold text-[#344256]">
                                Recent system activities
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Recent authorized changes and access events
                            </p>
                        </div>
                        <ShieldAlert className="size-5 text-slate-500" />
                    </div>
                    <div className="mt-4 divide-y divide-[#edf2ef]">
                        {activities.map((activity) => (
                            <div
                                key={`${activity.title}-${activity.time}-${activity.detail}`}
                                className="flex gap-3 py-3 first:pt-0"
                            >
                                <span
                                    className={`mt-1 size-2 shrink-0 rounded-full ${activity.tone}`}
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium text-[#344256]">
                                        {activity.title}
                                    </p>
                                    <p className="mt-0.5 truncate text-xs text-slate-500">
                                        {activity.detail}
                                    </p>
                                </div>
                                <span className="text-[10px] whitespace-nowrap text-slate-500">
                                    {activity.time}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
