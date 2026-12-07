import { Head } from '@inertiajs/react';
import { RoleForm } from '@/components/roles/role-form';
import type { PermissionOption } from '@/components/roles/role-form';
import { store } from '@/routes/office/roles';

type Props = {
    allPermissions: PermissionOption[];
};

export default function Create({ allPermissions }: Props) {
    return (
        <>
            <Head title="Create Role" />
            <div className="flex flex-col gap-4 p-4">
                <div>
                    <h2 className="font-heading text-xl font-medium">
                        Create role
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Add a new role and choose its permissions.
                    </p>
                </div>
                <div className="w-full">
                    <RoleForm
                        permissions={allPermissions}
                        submitLabel="Create role"
                        action={store.url()}
                        method="post"
                    />
                </div>
            </div>
        </>
    );
}
