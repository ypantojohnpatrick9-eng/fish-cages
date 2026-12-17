import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Bell,
    CalendarDays,
    CheckCircle2,
    Clock3,
    FileText,
    Fish,
    LifeBuoy,
} from 'lucide-react';

type OwnerCage = {
    id: number;
    cage_code: string;
    barangay: string;
    location: string;
    species: string;
    status: string;
    registration_date: string | null;
};

type Summary = {
    total: number;
    active: number;
    pending: number;
    needsAttention: number;
    registeredFishCages: number;
    pendingApplications: number;
    approvedApplications: number;
    unreadNotifications: number | null;
};

type Inspection = {
    inspection_code: string;
    cage_code: string | null;
    location: string | null;
    scheduled_date: string | null;
};

type Activity = {
    title: string;
    detail: string;
    time: string | null;
    tone: string;
};

const statusStyles: Record<string, string> = {
    Active: 'bg-emerald-50 text-emerald-700',
    Inactive: 'bg-slate-100 text-slate-600',
    'Pending Verification': 'bg-amber-50 text-amber-700',
    'Correction Requested': 'bg-sky-50 text-sky-700',
    Rejected: 'bg-rose-50 text-rose-700',
};

function EmptyState({ children }: { children: React.ReactNode }) {
    return (
        <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-500">
            {children}
        </p>
    );
}

export default function OwnerDashboard({
    ownerName,
    summary,
    cages,
    upcomingInspections,
    recentActivities,
}: {
    ownerName: string;
    summary: Summary;
    cages: OwnerCage[];
    announcements: unknown[];
    notifications: unknown[];
    upcomingInspections: Inspection[];
    recentActivities: Activity[];
}) {
    const cards = [
        {
            title: 'My Registered Fish Cages',
            value: summary.registeredFishCages,
            icon: Fish,
            color: 'bg-[#193B5A]/10 text-[#193B5A]',
        },
        {
            title: 'Pending Applications',
            value: summary.pendingApplications,
            icon: Clock3,
            color: 'bg-amber-50 text-amber-600',
        },
        {
            title: 'Approved Applications',
            value: summary.approvedApplications,
            icon: CheckCircle2,
            color: 'bg-emerald-50 text-emerald-600',
        },
        {
            title: 'Unread Notifications',
            value:
                summary.unreadNotifications === null
                    ? 'Not configured'
                    : summary.unreadNotifications,
            icon: Bell,
            color: 'bg-sky-50 text-sky-600',
        },
    ];

    return (
        <>
            <Head title="Owner Dashboard" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                            Fish cage owner portal
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                            Welcome, {ownerName}
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Your cage records, applications, and municipal
                            updates in one place.
                        </p>
                    </div>
                    <Link
                        href="/my-applications"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#102a45]"
                    >
                        <FileText className="size-4" />
                        View my applications
                    </Link>
                </header>

                <section
                    aria-label="Owner account summary"
                    className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
                >
                    {cards.map((card) => (
                        <article
                            key={card.title}
                            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-5"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        {card.title}
                                    </p>
                                    <p className="mt-2 text-2xl font-semibold text-[#344256]">
                                        {card.value}
                                    </p>
                                </div>
                                <span
                                    className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${card.color}`}
                                >
                                    <card.icon className="size-5" />
                                </span>
                            </div>
                        </article>
                    ))}
                </section>

                <section className="grid gap-4 lg:grid-cols-2">
                    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold text-[#344256]">
                                    Latest announcements
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Updates published for fish cage owners
                                </p>
                            </div>
                            <Bell className="size-5 text-[#316D9E]" />
                        </div>
                        <EmptyState>
                            No announcement records are available in the current
                            system setup.
                        </EmptyState>
                        <Link
                            href="/announcements-notifications"
                            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#316D9E] hover:underline"
                        >
                            Announcements &amp; notifications
                            <ArrowRight className="size-4" />
                        </Link>
                    </article>

                    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold text-[#344256]">
                                    Recent notifications
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Personal updates for your account
                                </p>
                            </div>
                            <Bell className="size-5 text-[#316D9E]" />
                        </div>
                        <EmptyState>
                            Personal notifications are not configured in the
                            current system setup.
                        </EmptyState>
                    </article>

                    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold text-[#344256]">
                                    Application status
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Recent submissions linked to your account
                                </p>
                            </div>
                            <Link
                                href="/my-applications"
                                className="text-xs font-semibold text-[#316D9E] hover:underline"
                            >
                                View all
                            </Link>
                        </div>
                        {cages.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {cages.slice(0, 4).map((cage) => (
                                    <div
                                        key={cage.id}
                                        className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div>
                                            <p className="font-semibold text-[#344256]">
                                                {cage.cage_code}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {cage.location}, {cage.barangay}
                                            </p>
                                        </div>
                                        <span
                                            className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[cage.status] ?? 'bg-slate-100 text-slate-600'}`}
                                        >
                                            {cage.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <EmptyState>
                                You do not have any cage applications yet.
                                Submitted registration applications will appear
                                here.
                            </EmptyState>
                        )}
                    </article>

                    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold text-[#344256]">
                                    Upcoming inspections
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Schedules assigned to your cages
                                </p>
                            </div>
                            <CalendarDays className="size-5 text-[#316D9E]" />
                        </div>
                        {upcomingInspections.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {upcomingInspections.map((inspection) => (
                                    <div
                                        key={inspection.inspection_code}
                                        className="py-3"
                                    >
                                        <p className="font-semibold text-[#344256]">
                                            {inspection.cage_code}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {inspection.location} ·{' '}
                                            {inspection.scheduled_date}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <EmptyState>
                                There are no upcoming inspections assigned to
                                your fish cages.
                            </EmptyState>
                        )}
                        <Link
                            href="/inspection-updates"
                            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#316D9E] hover:underline"
                        >
                            View inspection updates
                            <ArrowRight className="size-4" />
                        </Link>
                    </article>

                    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold text-[#344256]">
                                    Recent activities
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Application and inspection updates for your
                                    account
                                </p>
                            </div>
                            <LifeBuoy className="size-5 text-[#316D9E]" />
                        </div>
                        {recentActivities.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {recentActivities.map((activity, index) => (
                                    <div
                                        key={`${activity.title}-${index}`}
                                        className="flex items-start gap-3 py-3"
                                    >
                                        <span
                                            className={`mt-1.5 size-2 shrink-0 rounded-full ${activity.tone}`}
                                        />
                                        <div>
                                            <p className="text-sm font-medium text-[#344256]">
                                                {activity.title}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {activity.detail}
                                            </p>
                                            {activity.time && (
                                                <p className="mt-1 text-[11px] text-slate-500">
                                                    {activity.time}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <EmptyState>
                                Your recent application and inspection
                                activities will appear here.
                            </EmptyState>
                        )}
                    </article>
                </section>
            </div>
        </>
    );
}
