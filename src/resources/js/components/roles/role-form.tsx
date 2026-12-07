import { useForm } from '@inertiajs/react';
import { useMemo } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

export type PermissionOption = {
    id: number;
    name: string;
};

type Props = {
    permissions: PermissionOption[];
    initial?: {
        name: string;
        permissionIds: number[];
    };
    submitLabel: string;
    action: string;
    method: 'post' | 'put';
};

function formatResourceName(value: string): string {
    return value
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatPermissionName(value: string): string {
    const action = value.split('.')[1] ?? value;

    return formatResourceName(action);
}

export function RoleForm({
    permissions,
    initial,
    submitLabel,
    action,
    method,
}: Props) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: initial?.name ?? '',
        permissions: initial?.permissionIds ?? [],
    });

    const grouped = useMemo(() => {
        const groups = new Map<string, PermissionOption[]>();

        for (const permission of permissions) {
            const resource = permission.name.split('.')[0];
            const list = groups.get(resource) ?? [];
            list.push(permission);
            groups.set(resource, list);
        }

        return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
    }, [permissions]);

    const togglePermission = (id: number, checked: boolean) => {
        setData(
            'permissions',
            checked
                ? [...data.permissions, id]
                : data.permissions.filter((existing) => existing !== id),
        );
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const options = { preserveScroll: true };

        if (method === 'post') {
            post(action, options);
        } else {
            put(action, options);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-8">
            <div className="grid max-w-md gap-2">
                <Label htmlFor="name">Role name</Label>
                <Input
                    id="name"
                    name="name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    placeholder="e.g. editor"
                />
                <InputError message={errors.name} />
            </div>

            <div className="space-y-3">
                <div>
                    <Label className="text-base font-medium">Permissions</Label>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Choose which actions this role can access.
                    </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {grouped.map(([resource, list]) => (
                        <Card
                            key={resource}
                            className="border-border/70 shadow-sm"
                        >
                            <CardHeader className="border-b bg-muted/20 px-4 py-3">
                                <CardTitle className="flex items-center justify-between gap-3 text-sm">
                                    <span>{formatResourceName(resource)}</span>
                                    <span className="text-xs font-normal text-muted-foreground">
                                        {
                                            list.filter((permission) =>
                                                data.permissions.includes(
                                                    permission.id,
                                                ),
                                            ).length
                                        }
                                        /{list.length} selected
                                    </span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-1.5 px-3 py-3">
                                {list.map((permission) => (
                                    <div
                                        key={permission.id}
                                        className="flex min-h-10 items-center gap-3 rounded-lg border border-transparent px-2.5 py-2 transition-colors hover:border-border hover:bg-muted/50"
                                    >
                                        <Checkbox
                                            id={`permission-${permission.id}`}
                                            className="shrink-0"
                                            checked={data.permissions.includes(
                                                permission.id,
                                            )}
                                            onCheckedChange={(checked) =>
                                                togglePermission(
                                                    permission.id,
                                                    checked === true,
                                                )
                                            }
                                        />
                                        <Label
                                            htmlFor={`permission-${permission.id}`}
                                            className="flex-1 cursor-pointer text-sm leading-snug font-normal"
                                        >
                                            {formatPermissionName(
                                                permission.name,
                                            )}
                                        </Label>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <InputError message={errors.permissions} />
            </div>

            <Button
                type="submit"
                disabled={processing}
                className="w-full sm:w-auto"
            >
                {processing && <Spinner />}
                {submitLabel}
            </Button>
        </form>
    );
}
