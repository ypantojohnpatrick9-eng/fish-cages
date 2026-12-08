import { Head } from '@inertiajs/react';
import {
    Activity,
    CheckCircle2,
    Clock3,
    Fish,
    MapPin,
    ShieldAlert,
    Users,
} from 'lucide-react';
import { dashboard } from '@/routes';

const summaryCards = [
    {
        title: 'Total Registered Fish Cages',
        value: '248',
        note: '+12 this month',
        icon: Fish,
        iconClass: 'bg-[#163A5F]/10 text-[#163A5F]',
    },
    {
        title: 'Active Fish Cages',
        value: '186',
        note: '75% of registered',
        icon: CheckCircle2,
        iconClass: 'bg-emerald-50 text-emerald-600',
    },
    {
        title: 'Inactive Fish Cages',
        value: '38',
        note: '15% of registered',
        icon: Activity,
        iconClass: 'bg-slate-100 text-slate-600',
    },
    {
        title: 'Pending Verification',
        value: '24',
        note: 'Needs attention',
        icon: Clock3,
        iconClass: 'bg-amber-50 text-amber-600',
    },
    {
        title: 'Registered Owners',
        value: '92',
        note: 'Across 8 barangays',
        icon: Users,
        iconClass: 'bg-[#2878A5]/10 text-[#2878A5]',
    },
    {
        title: 'Recent Inspections',
        value: '16',
        note: 'Last 30 days',
        icon: MapPin,
        iconClass: 'bg-[#20A39E]/10 text-[#20A39E]',
    },
];

const areaDistribution = [
    { name: 'Malalag Proper', value: 64, color: 'bg-[#2878A5]' },
    { name: 'Lapu-lapu', value: 52, color: 'bg-[#20A39E]' },
    { name: 'Bucana', value: 48, color: 'bg-[#163A5F]' },
    { name: 'Pitu', value: 35, color: 'bg-sky-400' },
    { name: 'Other Areas', value: 49, color: 'bg-slate-400' },
];

const statusDistribution = [
    { label: 'Active', value: 186, color: 'bg-emerald-500' },
    { label: 'Pending', value: 24, color: 'bg-amber-500' },
    { label: 'Inactive', value: 38, color: 'bg-slate-400' },
];

const monthlyRegistrations = [18, 24, 20, 31, 28, 36, 33, 42, 38, 47, 44, 52];

const activities = [
    {
        title: 'New fish cage registered',
        detail: 'FC-2026-0248 • Malalag Proper',
        time: '12 min ago',
        tone: 'bg-[#2878A5]',
    },
    {
        title: 'Inspection completed',
        detail: 'FC-2026-0192 • Lapu-lapu',
        time: '38 min ago',
        tone: 'bg-emerald-500',
    },
    {
        title: 'Fish cage record verified',
        detail: 'FC-2026-0221 • Bucana',
        time: '1 hr ago',
        tone: 'bg-[#20A39E]',
    },
    {
        title: 'Access denied by ABAC policy',
        detail: 'Owner attempted unauthorized update',
        time: '2 hrs ago',
        tone: 'bg-rose-500',
    },
];

export default function Dashboard() {
    return (
        <>
            <Head title="Dashboard" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F5F7FA] p-4 md:p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2878A5]">
                            Municipal fisheries overview
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#263445]">
                            Fish Cage Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Prototype data for planning and monitoring
                        </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500 shadow-sm">
                        As of December 8, 2026
                    </div>
                </div>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {summaryCards.map((card) => (
                        <div
                            key={card.title}
                            className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(38,52,69,0.06)]"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        {card.title}
                                    </p>
                                    <p className="mt-2 text-3xl font-semibold text-[#263445]">
                                        {card.value}
                                    </p>
                                </div>
                                <div
                                    className={`flex size-10 items-center justify-center rounded-lg ${card.iconClass}`}
                                >
                                    <card.icon className="size-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-xs font-medium text-slate-500">
                                {card.note}
                            </p>
                        </div>
                    ))}
                </section>

                <section className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
                    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="font-semibold text-[#263445]">
                                    Fish Cage Distribution by Area
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Registered prototype locations
                                </p>
                            </div>
                            <MapPin className="size-5 text-[#2878A5]" />
                        </div>
                        <div className="mt-6 space-y-4">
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
                                            className={`h-full rounded-full ${area.color}`}
                                            style={{ width: `${(area.value / 64) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                        <h2 className="font-semibold text-[#263445]">
                            Fish Cage Status
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Current prototype status
                        </p>
                        <div className="mx-auto mt-5 flex size-40 items-center justify-center rounded-full bg-[conic-gradient(#10b981_0_75%,#f59e0b_75%_85%,#94a3b8_85%_100%)]">
                            <div className="flex size-24 flex-col items-center justify-center rounded-full bg-white">
                                <span className="text-2xl font-semibold text-[#263445]">
                                    248
                                </span>
                                <span className="text-xs text-slate-500">Total</span>
                            </div>
                        </div>
                        <div className="mt-5 space-y-2">
                            {statusDistribution.map((status) => (
                                <div
                                    key={status.label}
                                    className="flex items-center justify-between text-xs"
                                >
                                    <div className="flex items-center gap-2 text-slate-600">
                                        <span
                                            className={`size-2 rounded-full ${status.color}`}
                                        />
                                        {status.label}
                                    </div>
                                    <span className="font-semibold text-[#263445]">
                                        {status.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
                    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="font-semibold text-[#263445]">
                                    Monthly Registration Trends
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    2026 registrations
                                </p>
                            </div>
                            <span className="rounded-full bg-[#20A39E]/10 px-2.5 py-1 text-xs font-semibold text-[#16827F]">
                                +18.4%
                            </span>
                        </div>
                        <div className="mt-6 flex h-44 items-end gap-2 border-b border-l border-slate-200 px-2">
                            {monthlyRegistrations.map((value, index) => (
                                <div
                                    key={index}
                                    className="group flex h-full flex-1 items-end"
                                >
                                    <div
                                        className="w-full rounded-t-sm bg-[#2878A5] transition-colors group-hover:bg-[#20A39E]"
                                        style={{ height: `${(value / 52) * 100}%` }}
                                        title={`${value} registrations`}
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="mt-2 flex justify-between px-1 text-[10px] text-slate-400">
                            <span>Jan</span>
                            <span>Mar</span>
                            <span>May</span>
                            <span>Jul</span>
                            <span>Sep</span>
                            <span>Dec</span>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold text-[#263445]">
                                Recent System Activities
                            </h2>
                            <ShieldAlert className="size-5 text-slate-400" />
                        </div>
                        <div className="mt-4 divide-y divide-slate-100">
                            {activities.map((activity) => (
                                <div
                                    key={activity.title}
                                    className="flex gap-3 py-3 first:pt-0"
                                >
                                    <span
                                        className={`mt-1 size-2 shrink-0 rounded-full ${activity.tone}`}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-[#263445]">
                                            {activity.title}
                                        </p>
                                        <p className="mt-0.5 truncate text-xs text-slate-500">
                                            {activity.detail}
                                        </p>
                                    </div>
                                    <span className="whitespace-nowrap text-[10px] text-slate-400">
                                        {activity.time}
                                    </span>
                                </div>
                            ))}
                        </div>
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
