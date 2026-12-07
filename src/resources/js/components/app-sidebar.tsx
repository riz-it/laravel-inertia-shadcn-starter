import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, Settings } from 'lucide-react';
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
import { dashboard } from '@/routes/office';
import { index as activityLogsIndex } from '@/routes/office/activity-logs';
import { index as permissionsIndex } from '@/routes/office/permissions';
import { index as rolesIndex } from '@/routes/office/roles';
import { edit as settingsAppearanceEdit } from '@/routes/office/settings/appearance';
import { index as usersIndex } from '@/routes/office/users';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const { permissions } = usePage().props;
    const settingsNavItems: NavItem[] = [
        { title: 'Appearance', href: settingsAppearanceEdit.url() },
        ...(permissions.includes('activity-logs.view')
            ? [{ title: 'Activity Log', href: activityLogsIndex.url() }]
            : []),
        ...(permissions.includes('roles.view')
            ? [{ title: 'Kelola Role', href: rolesIndex.url() }]
            : []),
        ...(permissions.includes('users.view')
            ? [{ title: 'Kelola User', href: usersIndex.url() }]
            : []),
        ...(permissions.includes('permissions.view')
            ? [{ title: 'Kelola Permission', href: permissionsIndex.url() }]
            : []),
    ];
    const mainNavItems: NavItem[] = [
        { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
        {
            title: 'Settings',
            href: settingsNavItems[0].href,
            icon: Settings,
            items: settingsNavItems,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo label="Starter" subtitle="Office" />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>
            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
