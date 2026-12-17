import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type FishSpecies = {
    id: number;
    name: string;
    is_active: boolean;
};

function SpeciesEditor({ species }: { species: FishSpecies }) {
    const form = useForm({
        name: species.name,
        is_active: species.is_active,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(`/fish-species/${species.id}`, { preserveScroll: true });
    };

    return (
        <form
            onSubmit={submit}
            className="grid gap-3 rounded-xl border border-[#E9EEF3] bg-white p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end"
        >
            <label className="grid gap-1 text-xs font-medium text-[#718096]">
                Species name
                <input
                    required
                    maxLength={100}
                    value={form.data.name}
                    onChange={(event) =>
                        form.setData('name', event.target.value)
                    }
                    className="h-10 rounded-lg border border-[#E9EEF3] bg-white px-3 text-sm text-[#344256] outline-none focus:border-[#3979B7]"
                />
                {form.errors.name && (
                    <span className="text-rose-600">{form.errors.name}</span>
                )}
            </label>
            <label className="flex h-10 items-center gap-2 text-sm text-[#344256]">
                <input
                    type="checkbox"
                    checked={form.data.is_active}
                    onChange={(event) =>
                        form.setData('is_active', event.target.checked)
                    }
                    className="size-4 accent-[#193B5A]"
                />
                Active
            </label>
            <button
                type="submit"
                disabled={form.processing}
                className="h-10 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white disabled:opacity-60"
            >
                {form.processing ? 'Saving…' : 'Save changes'}
            </button>
        </form>
    );
}

export default function FishSpeciesPage({
    species,
}: {
    species: FishSpecies[];
}) {
    const form = useForm({ name: '' });

    const addSpecies = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/fish-species', {
            preserveScroll: true,
            onSuccess: () => form.reset('name'),
        });
    };

    return (
        <>
            <Head title="Fish Species" />
            <main className="min-h-full bg-[#F3F6FA] p-4 md:p-6">
                <div className="mx-auto flex max-w-5xl flex-col gap-5">
                    <header>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#316D9E] uppercase">
                            System configuration
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold text-[#344256]">
                            Fish Species
                        </h1>
                        <p className="mt-1 text-sm text-[#718096]">
                            Manage the species options shown in fish cage
                            registration forms. Deactivated species remain on
                            existing records.
                        </p>
                    </header>

                    <form
                        onSubmit={addSpecies}
                        className="grid gap-3 rounded-xl border border-[#E9EEF3] bg-white p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
                    >
                        <label className="grid gap-1 text-xs font-medium text-[#718096]">
                            Add a species
                            <input
                                required
                                maxLength={100}
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                placeholder="For example, Snapper"
                                className="h-10 rounded-lg border border-[#E9EEF3] bg-white px-3 text-sm text-[#344256] outline-none focus:border-[#3979B7]"
                            />
                            {form.errors.name && (
                                <span className="text-rose-600">
                                    {form.errors.name}
                                </span>
                            )}
                        </label>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="h-10 rounded-lg bg-[#193B5A] px-4 text-sm font-semibold text-white disabled:opacity-60"
                        >
                            {form.processing ? 'Adding…' : 'Add species'}
                        </button>
                    </form>

                    <section className="space-y-3" aria-label="Species list">
                        <h2 className="text-sm font-semibold text-[#344256]">
                            Available species ({species.length})
                        </h2>
                        {species.length === 0 ? (
                            <p className="rounded-xl border border-[#E9EEF3] bg-white p-5 text-sm text-[#718096]">
                                No species have been configured.
                            </p>
                        ) : (
                            species.map((item) => (
                                <SpeciesEditor key={item.id} species={item} />
                            ))
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}
