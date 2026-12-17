import { Head, router } from '@inertiajs/react';
import { Plus, Search, UserRound } from 'lucide-react';
import { useMemo, useState } from 'react';

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: string;
    department: string | null;
    position: string | null;
    assigned_area: string | null;
    account_status: 'Active' | 'Disabled';
};

type ActivityLog = {
    id: number;
    action: string;
    details: string | null;
    created_at: string;
    actor?: { name: string } | null;
    subject?: { name: string } | null;
};

const USER_TYPES = [
    'Administrator',
    'Municipal Fisheries Officer',
    'Fisheries Inspector',
    'Fish Cage Owner',
];

export default function UserManagement({
    users,
    activityLogs,
}: {
    users: UserRow[];
    activityLogs: ActivityLog[];
}) {
    const [createOpen, setCreateOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [userType, setUserType] = useState('All user types');
    const [formError, setFormError] = useState('');
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Fish Cage Owner',
        department: '',
        position: '',
        assigned_area: '',
        account_status: 'Active',
    });

    const submitCreate = (event: React.FormEvent) => {
        event.preventDefault();
        router.post('/users', form, {
            preserveScroll: true,
            onSuccess: () => {
                setCreateOpen(false);
                setForm({
                    name: '',
                    email: '',
                    password: '',
                    role: 'Fish Cage Owner',
                    department: '',
                    position: '',
                    assigned_area: '',
                    account_status: 'Active',
                });
            },
            onError: (errors) =>
                setFormError(
                    Object.values(errors)[0] ??
                        'The user could not be created.',
                ),
        });
    };
    const updateUser = (
        user: UserRow,
        field:
            | 'role'
            | 'account_status'
            | 'department'
            | 'position'
            | 'assigned_area',
        value: string,
    ) => {
        router.patch(
            `/users/${user.id}/attributes`,
            {
                role: user.role,
                department: user.department,
                position: user.position,
                assigned_area: user.assigned_area,
                account_status: user.account_status,
                [field]: value,
            },
            { preserveScroll: true },
        );
    };

    const filteredUsers = useMemo(() => {
        const query = searchTerm.trim().toLocaleLowerCase();

        return users.filter((user) => {
            const matchesType =
                userType === 'All user types' || user.role === userType;
            const matchesSearch =
                query === '' ||
                [
                    user.name,
                    user.email,
                    user.role,
                    user.department,
                    user.position,
                    user.assigned_area,
                    user.account_status,
                ].some((value) => value?.toLocaleLowerCase().includes(query));

            return matchesType && matchesSearch;
        });
    }, [searchTerm, userType, users]);

    return (
        <>
            <Head title="User Attribute Management" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F3F6FA] p-4 md:p-6">
                <div>
                    <div className="flex items-end justify-between gap-3">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                                ABAC subject attributes
                            </p>
                            <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                                User Management
                            </h1>
                            <p className="mt-1 text-sm text-slate-500">
                                Manage roles, assigned areas, and account status
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setCreateOpen(true)}
                            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white"
                        >
                            <Plus className="size-4" /> Create User
                        </button>
                    </div>
                </div>
                <section className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_16rem]">
                        <label className="grid gap-1 text-xs font-medium text-slate-600">
                            Search users
                            <span className="relative">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    value={searchTerm}
                                    onChange={(event) =>
                                        setSearchTerm(event.target.value)
                                    }
                                    placeholder="Name, email, role, or department"
                                    className="h-10 w-full rounded-lg border border-[#E9EEF3] bg-white pr-3 pl-9 text-sm text-[#344256] outline-none focus:border-[#3979B7]"
                                />
                            </span>
                        </label>
                        <label className="grid gap-1 text-xs font-medium text-slate-600">
                            User type
                            <select
                                value={userType}
                                onChange={(event) =>
                                    setUserType(event.target.value)
                                }
                                className="h-10 rounded-lg border border-[#E9EEF3] bg-white px-3 text-sm text-[#344256] outline-none focus:border-[#3979B7]"
                            >
                                <option>All user types</option>
                                {USER_TYPES.map((type) => (
                                    <option key={type}>{type}</option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>
                            Showing {filteredUsers.length} of {users.length}{' '}
                            users
                        </span>
                        {(searchTerm || userType !== 'All user types') && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchTerm('');
                                    setUserType('All user types');
                                }}
                                className="font-semibold text-[#316D9E] hover:underline"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                </section>
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-500 uppercase">
                                <th className="px-4 py-3">User</th>
                                <th className="px-4 py-3">Role</th>
                                <th className="px-4 py-3">Department</th>
                                <th className="px-4 py-3">Position</th>
                                <th className="px-4 py-3">Assigned Area</th>
                                <th className="px-4 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-10 text-center text-sm text-slate-500"
                                    >
                                        No users match the selected search and
                                        user type.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="text-slate-700"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[#344256]">
                                                    <UserRound className="size-4" />
                                                </span>
                                                <span>
                                                    <span className="block font-semibold text-[#344256]">
                                                        {user.name}
                                                    </span>
                                                    <span className="block text-xs text-slate-500">
                                                        {user.email}
                                                    </span>
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <select
                                                value={user.role}
                                                onChange={(event) =>
                                                    updateUser(
                                                        user,
                                                        'role',
                                                        event.target.value,
                                                    )
                                                }
                                                className="rounded border px-2 py-1"
                                            >
                                                <option>Administrator</option>
                                                <option>
                                                    Municipal Fisheries Officer
                                                </option>
                                                <option>
                                                    Fisheries Inspector
                                                </option>
                                                <option>Fish Cage Owner</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                value={user.department ?? ''}
                                                onChange={(event) =>
                                                    updateUser(
                                                        user,
                                                        'department',
                                                        event.target.value,
                                                    )
                                                }
                                                className="w-28 rounded border px-2 py-1"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                value={user.position ?? ''}
                                                onChange={(event) =>
                                                    updateUser(
                                                        user,
                                                        'position',
                                                        event.target.value,
                                                    )
                                                }
                                                className="w-28 rounded border px-2 py-1"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                value={user.assigned_area ?? ''}
                                                onChange={(event) =>
                                                    updateUser(
                                                        user,
                                                        'assigned_area',
                                                        event.target.value,
                                                    )
                                                }
                                                className="w-36 rounded border px-2 py-1"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <select
                                                value={user.account_status}
                                                onChange={(event) =>
                                                    updateUser(
                                                        user,
                                                        'account_status',
                                                        event.target.value,
                                                    )
                                                }
                                                className="rounded border px-2 py-1"
                                            >
                                                <option>Active</option>
                                                <option>Disabled</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <h2 className="font-semibold text-[#344256]">
                        Recent Administrative Activity
                    </h2>
                    {activityLogs.length === 0 ? (
                        <p className="mt-3 text-xs text-slate-500">
                            No administrative activity recorded.
                        </p>
                    ) : (
                        <div className="mt-3 divide-y divide-slate-100">
                            {activityLogs.map((log) => (
                                <div key={log.id} className="py-3 text-xs">
                                    <div className="flex justify-between gap-3">
                                        <p className="font-semibold text-[#344256]">
                                            {log.action}
                                        </p>
                                        <span className="text-slate-500">
                                            {log.created_at.slice(0, 10)}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-slate-500">
                                        {log.actor?.name ?? 'System'} →{' '}
                                        {log.subject?.name ?? 'Subject'}
                                        {log.details ? ` • ${log.details}` : ''}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {createOpen && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/40 p-4">
                    <form
                        onSubmit={submitCreate}
                        className="w-full max-w-2xl rounded-xl bg-white shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <h2 className="font-semibold text-[#344256]">
                                Create User
                            </h2>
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
                                    ['name', 'Full Name'],
                                    ['email', 'Email'],
                                    ['password', 'Temporary Password'],
                                    ['department', 'Department'],
                                    ['position', 'Position'],
                                    ['assigned_area', 'Assigned Area'],
                                ] as const
                            ).map(([field, label]) => (
                                <label
                                    key={field}
                                    className="text-xs font-medium text-slate-600"
                                >
                                    {label}
                                    <input
                                        type={
                                            field === 'password'
                                                ? 'password'
                                                : field === 'email'
                                                  ? 'email'
                                                  : 'text'
                                        }
                                        value={form[field]}
                                        onChange={(event) =>
                                            setForm((current) => ({
                                                ...current,
                                                [field]: event.target.value,
                                            }))
                                        }
                                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                    />
                                </label>
                            ))}
                            <label className="text-xs font-medium text-slate-600">
                                Role
                                <select
                                    value={form.role}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            role: event.target.value,
                                        }))
                                    }
                                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                >
                                    <option>Administrator</option>
                                    <option>Municipal Fisheries Officer</option>
                                    <option>Fisheries Inspector</option>
                                    <option>Fish Cage Owner</option>
                                </select>
                            </label>
                            <label className="text-xs font-medium text-slate-600">
                                Status
                                <select
                                    value={form.account_status}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            account_status: event.target.value,
                                        }))
                                    }
                                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                >
                                    <option>Active</option>
                                    <option>Disabled</option>
                                </select>
                            </label>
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
                                className="h-10 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white"
                            >
                                Create User
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}
