import { Head, router } from '@inertiajs/react';
import { Plus, Users } from 'lucide-react';
import { useState } from 'react';

type OwnerAccount = {
    id: number;
    name: string;
    email: string;
    account_status: 'Active' | 'Disabled';
    created_at: string;
};

const emptyForm = {
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
};

export default function OwnerAccounts({
    accounts,
}: {
    accounts: OwnerAccount[];
}) {
    const [createOpen, setCreateOpen] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState('');
    const [processing, setProcessing] = useState(false);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        setFormError('');

        router.post('/owner-accounts', form, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onSuccess: () => {
                setCreateOpen(false);
                setForm(emptyForm);
            },
            onError: (errors) => {
                setFormError(
                    Object.values(errors)[0] ??
                        'The owner account could not be created.',
                );
            },
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <>
            <Head title="Owner Accounts" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                            Account provisioning
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                            Fish Cage Owner Accounts
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Create sign-in accounts for fish cage owners. No
                            verification email is required.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setForm(emptyForm);
                            setFormError('');
                            setCreateOpen(true);
                        }}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white"
                    >
                        <Plus className="size-4" />
                        Create owner account
                    </button>
                </header>

                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center gap-3 border-b border-slate-100 p-4">
                        <Users className="size-5 text-[#316D9E]" />
                        <div>
                            <h2 className="text-sm font-semibold text-[#344256]">
                                Owner accounts
                            </h2>
                            <p className="text-xs text-slate-500">
                                {accounts.length} account(s)
                            </p>
                        </div>
                    </div>
                    {accounts.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[600px] text-left text-sm">
                                <thead>
                                    <tr className="bg-slate-50 text-xs text-slate-500 uppercase">
                                        <th className="px-4 py-3">Owner</th>
                                        <th className="px-4 py-3">Email</th>
                                        <th className="px-4 py-3">
                                            Account status
                                        </th>
                                        <th className="px-4 py-3">Created</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {accounts.map((account) => (
                                        <tr
                                            key={account.id}
                                            className="text-slate-700"
                                        >
                                            <td className="px-4 py-3 font-medium text-[#344256]">
                                                {account.name}
                                            </td>
                                            <td className="px-4 py-3">
                                                {account.email}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${account.account_status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
                                                >
                                                    {account.account_status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-slate-500">
                                                {account.created_at.slice(
                                                    0,
                                                    10,
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="p-6 text-center text-sm text-slate-500">
                            No fish cage owner accounts have been created yet.
                        </p>
                    )}
                </section>
            </div>

            {createOpen && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/40 p-4">
                    <form
                        onSubmit={submit}
                        className="w-full max-w-xl rounded-xl bg-white shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <div>
                                <h2 className="font-semibold text-[#344256]">
                                    Create owner account
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    The account will be active and ready to use.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCreateOpen(false)}
                                className="text-sm text-slate-500"
                            >
                                Close
                            </button>
                        </div>
                        <div className="grid gap-4 p-5 sm:grid-cols-2">
                            {formError && (
                                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2">
                                    {formError}
                                </div>
                            )}
                            {(
                                [
                                    ['name', 'Full name'],
                                    ['email', 'Email address'],
                                    ['password', 'Initial password'],
                                    [
                                        'password_confirmation',
                                        'Confirm password',
                                    ],
                                ] as const
                            ).map(([field, label]) => (
                                <label
                                    key={field}
                                    className="text-xs font-medium text-slate-600"
                                >
                                    {label}
                                    <input
                                        type={
                                            field === 'email'
                                                ? 'email'
                                                : field.includes('password')
                                                  ? 'password'
                                                  : 'text'
                                        }
                                        required
                                        minLength={
                                            field.includes('password')
                                                ? 8
                                                : undefined
                                        }
                                        autoComplete={
                                            field.includes('password')
                                                ? 'new-password'
                                                : undefined
                                        }
                                        value={form[field]}
                                        onChange={(event) =>
                                            setForm((current) => ({
                                                ...current,
                                                [field]: event.target.value,
                                            }))
                                        }
                                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-[#344256]"
                                    />
                                </label>
                            ))}
                            <p className="text-xs leading-relaxed text-slate-500 sm:col-span-2">
                                No verification email will be sent. Share the
                                initial password with the owner through an
                                approved private channel.
                            </p>
                        </div>
                        <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
                            <button
                                type="button"
                                onClick={() => setCreateOpen(false)}
                                className="h-10 rounded-lg border border-slate-200 px-4 text-sm text-slate-600"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="h-10 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                {processing ? 'Creating…' : 'Create account'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}
