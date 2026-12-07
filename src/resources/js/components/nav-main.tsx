import { Link } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { IsCurrentUrlFn } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

type NavItemRendererProps = {
    item: NavItem;
    level: number;
    isCurrentUrl: IsCurrentUrlFn;
};

function isItemActive(item: NavItem, isCurrentUrl: IsCurrentUrlFn): boolean {
    return (
        isCurrentUrl(item.href) ||
        (item.items ?? []).some((child) => isItemActive(child, isCurrentUrl))
    );
}

function NavItemRenderer({ item, level, isCurrentUrl }: NavItemRendererProps) {
    const children = item.items ?? [];
    const active = isItemActive(item, isCurrentUrl);

    if (children.length === 0) {
        if (level === 0) {
            return (
                <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={{ children: item.title }}
                    >
                        <Link href={item.href} prefetch>
                            {item.icon && <item.icon />}
                            <span>{item.title}</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            );
        }

        return (
            <SidebarMenuSubItem key={item.title}>
                <SidebarMenuSubButton asChild isActive={active}>
                    <Link href={item.href} prefetch>
                        <span>{item.title}</span>
                    </Link>
                </SidebarMenuSubButton>
            </SidebarMenuSubItem>
        );
    }

    const content = (
        <>
            {level === 0 && item.icon && <item.icon />}
            <span>{item.title}</span>
            <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
        </>
    );

    if (level === 0) {
        return (
            <Collapsible
                key={item.title}
                defaultOpen={active}
                className="group/collapsible"
            >
                <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                            isActive={active}
                            tooltip={{ children: item.title }}
                        >
                            {content}
                        </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <SidebarMenuSub>
                            {children.map((child) => (
                                <NavItemRenderer
                                    key={child.title}
                                    item={child}
                                    level={level + 1}
                                    isCurrentUrl={isCurrentUrl}
                                />
                            ))}
                        </SidebarMenuSub>
                    </CollapsibleContent>
                </SidebarMenuItem>
            </Collapsible>
        );
    }

    return (
        <Collapsible
            key={item.title}
            defaultOpen={active}
            className="group/collapsible"
        >
            <SidebarMenuSubItem>
                <CollapsibleTrigger asChild>
                    <SidebarMenuSubButton
                        asChild
                        isActive={active}
                        className="w-full"
                    >
                        <button type="button">{content}</button>
                    </SidebarMenuSubButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <SidebarMenuSub>
                        {children.map((child) => (
                            <NavItemRenderer
                                key={child.title}
                                item={child}
                                level={level + 1}
                                isCurrentUrl={isCurrentUrl}
                            />
                        ))}
                    </SidebarMenuSub>
                </CollapsibleContent>
            </SidebarMenuSubItem>
        </Collapsible>
    );
}

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <NavItemRenderer
                        key={item.title}
                        item={item}
                        level={0}
                        isCurrentUrl={isCurrentUrl}
                    />
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
