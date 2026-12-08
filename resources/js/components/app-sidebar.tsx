import { Link } from '@inertiajs/react';
import {
    Activity,
    ClipboardCheck,
    FileBarChart,
    Fish,
    LayoutDashboard,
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
        title: 'ML Detection',
        href: '/ml-detection',
        icon: Activity,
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

const securityNavItems: NavItem[] = [
    {
        title: 'User Management',
        href: '/user-management',
        icon: Users,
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
    {
        title: 'Logout',
        href: '/logout',
        icon: UserRound,
        disabled: true,
    },
];

export function AppSidebar() {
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
                <NavMain items={mainNavItems} label="Main" />
                <NavMain items={managementNavItems} label="Management" />
                <NavMain items={securityNavItems} label="Security" />
                <NavMain items={analyticsNavItems} label="Analytics" />
                <NavMain items={systemNavItems} label="System" />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
