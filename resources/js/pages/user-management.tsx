import { Head } from '@inertiajs/react';
import { ShieldCheck, UserRound } from 'lucide-react';

const users = [
    { name: 'Admin User', role: 'Administrator', department: 'Municipal IT', position: 'System Administrator', area: 'All Areas', status: 'Active' },
    { name: 'Aira Santos', role: 'Municipal Fisheries Officer', department: 'Fisheries', position: 'Officer', area: 'Municipal-wide', status: 'Active' },
    { name: 'Marco Reyes', role: 'Fisheries Inspector', department: 'Fisheries', position: 'Inspector', area: 'Malalag Proper / Bucana', status: 'Active' },
    { name: 'Juan Dela Cruz', role: 'Fish Cage Owner', department: 'External', position: 'Owner', area: 'Malalag Proper', status: 'Active' },
];

export default function UserManagement() {
    return (
        <>
            <Head title="User Attribute Management" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F5F7FA] p-4 md:p-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2878A5]">ABAC subject attributes</p>
                    <h1 className="mt-1 text-2xl font-semibold text-[#263445]">User Attribute Management</h1>
                    <p className="mt-1 text-sm text-slate-500">Prototype subject records used for demonstration policy evaluation</p>
                </div>
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead><tr className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slate-500">
                            <th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Department</th><th className="px-4 py-3">Position</th><th className="px-4 py-3">Assigned Area</th><th className="px-4 py-3">Status</th>
                        </tr></thead>
                        <tbody className="divide-y divide-slate-100">
                            {users.map((user) => (
                                <tr key={user.name} className="text-slate-700">
                                    <td className="px-4 py-3"><div className="flex items-center gap-2 font-semibold text-[#263445]"><span className="flex size-8 items-center justify-center rounded-full bg-slate-100"><UserRound className="size-4" /></span>{user.name}</div></td>
                                    <td className="px-4 py-3">{user.role}</td><td className="px-4 py-3">{user.department}</td><td className="px-4 py-3">{user.position}</td><td className="px-4 py-3">{user.area}</td><td className="px-4 py-3"><span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"><ShieldCheck className="size-3" />{user.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-400">Prototype attributes only. Production authorization must be enforced on the backend.</p>
            </div>
        </>
    );
}
