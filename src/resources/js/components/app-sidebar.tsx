import { Link, usePage } from '@inertiajs/react';
import {
    ChartNoAxesCombined,
    LayoutGrid,
    Package,
    Settings,
    ShoppingCart,
    Users,
    Wallet,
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
import { dashboard } from '@/routes/office';
import { index as activityLogsIndex } from '@/routes/office/activity-logs';
import { index as customersIndex } from '@/routes/office/customers';
import { index as expensesIndex } from '@/routes/office/expenses';
import { index as financialReportIndex } from '@/routes/office/financial-report';
import { index as inventoryIndex } from '@/routes/office/inventory';
import { index as permissionsIndex } from '@/routes/office/permissions';
import { index as rolesIndex } from '@/routes/office/roles';
import { create as cashierCreate, report } from '@/routes/office/sales';
import { edit as settingsAppearanceEdit } from '@/routes/office/settings/appearance';
import { edit as shopEdit } from '@/routes/office/shop-profile';
import { index as usersIndex } from '@/routes/office/users';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const { permissions } = usePage().props;
    const settingsNavItems: NavItem[] = [
        { title: 'Appearance', href: settingsAppearanceEdit.url() },
        ...(permissions.includes('shop-profile.update')
            ? [{ title: 'Profil Perusahaan & Nota', href: shopEdit.url() }]
            : []),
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
    const reportNavItems: NavItem[] = [
        ...(permissions.includes('sales-reports.view')
            ? [{ title: 'Laporan Penjualan', href: report.url() }]
            : []),
        ...(permissions.includes('financial-reports.view')
            ? [
                  {
                      title: 'Laporan Keuangan',
                      href: financialReportIndex.url(),
                  },
              ]
            : []),
    ];
    const firstReport = reportNavItems[0];
    const mainNavItems: NavItem[] = [
        { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
        ...(permissions.includes('sales.create')
            ? [
                  {
                      title: 'Kasir',
                      href: cashierCreate.url(),
                      icon: ShoppingCart,
                  },
              ]
            : []),
        ...(permissions.includes('inventory.view')
            ? [
                  {
                      title: 'Stok Barang',
                      href: inventoryIndex.url(),
                      icon: Package,
                  },
              ]
            : []),
        ...(permissions.includes('customers.view')
            ? [{ title: 'Pelanggan', href: customersIndex.url(), icon: Users }]
            : []),
        ...(permissions.includes('expenses.view')
            ? [
                  {
                      title: 'Pengeluaran',
                      href: expensesIndex.url(),
                      icon: Wallet,
                  },
              ]
            : []),
        ...(firstReport
            ? [
                  {
                      title: 'Laporan',
                      href: firstReport.href,
                      icon: ChartNoAxesCombined,
                      items: reportNavItems,
                  },
              ]
            : []),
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
