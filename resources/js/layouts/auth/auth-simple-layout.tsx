import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="auth-theme min-h-svh bg-[#F3F6FA] text-[#344256] lg:grid lg:grid-cols-[1.05fr_0.95fr]">
            <section className="relative flex min-h-[330px] flex-col overflow-hidden bg-[#193B5A] px-6 py-7 text-white sm:px-10 lg:min-h-svh lg:px-12 lg:py-10">
                <header className="relative z-10">
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-3"
                        aria-label="FishCageMap home"
                    >
                        <span className="flex size-10 items-center justify-center rounded-xl bg-[#3979B7] text-white shadow-sm">
                            <AppLogoIcon className="size-6" />
                        </span>
                        <span className="grid">
                            <span className="text-sm font-bold tracking-tight text-white">
                                FishCageMap
                            </span>
                            <span className="text-[11px] text-[#E5EDF5]/80">
                                Municipal fisheries workspace
                            </span>
                        </span>
                    </Link>
                </header>

                <div className="relative z-10 my-auto max-w-xl py-10 lg:py-16">
                    <p className="mb-4 text-xs font-semibold tracking-[0.2em] text-[#E5EDF5] uppercase">
                        Malalag municipal fisheries
                    </p>
                    <h1 className="max-w-lg text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-[2.75rem]">
                        Fish cage oversight, in one place.
                    </h1>
                    <p className="mt-4 max-w-lg text-sm leading-6 text-[#F3F6FA] sm:text-base">
                        Register cages, track inspections, and keep authorized
                        records current for planning and monitoring across the
                        municipality.
                    </p>

                    <div className="mt-8 grid max-w-lg grid-cols-3 gap-2 sm:gap-3">
                        {[
                            'Cage registry',
                            'Inspection updates',
                            'Municipal waters map',
                        ].map((item) => (
                            <div
                                key={item}
                                className="flex min-h-16 items-center rounded-lg border border-white/10 bg-white/[0.08] px-3 py-3 text-xs leading-5 text-[#F3F6FA] sm:text-sm"
                            >
                                {item}
                            </div>
                        ))}
                    </div>
                </div>

                <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 bottom-0 left-0 h-32 w-full opacity-25"
                    viewBox="0 0 1200 160"
                    preserveAspectRatio="none"
                >
                    <path
                        d="M0 56C170 2 275 116 455 72s260-88 425-26 220 54 320 8"
                        fill="none"
                        stroke="currentColor"
                    />
                    <path
                        d="M0 105c160-52 280 55 455 18s272-70 425-12 220 45 320 1"
                        fill="none"
                        stroke="currentColor"
                    />
                </svg>
            </section>

            <main className="flex min-h-[520px] items-center justify-center bg-[#F3F6FA] px-5 py-12 sm:px-8 lg:min-h-svh">
                <section className="w-full max-w-md rounded-2xl border border-[#E9EEF3] bg-white p-6 shadow-[0_18px_50px_rgba(25,59,90,.08)] sm:p-9">
                    <div className="mb-7 space-y-2">
                        <h2 className="text-2xl font-semibold tracking-tight text-[#193B5A]">
                            {title}
                        </h2>
                        <p className="text-sm leading-5 text-slate-600">
                            {description}
                        </p>
                    </div>
                    {children}
                </section>
            </main>
        </div>
    );
}
