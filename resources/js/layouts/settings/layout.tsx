import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profile',
        href: edit(),
        icon: null,
    },
    {
        title: 'Security',
        href: editSecurity(),
        icon: null,
    },
    {
        title: 'Appearance',
        href: editAppearance(),
        icon: null,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <div className="min-h-full bg-[#F3F6FA] p-4 md:p-6">
            <div className="mx-auto max-w-6xl">
                <div className="mb-5">
                    <Heading
                        title="Settings"
                        description="Manage your profile and account settings"
                    />
                </div>

                <div className="flex flex-col gap-6 rounded-xl border border-[#E9EEF3] bg-white p-4 shadow-sm md:p-6 lg:flex-row lg:gap-8">
                    <aside className="w-full lg:w-48 lg:shrink-0">
                        <nav
                            className="flex flex-row gap-1 overflow-x-auto lg:flex-col"
                            aria-label="Settings"
                        >
                            {sidebarNavItems.map((item, index) => {
                                const isActive = isCurrentOrParentUrl(
                                    item.href,
                                );

                                return (
                                    <Button
                                        key={`${toUrl(item.href)}-${index}`}
                                        size="sm"
                                        variant="ghost"
                                        asChild
                                        className={cn(
                                            'justify-start whitespace-nowrap text-slate-600 hover:bg-[#EAF0F6] hover:text-[#193B5A]',
                                            isActive &&
                                                'bg-[#E5EDF5] font-semibold text-[#193B5A] hover:bg-[#E5EDF5]',
                                        )}
                                    >
                                        <Link
                                            href={item.href}
                                            aria-current={
                                                isActive ? 'page' : undefined
                                            }
                                        >
                                            {item.icon && (
                                                <item.icon className="size-4" />
                                            )}
                                            {item.title}
                                        </Link>
                                    </Button>
                                );
                            })}
                        </nav>
                    </aside>

                    <Separator className="lg:hidden" />

                    <div className="min-w-0 flex-1">
                        <section className="max-w-3xl space-y-8">
                            {children}
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
}
