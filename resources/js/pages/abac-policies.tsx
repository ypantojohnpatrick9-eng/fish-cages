import { Head, router, usePage } from '@inertiajs/react';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';

type Decision = 'PERMIT' | 'DENY';
type PolicyRow = {
    id: number;
    name: string;
    description: string | null;
    effect: 'Permit' | 'Deny';
    enabled: boolean;
    conditions: Record<string, unknown> | null;
};
type SubjectRow = {
    id: number;
    name: string;
    role: string;
    account_status: string;
    assigned_area: string | null;
};

export default function ABACPolicies({
    policies,
    users,
}: {
    policies: PolicyRow[];
    users: SubjectRow[];
}) {
    const [role, setRole] = useState('Fish Cage Owner');
    const [action, setAction] = useState('Update');
    const [ownership, setOwnership] = useState('Owns Record');
    const [status, setStatus] = useState('Active');
    const [areaMatch, setAreaMatch] = useState(true);
    const [subjectId, setSubjectId] = useState(users[0]?.id.toString() ?? '');
    const [testAction, setTestAction] = useState('view');
    const flash = (
        usePage().props as {
            policy_test?: { decision: Decision; reason: string };
        }
    ).policy_test;
    const [policyName, setPolicyName] = useState('');
    const [policyDescription, setPolicyDescription] = useState('');

    const decision = useMemo<Decision>(() => {
        if (status !== 'Active') return 'DENY';
        if (role === 'Administrator') return 'PERMIT';
        if (role === 'Municipal Fisheries Officer')
            return action === 'Delete' ? 'DENY' : 'PERMIT';
        if (role === 'Fisheries Inspector')
            return action === 'View' || action === 'Update'
                ? areaMatch
                    ? 'PERMIT'
                    : 'DENY'
                : 'DENY';
        if (role === 'Fish Cage Owner')
            return action === 'View'
                ? 'PERMIT'
                : action === 'Update' && ownership === 'Owns Record'
                  ? 'PERMIT'
                  : 'DENY';
        return 'DENY';
    }, [action, areaMatch, ownership, role, status]);

    return (
        <>
            <Head title="ABAC Policy Management" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                        Attribute-based access control
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                        ABAC Policies and Evaluation
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Simulation only — actual authorization must be enforced
                        on the backend
                    </p>
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                    <section className="rounded-xl border border-slate-200 bg-white p-5">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="size-5 text-[#316D9E]" />
                            <h2 className="font-semibold text-[#344256]">
                                Permission Evaluation
                            </h2>
                        </div>
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            {[
                                [
                                    'Subject role',
                                    role,
                                    setRole,
                                    [
                                        'Administrator',
                                        'Municipal Fisheries Officer',
                                        'Fisheries Inspector',
                                        'Fish Cage Owner',
                                    ],
                                ],
                                [
                                    'Action',
                                    action,
                                    setAction,
                                    [
                                        'View',
                                        'Create',
                                        'Update',
                                        'Delete',
                                        'Approve',
                                        'Verify',
                                    ],
                                ],
                                [
                                    'Resource ownership',
                                    ownership,
                                    setOwnership,
                                    ['Owns Record', 'Other Owner'],
                                ],
                                [
                                    'Account status',
                                    status,
                                    setStatus,
                                    ['Active', 'Disabled'],
                                ],
                            ].map(([label, value, setter, options]) => (
                                <label
                                    key={String(label)}
                                    className="text-xs font-medium text-slate-600"
                                >
                                    {String(label)}
                                    <select
                                        value={String(value)}
                                        onChange={(event) =>
                                            (setter as (value: string) => void)(
                                                event.target.value,
                                            )
                                        }
                                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-[#344256]"
                                    >
                                        {(options as string[]).map((option) => (
                                            <option key={option}>
                                                {option}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            ))}
                            <label className="flex items-center gap-2 text-sm text-slate-600 sm:col-span-2">
                                <input
                                    type="checkbox"
                                    checked={areaMatch}
                                    onChange={(event) =>
                                        setAreaMatch(event.target.checked)
                                    }
                                    className="size-4 accent-[#193B5A]"
                                />
                                Assigned inspection area matches the fish cage
                                area
                            </label>
                        </div>
                    </section>

                    <aside className="rounded-xl border border-slate-200 bg-white p-5">
                        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                            Prototype decision
                        </p>
                        <div
                            className={`mt-4 flex items-center gap-3 rounded-xl p-4 ${decision === 'PERMIT' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
                        >
                            {decision === 'PERMIT' ? (
                                <CheckCircle2 className="size-8" />
                            ) : (
                                <XCircle className="size-8" />
                            )}
                            <div>
                                <p className="text-2xl font-bold">{decision}</p>
                                <p className="text-xs opacity-80">
                                    Simulated policy evaluation
                                </p>
                            </div>
                        </div>
                        <div className="mt-5 space-y-2 text-xs text-slate-500">
                            <p>
                                <strong className="text-slate-700">
                                    Subject:
                                </strong>{' '}
                                {role}
                            </p>
                            <p>
                                <strong className="text-slate-700">
                                    Resource:
                                </strong>{' '}
                                Fish Cage FC-2026-0248
                            </p>
                            <p>
                                <strong className="text-slate-700">
                                    Action:
                                </strong>{' '}
                                {action}
                            </p>
                            <p>
                                <strong className="text-slate-700">
                                    Environment:
                                </strong>{' '}
                                Active session
                            </p>
                        </div>
                    </aside>
                </div>

                <section className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex flex-wrap items-end gap-3">
                        <h2 className="mr-auto font-semibold text-[#344256]">
                            Policies
                        </h2>
                        <input
                            value={policyName}
                            onChange={(event) =>
                                setPolicyName(event.target.value)
                            }
                            placeholder="Policy name"
                            className="h-9 rounded border px-3 text-sm"
                        />
                        <input
                            value={policyDescription}
                            onChange={(event) =>
                                setPolicyDescription(event.target.value)
                            }
                            placeholder="Description"
                            className="h-9 rounded border px-3 text-sm"
                        />
                        <button
                            type="button"
                            onClick={() =>
                                router.post('/abac-policies', {
                                    name: policyName,
                                    description: policyDescription,
                                    effect: 'Permit',
                                    enabled: true,
                                    conditions: {},
                                })
                            }
                            className="h-9 rounded bg-[#193B5A] px-3 text-sm font-semibold text-white"
                        >
                            Create
                        </button>
                    </div>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                        {policies.map((policy) => (
                            <div
                                key={policy.id}
                                className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-semibold text-[#344256]">
                                            {policy.name}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {policy.description}
                                        </p>
                                        <p className="mt-2 text-xs text-slate-500">
                                            {policy.effect} ·{' '}
                                            {JSON.stringify(
                                                policy.conditions ?? {},
                                            )}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.patch(
                                                `/abac-policies/${policy.id}`,
                                                { enabled: !policy.enabled },
                                            )
                                        }
                                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${policy.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}
                                    >
                                        {policy.enabled
                                            ? 'Enabled'
                                            : 'Disabled'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="font-semibold text-[#344256]">
                        Backend Policy Test
                    </h2>
                    <div className="mt-3 flex flex-wrap items-end gap-3">
                        <label className="text-xs font-medium text-slate-600">
                            Sample user
                            <select
                                value={subjectId}
                                onChange={(event) =>
                                    setSubjectId(event.target.value)
                                }
                                className="mt-1 block h-10 min-w-48 rounded border px-3 text-sm"
                            >
                                {users.map((user) => (
                                    <option key={user.id} value={user.id}>
                                        {user.name} — {user.role}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="text-xs font-medium text-slate-600">
                            Action
                            <select
                                value={testAction}
                                onChange={(event) =>
                                    setTestAction(event.target.value)
                                }
                                className="mt-1 block h-10 rounded border px-3 text-sm"
                            >
                                <option value="view">View</option>
                                <option value="create">Create</option>
                                <option value="update">Update</option>
                                <option value="delete">Delete</option>
                                <option value="approve">Approve</option>
                                <option value="verify">Verify</option>
                            </select>
                        </label>
                        <button
                            type="button"
                            onClick={() =>
                                router.post('/abac-policies/test', {
                                    user_id: Number(subjectId),
                                    action: testAction,
                                })
                            }
                            className="h-10 rounded bg-[#3979B7] px-4 text-sm font-semibold text-white"
                        >
                            Evaluate on Backend
                        </button>
                        {flash && (
                            <div
                                className={`rounded px-4 py-2 text-sm font-bold ${flash.decision === 'PERMIT' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
                            >
                                {flash.decision} — {flash.reason}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </>
    );
}
