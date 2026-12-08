import { Head } from '@inertiajs/react';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';

type Decision = 'PERMIT' | 'DENY';

export default function ABACPolicies() {
    const [role, setRole] = useState('Fish Cage Owner');
    const [action, setAction] = useState('Update');
    const [ownership, setOwnership] = useState('Owns Record');
    const [status, setStatus] = useState('Active');
    const [areaMatch, setAreaMatch] = useState(true);

    const decision = useMemo<Decision>(() => {
        if (status !== 'Active') return 'DENY';
        if (role === 'Administrator') return 'PERMIT';
        if (role === 'Municipal Fisheries Officer') return action === 'Delete' ? 'DENY' : 'PERMIT';
        if (role === 'Fisheries Inspector') return action === 'View' || action === 'Update' ? (areaMatch ? 'PERMIT' : 'DENY') : 'DENY';
        if (role === 'Fish Cage Owner') return action === 'View' ? 'PERMIT' : (action === 'Update' && ownership === 'Owns Record' ? 'PERMIT' : 'DENY');
        return 'DENY';
    }, [action, areaMatch, ownership, role, status]);

    return (
        <>
            <Head title="ABAC Policy Management" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F5F7FA] p-4 md:p-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2878A5]">Attribute-based access control</p>
                    <h1 className="mt-1 text-2xl font-semibold text-[#263445]">ABAC Policies and Evaluation</h1>
                    <p className="mt-1 text-sm text-slate-500">Simulation only — actual authorization must be enforced on the backend</p>
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <div className="flex items-center gap-2"><ShieldCheck className="size-5 text-[#2878A5]" /><h2 className="font-semibold text-[#263445]">Permission Evaluation</h2></div>
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            {[
                                ['Subject role', role, setRole, ['Administrator', 'Municipal Fisheries Officer', 'Fisheries Inspector', 'Fish Cage Owner']],
                                ['Action', action, setAction, ['View', 'Create', 'Update', 'Delete', 'Approve', 'Verify']],
                                ['Resource ownership', ownership, setOwnership, ['Owns Record', 'Other Owner']],
                                ['Account status', status, setStatus, ['Active', 'Disabled']],
                            ].map(([label, value, setter, options]) => (
                                <label key={String(label)} className="text-xs font-medium text-slate-600">{String(label)}
                                    <select value={String(value)} onChange={(event) => (setter as (value: string) => void)(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-[#263445]">
                                        {(options as string[]).map((option) => <option key={option}>{option}</option>)}
                                    </select>
                                </label>
                            ))}
                            <label className="flex items-center gap-2 text-sm text-slate-600 sm:col-span-2">
                                <input type="checkbox" checked={areaMatch} onChange={(event) => setAreaMatch(event.target.checked)} className="size-4 accent-[#163A5F]" />
                                Assigned inspection area matches the fish cage area
                            </label>
                        </div>
                    </section>

                    <aside className="rounded-xl border border-slate-200 bg-white p-5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Prototype decision</p>
                        <div className={`mt-4 flex items-center gap-3 rounded-xl p-4 ${decision === 'PERMIT' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                            {decision === 'PERMIT' ? <CheckCircle2 className="size-8" /> : <XCircle className="size-8" />}
                            <div><p className="text-2xl font-bold">{decision}</p><p className="text-xs opacity-80">Simulated policy evaluation</p></div>
                        </div>
                        <div className="mt-5 space-y-2 text-xs text-slate-500">
                            <p><strong className="text-slate-700">Subject:</strong> {role}</p>
                            <p><strong className="text-slate-700">Resource:</strong> Fish Cage FC-2026-0248</p>
                            <p><strong className="text-slate-700">Action:</strong> {action}</p>
                            <p><strong className="text-slate-700">Environment:</strong> Active session</p>
                        </div>
                    </aside>
                </div>

                <section className="rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="font-semibold text-[#263445]">Demonstration Policies</h2>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                        <div className="rounded-lg border border-slate-100 bg-slate-50 p-4"><p className="text-sm font-semibold text-[#263445]">Owner Own-Record Policy</p><p className="mt-1 text-xs text-slate-500">Permit owners to view their own records; permit updates only when ownership matches.</p></div>
                        <div className="rounded-lg border border-slate-100 bg-slate-50 p-4"><p className="text-sm font-semibold text-[#263445]">Inspector Area Policy</p><p className="mt-1 text-xs text-slate-500">Permit view/update when the inspector area matches the record area.</p></div>
                        <div className="rounded-lg border border-slate-100 bg-slate-50 p-4"><p className="text-sm font-semibold text-[#263445]">Officer Administrative Policy</p><p className="mt-1 text-xs text-slate-500">Permit fisheries officers to view, create, update, approve, and verify records.</p></div>
                        <div className="rounded-lg border border-slate-100 bg-slate-50 p-4"><p className="text-sm font-semibold text-[#263445]">Account Status Policy</p><p className="mt-1 text-xs text-slate-500">Deny access when the subject account is disabled.</p></div>
                    </div>
                </section>
            </div>
        </>
    );
}
