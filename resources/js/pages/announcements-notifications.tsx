import { Head, Link } from '@inertiajs/react';
import { Bell, CalendarDays, FileText } from 'lucide-react';

export default function AnnouncementsNotifications({
    announcements,
    notifications,
    notificationsConfigured,
}: {
    announcements: unknown[];
    notifications: unknown[];
    notificationsConfigured: boolean;
}) {
    return (
        <>
            <Head title="Announcements & Notifications" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <header>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                        Main
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                        Announcements &amp; Notifications
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Municipal updates and personal account messages.
                    </p>
                </header>

                <section className="grid gap-4 xl:grid-cols-2">
                    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-lg bg-sky-50 text-[#316D9E]">
                                <CalendarDays className="size-5" />
                            </span>
                            <div>
                                <h2 className="font-semibold text-[#344256]">
                                    Municipal announcements
                                </h2>
                                <p className="text-xs text-slate-500">
                                    General notices, inspections, and reminders
                                </p>
                            </div>
                        </div>
                        {announcements.length > 0 ? (
                            <div className="mt-4 space-y-3">
                                {announcements.map((announcement, index) => (
                                    <article
                                        key={index}
                                        className="rounded-lg border border-slate-100 p-4"
                                    >
                                        {String(announcement)}
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-500">
                                No announcement records are available. The
                                current system does not yet include a
                                staff-publishing source for announcements.
                            </p>
                        )}
                    </article>

                    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                                <Bell className="size-5" />
                            </span>
                            <div>
                                <h2 className="font-semibold text-[#344256]">
                                    Personal notifications
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Application and inspection updates
                                </p>
                            </div>
                        </div>
                        {notifications.length > 0 ? (
                            <div className="mt-4 space-y-3">
                                {notifications.map((notification, index) => (
                                    <article
                                        key={index}
                                        className="rounded-lg border border-slate-100 p-4"
                                    >
                                        {String(notification)}
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-500">
                                {notificationsConfigured
                                    ? 'You have no notifications.'
                                    : 'Personal notification storage is not configured in the current system. Read/unread state cannot be saved yet.'}
                            </p>
                        )}
                    </article>
                </section>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-start gap-3">
                        <FileText className="mt-0.5 size-5 text-[#316D9E]" />
                        <div>
                            <h2 className="font-semibold text-[#344256]">
                                Stay up to date
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Application decisions and inspection schedules
                                currently appear on their respective pages.
                            </p>
                            <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-[#316D9E]">
                                <Link
                                    href="/my-applications"
                                    className="hover:underline"
                                >
                                    My Applications
                                </Link>
                                <Link
                                    href="/inspection-updates"
                                    className="hover:underline"
                                >
                                    Inspection Updates
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
