import { Link, usePage } from '@inertiajs/react';
import {
    Bell,
    ClipboardCheck,
    FileBarChart,
    Fish,
    LayoutDashboard,
    LifeBuoy,
    LockKeyhole,
    Map,
    Settings,
    ShieldCheck,
    UserCog,
    UserRound,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutDashboard,
    },
    {
        title: 'Fish Cage Map',
        href: '/fish-cage-map',
        icon: Map,
    },
];

const managementNavItems: NavItem[] = [
    {
        title: 'Fish Cage Registry',
        href: '/fish-cage-registry',
        icon: Fish,
    },
    {
        title: 'Cage Monitoring',
        href: '/cage-monitoring',
        icon: ClipboardCheck,
    },
    {
        title: 'Inspection Management',
        href: '/inspection-management',
        icon: ClipboardCheck,
    },
];

const ownerMainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutDashboard,
    },
    {
        title: 'Announcements & Notifications',
        href: '/announcements-notifications',
        icon: Bell,
    },
];

const ownerRecordsNavItems: NavItem[] = [
    {
        title: 'My Fish Cages',
        href: '/my-fish-cages',
        icon: Fish,
    },
    {
        title: 'My Applications',
        href: '/my-applications',
        icon: ClipboardCheck,
    },
    {
        title: 'Inspection Updates',
        href: '/inspection-updates',
        icon: ClipboardCheck,
    },
];

const securityNavItems: NavItem[] = [
    {
        title: 'User Management',
        href: '/user-management',
        icon: Users,
    },
    {
        title: 'Fish Species',
        href: '/fish-species',
        icon: Fish,
    },
    {
        title: 'ABAC Policies',
        href: '/abac-policies',
        icon: ShieldCheck,
    },
    {
        title: 'Access Logs',
        href: '/access-logs',
        icon: LockKeyhole,
    },
];

const ownerAdminAccountNavItems: NavItem[] = [
    {
        title: 'Owner Accounts',
        href: '/owner-accounts',
        icon: Users,
    },
];

const ownerAccountNavItems: NavItem[] = [
    {
        title: 'My Profile',
        href: '/settings/profile',
        icon: UserRound,
    },
    {
        title: 'Help / Contact',
        href: '/help-contact',
        icon: LifeBuoy,
    },
];

const analyticsNavItems: NavItem[] = [
    {
        title: 'Reports and Analytics',
        href: '/reports',
        icon: FileBarChart,
    },
];

const systemNavItems: NavItem[] = [
    {
        title: 'Settings',
        href: '/settings/profile',
        icon: Settings,
    },
    {
        title: 'My Profile',
        href: '/settings/profile',
        icon: UserCog,
    },
];

export function AppSidebar() {
    const page = usePage();
    const role = (page.props.auth as { user?: { role?: string } } | undefined)?.user?.role;
    const isAdministrator = role === 'Administrator';
    const isFishCageOwner = role === 'Fish Cage Owner';
    const isMunicipalOfficer = role === 'Municipal Fisheries Officer';

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {isFishCageOwner ? (
                    <>
                        <NavMain items={ownerMainNavItems} label="Main" />
                        <NavMain items={ownerRecordsNavItems} label="My Records" />
                        <NavMain items={ownerAccountNavItems} label="Account" />
                    </>
                ) : (
                    <>
                        <NavMain items={mainNavItems} label="Main" />
                        <NavMain items={managementNavItems} label="Management" />
                        {isAdministrator && (
                            <NavMain items={securityNavItems} label="Security" />
                        )}
                        {isMunicipalOfficer && (
                            <NavMain
                                items={ownerAdminAccountNavItems}
                                label="Accounts"
                            />
                        )}
                        <NavMain items={analyticsNavItems} label="Analytics" />
                        <NavMain items={systemNavItems} label="System" />
                    </>
                )}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
