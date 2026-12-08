import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    ChartNoAxesCombined,
    ClipboardCheck,
    Fish,
    MapPinned,
    ScanSearch,
    ShieldCheck,
    Waves,
} from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { dashboard, login } from '@/routes';
import { register } from '@/routes';

const capabilities = [
    {
        number: '01',
        icon: MapPinned,
        title: 'Map & register',
        description:
            'Keep fish cage records connected to a clear geographic view, with searchable locations and status filters.',
        color: 'bg-sky-50 text-[#2878A5]',
    },
    {
        number: '02',
        icon: ClipboardCheck,
        title: 'Monitor & inspect',
        description:
            'Follow cage status, plan field inspections, and keep inspection notes within the same workflow.',
        color: 'bg-teal-50 text-[#16827F]',
    },
    {
        number: '03',
        icon: ScanSearch,
        title: 'Review detections',
        description:
            'Explore a simulated image-review workflow for future fish cage detection and manual verification.',
        color: 'bg-indigo-50 text-indigo-700',
    },
    {
        number: '04',
        icon: ShieldCheck,
        title: 'Manage access',
        description:
            'Demonstrate role, record, and area-based access decisions while keeping real authorization server-side.',
        color: 'bg-amber-50 text-amber-700',
    },
];

const workflow = [
    ['Register', 'Record ownership, cage details, and location information.'],
    ['Locate', 'Review registered and detected locations on the GIS map.'],
    [
        'Inspect',
        'Schedule visits, document findings, and track status changes.',
    ],
    [
        'Report',
        'Filter inventory and activity summaries for operational review.',
    ],
];

function CoastalMapIllustration() {
    return (
        <div className="relative overflow-hidden rounded-[1.75rem] border border-white/70 bg-[#e7f1f2] shadow-[0_24px_70px_rgba(22,58,95,0.16)]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_22%,rgba(32,163,158,0.13),transparent_42%)]" />
            <svg
                viewBox="0 0 640 470"
                role="img"
                aria-label="Illustrative coastal map with sample fish cage markers"
                className="relative block aspect-[1.36/1] w-full"
            >
                <defs>
                    <pattern
                        id="map-grid"
                        width="40"
                        height="40"
                        patternUnits="userSpaceOnUse"
                    >
                        <path
                            d="M40 0H0V40"
                            fill="none"
                            stroke="#163A5F"
                            strokeOpacity=".07"
                            strokeWidth="1"
                        />
                    </pattern>
                    <filter
                        id="marker-shadow"
                        x="-80%"
                        y="-80%"
                        width="260%"
                        height="260%"
                    >
                        <feDropShadow
                            dx="0"
                            dy="3"
                            stdDeviation="3"
                            floodColor="#163A5F"
                            floodOpacity=".2"
                        />
                    </filter>
                </defs>
                <rect width="640" height="470" fill="#d9eaec" />
                <rect width="640" height="470" fill="url(#map-grid)" />
                <path
                    d="M0 0h258c-13 48 10 69 44 91 37 24 37 57 4 82-30 23-25 43 12 61 39 19 39 48 4 72-37 25-41 56-3 80 28 18 42 46 28 84H0V0Z"
                    fill="#f3f4ed"
                />
                <path
                    d="M258 0c-13 48 10 69 44 91 37 24 37 57 4 82-30 23-25 43 12 61 39 19 39 48 4 72-37 25-41 56-3 80 28 18 42 46 28 84"
                    fill="none"
                    stroke="#aac6bd"
                    strokeWidth="3"
                />
                <path
                    d="M49 73h132m-132 48h117m-117 48h102m-102 48h137m-137 48h102m-102 48h128m-128 48h98"
                    stroke="#163A5F"
                    strokeOpacity=".09"
                    strokeWidth="2"
                    strokeDasharray="5 7"
                />
                <path
                    d="M87 36v385m54-385v385m54-385v385m54-385v385"
                    stroke="#163A5F"
                    strokeOpacity=".06"
                    strokeWidth="2"
                />

                <g
                    fill="#687f7c"
                    fontFamily="sans-serif"
                    fontSize="12"
                    fontWeight="600"
                    letterSpacing="1.2"
                >
                    <text x="54" y="58">
                        MALALAG BAY
                    </text>
                    <text x="421" y="95">
                        COASTAL ZONE
                    </text>
                    <text x="434" y="373">
                        AQUACULTURE AREA
                    </text>
                </g>
                <g fill="#163A5F" fontFamily="sans-serif" fontSize="11">
                    <text x="54" y="105">
                        Municipal waters
                    </text>
                    <text x="421" y="117">
                        Monitoring overview
                    </text>
                </g>

                <g filter="url(#marker-shadow)">
                    <circle cx="356" cy="139" r="13" fill="#fff" />
                    <circle cx="356" cy="139" r="7" fill="#22a06b" />
                    <circle cx="412" cy="212" r="13" fill="#fff" />
                    <circle cx="412" cy="212" r="7" fill="#e7a82b" />
                    <circle cx="333" cy="284" r="13" fill="#fff" />
                    <circle cx="333" cy="284" r="7" fill="#22a06b" />
                    <circle cx="458" cy="302" r="13" fill="#fff" />
                    <circle cx="458" cy="302" r="7" fill="#7b8b9b" />
                </g>

                <g transform="translate(24 22)">
                    <rect
                        width="238"
                        height="40"
                        rx="20"
                        fill="#fff"
                        fillOpacity=".93"
                    />
                    <circle cx="19" cy="20" r="5" fill="#20A39E" />
                    <text
                        x="33"
                        y="24"
                        fill="#163A5F"
                        fontFamily="sans-serif"
                        fontSize="11"
                        fontWeight="700"
                        letterSpacing=".8"
                    >
                        ILLUSTRATIVE MAP · SAMPLE DATA
                    </text>
                </g>

                <g transform="translate(382 20)">
                    <rect
                        width="230"
                        height="78"
                        rx="14"
                        fill="#fff"
                        fillOpacity=".94"
                    />
                    <text
                        x="18"
                        y="25"
                        fill="#667786"
                        fontFamily="sans-serif"
                        fontSize="10"
                        fontWeight="700"
                        letterSpacing="1"
                    >
                        STATUS OVERVIEW
                    </text>
                    <circle cx="20" cy="48" r="4" fill="#22a06b" />
                    <text
                        x="30"
                        y="52"
                        fill="#33485a"
                        fontFamily="sans-serif"
                        fontSize="11"
                    >
                        Active
                    </text>
                    <circle cx="91" cy="48" r="4" fill="#e7a82b" />
                    <text
                        x="101"
                        y="52"
                        fill="#33485a"
                        fontFamily="sans-serif"
                        fontSize="11"
                    >
                        Pending
                    </text>
                    <circle cx="177" cy="48" r="4" fill="#7b8b9b" />
                    <text
                        x="187"
                        y="52"
                        fill="#33485a"
                        fontFamily="sans-serif"
                        fontSize="11"
                    >
                        Other
                    </text>
                </g>

                <g transform="translate(388 354)">
                    <rect width="224" height="86" rx="16" fill="#163A5F" />
                    <path
                        d="M19 54c5-3 9-3 14 0s9 3 14 0 9-3 14 0 9 3 14 0"
                        fill="none"
                        stroke="#20A39E"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                    <text
                        x="19"
                        y="29"
                        fill="#b9d8d8"
                        fontFamily="sans-serif"
                        fontSize="10"
                        fontWeight="700"
                        letterSpacing="1"
                    >
                        ONE CONNECTED WORKSPACE
                    </text>
                    <text
                        x="19"
                        y="72"
                        fill="#fff"
                        fontFamily="sans-serif"
                        fontSize="12"
                        fontWeight="600"
                    >
                        Map · Registry · Inspections
                    </text>
                </g>
            </svg>
            <div className="flex items-center justify-between border-t border-[#163A5F]/10 bg-white/80 px-5 py-3 text-xs text-slate-500">
                <span>Concept illustration, not a verified municipal map</span>
                <span className="flex items-center gap-1.5 font-medium text-[#16827F]">
                    <Waves className="size-3.5" />
                    Coastal monitoring
                </span>
            </div>
        </div>
    );
}

export default function Welcome() {
    const { auth } = usePage().props;
    const workspaceHref = auth.user ? dashboard() : login();

    return (
        <>
            <Head title="Fish Cage Management System" />
            <main className="min-h-screen overflow-hidden bg-[#F5F7FA] text-[#263445]">
                <header className="relative z-10 border-b border-slate-200/80 bg-white/90">
                    <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
                        <Link
                            href={auth.user ? dashboard() : '/'}
                            className="flex items-center gap-3"
                            aria-label="FishCageMap home"
                        >
                            <span className="flex size-10 items-center justify-center rounded-xl bg-[#163A5F] text-white shadow-sm">
                                <AppLogoIcon className="size-6" />
                            </span>
                            <span className="grid">
                                <span className="text-sm font-bold tracking-tight text-[#163A5F]">
                                    FishCageMap
                                </span>
                                <span className="text-[11px] text-slate-500">
                                    Municipal fisheries workspace
                                </span>
                            </span>
                        </Link>

                        <nav
                            aria-label="Main navigation"
                            className="hidden items-center gap-8 md:flex"
                        >
                            <a
                                href="#capabilities"
                                className="text-sm font-medium text-slate-600 transition hover:text-[#163A5F]"
                            >
                                Capabilities
                            </a>
                            <a
                                href="#workflow"
                                className="text-sm font-medium text-slate-600 transition hover:text-[#163A5F]"
                            >
                                How it works
                            </a>
                            <a
                                href="#about"
                                className="text-sm font-medium text-slate-600 transition hover:text-[#163A5F]"
                            >
                                About the system
                            </a>
                        </nav>

                        <div className="flex items-center gap-2 sm:gap-3">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#163A5F] px-4 text-sm font-semibold text-white transition hover:bg-[#2878A5]"
                                >
                                    Open workspace
                                    <ArrowUpRight className="size-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="hidden h-10 items-center px-3 text-sm font-semibold text-[#163A5F] transition hover:text-[#2878A5] sm:inline-flex"
                                    >
                                        Sign in
                                    </Link>
                                    <Link
                                        href={register()}
                                        className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#163A5F] px-4 text-sm font-semibold text-white transition hover:bg-[#2878A5]"
                                    >
                                        Get started
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <section className="relative">
                    <div className="pointer-events-none absolute -top-32 left-[-10rem] size-[28rem] rounded-full bg-[#20A39E]/[0.07] blur-3xl" />
                    <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14 lg:py-24">
                        <div className="relative z-[1]">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#20A39E]/20 bg-white px-3.5 py-2 text-xs font-semibold tracking-wide text-[#167f7b] shadow-sm">
                                <span className="relative flex size-2">
                                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#20A39E] opacity-40" />
                                    <span className="relative inline-flex size-2 rounded-full bg-[#20A39E]" />
                                </span>
                                GIS-BASED AQUACULTURE MONITORING
                            </div>
                            <h1 className="max-w-2xl text-[2.65rem] leading-[1.08] font-semibold tracking-[-0.045em] text-[#163A5F] sm:text-5xl lg:text-[3.65rem]">
                                A clearer view of{' '}
                                <span className="text-[#20A39E]">
                                    fish cage operations.
                                </span>
                            </h1>
                            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                                Bring cage registration, coastal mapping,
                                inspections, and operational reporting together
                                in one municipal management workspace.
                            </p>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href={workspaceHref}
                                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#163A5F] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(22,58,95,.18)] transition hover:-translate-y-0.5 hover:bg-[#2878A5]"
                                >
                                    {auth.user
                                        ? 'Open dashboard'
                                        : 'Sign in to workspace'}
                                    <ArrowRight className="size-4" />
                                </Link>
                                <a
                                    href="#capabilities"
                                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-[#163A5F] transition hover:border-[#20A39E]/50 hover:bg-[#faffff]"
                                >
                                    Explore capabilities
                                </a>
                            </div>

                            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500">
                                <span className="inline-flex items-center gap-2">
                                    <MapPinned className="size-4 text-[#2878A5]" />
                                    Location-aware records
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <ClipboardCheck className="size-4 text-[#20A39E]" />
                                    Inspection workflows
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <ShieldCheck className="size-4 text-[#163A5F]" />
                                    Role-aware operations
                                </span>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="absolute -right-5 -bottom-5 h-32 w-32 rounded-full bg-[#20A39E]/10 blur-2xl" />
                            <CoastalMapIllustration />
                        </div>
                    </div>
                </section>

                <section
                    id="capabilities"
                    className="scroll-mt-8 border-y border-slate-200/80 bg-white"
                >
                    <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
                        <div className="max-w-2xl">
                            <p className="text-xs font-bold tracking-[0.18em] text-[#16827F] uppercase">
                                A connected operations toolkit
                            </p>
                            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#163A5F] sm:text-4xl">
                                From registration to field review.
                            </h2>
                            <p className="mt-4 leading-7 text-slate-600">
                                The system brings the day-to-day parts of local
                                fish cage administration into one consistent
                                workflow.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {capabilities.map((capability) => (
                                <article
                                    key={capability.number}
                                    className="group rounded-2xl border border-slate-200/80 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[#20A39E]/40 hover:shadow-[0_14px_34px_rgba(22,58,95,.08)]"
                                >
                                    <div className="flex items-center justify-between">
                                        <span
                                            className={`flex size-11 items-center justify-center rounded-xl ${capability.color}`}
                                        >
                                            <capability.icon className="size-5" />
                                        </span>
                                        <span className="text-xs font-semibold tracking-widest text-slate-300">
                                            {capability.number}
                                        </span>
                                    </div>
                                    <h3 className="mt-5 text-base font-semibold text-[#163A5F]">
                                        {capability.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        {capability.description}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="workflow" className="scroll-mt-8">
                    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
                        <div>
                            <p className="text-xs font-bold tracking-[0.18em] text-[#16827F] uppercase">
                                A practical workflow
                            </p>
                            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#163A5F] sm:text-4xl">
                                Useful context at every step.
                            </h2>
                            <p className="mt-4 max-w-md leading-7 text-slate-600">
                                Connect administrative records with field
                                activity, so teams can move from a location
                                question to a documented follow-up.
                            </p>
                            <a
                                href="#about"
                                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#2878A5] hover:text-[#163A5F]"
                            >
                                About the prototype
                                <ArrowRight className="size-4" />
                            </a>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {workflow.map(([title, description], index) => (
                                <div
                                    key={title}
                                    className="flex gap-4 rounded-2xl border border-slate-200/80 bg-white p-5"
                                >
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#163A5F] text-xs font-bold text-white">
                                        0{index + 1}
                                    </span>
                                    <div>
                                        <h3 className="font-semibold text-[#163A5F]">
                                            {title}
                                        </h3>
                                        <p className="mt-1 text-sm leading-6 text-slate-500">
                                            {description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    id="about"
                    className="scroll-mt-8 border-y border-slate-200/80 bg-white"
                >
                    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 md:grid-cols-[1fr_auto] md:items-center">
                        <div className="flex gap-4">
                            <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-[#163A5F] text-white sm:flex">
                                <Fish className="size-6" />
                            </span>
                            <div>
                                <p className="text-xs font-bold tracking-[0.18em] text-[#16827F] uppercase">
                                    About FishCageMap
                                </p>
                                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#163A5F]">
                                    Designed for municipal aquaculture
                                    oversight.
                                </h2>
                                <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
                                    FishCageMap is a GIS-based fish cage
                                    management prototype for organizing
                                    registration, mapping, monitoring, and
                                    inspection work. Sample records and
                                    locations are illustrative; simulated
                                    detection and access decisions are not
                                    production services.
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                <ChartNoAxesCombined className="size-4 text-[#2878A5]" />
                                Operational reporting
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                <Waves className="size-4 text-[#20A39E]" />
                                Coastal aquaculture context
                            </div>
                        </div>
                    </div>
                </section>

                <section className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
                    <div className="relative overflow-hidden rounded-[1.75rem] bg-[#163A5F] px-6 py-9 text-white sm:px-10 sm:py-11">
                        <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full border border-white/10" />
                        <div className="pointer-events-none absolute -top-10 -right-2 size-48 rounded-full border border-white/10" />
                        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                            <div>
                                <p className="text-xs font-bold tracking-[0.18em] text-[#7bd0c8] uppercase">
                                    Your municipal workspace
                                </p>
                                <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                                    Bring your cage records into clearer view.
                                </h2>
                                <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100/80">
                                    Sign in to explore the FishCageMap dashboard
                                    and its management modules.
                                </p>
                            </div>
                            <Link
                                href={workspaceHref}
                                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-white px-5 text-sm font-semibold text-[#163A5F] transition hover:bg-[#e8f4f7] md:self-center"
                            >
                                {auth.user ? 'Open workspace' : 'Sign in'}
                                <ArrowUpRight className="size-4" />
                            </Link>
                        </div>
                    </div>
                </section>

                <footer className="border-t border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-slate-500 sm:px-8 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-2">
                            <AppLogoIcon className="size-5 text-[#163A5F]" />
                            <span className="font-semibold text-[#163A5F]">
                                FishCageMap
                            </span>
                            <span>· Fish Cage Management System</span>
                        </div>
                        <span>
                            Prototype interface · Sample data is not verified
                            municipal information
                        </span>
                    </div>
                </footer>
            </main>
        </>
    );
}
