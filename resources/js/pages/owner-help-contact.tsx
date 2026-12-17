import { Head, Link } from '@inertiajs/react';
import { Mail, UserRound } from 'lucide-react';

export default function OwnerHelpContact() {
    return (
        <>
            <Head title="Help / Contact" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <header>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                        Account
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                        Help / Contact
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Find help with your owner account and cage applications.
                    </p>
                </header>

                <section className="grid gap-4 md:grid-cols-2">
                    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <Mail className="size-6 text-[#316D9E]" />
                        <h2 className="mt-3 font-semibold text-[#344256]">
                            Municipal fisheries assistance
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            Contact the Municipal Fisheries Office using its
                            published channels for application or inspection
                            questions. Official phone and email details have not
                            been configured in this portal.
                        </p>
                    </article>

                    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <UserRound className="size-6 text-[#316D9E]" />
                        <h2 className="mt-3 font-semibold text-[#344256]">
                            Account details
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            Check the name and email address associated with
                            your owner account.
                        </p>
                        <Link
                            href="/settings/profile"
                            className="mt-4 inline-flex text-sm font-semibold text-[#316D9E] hover:underline"
                        >
                            Open My Profile
                        </Link>
                    </article>
                </section>
            </div>
        </>
    );
}
