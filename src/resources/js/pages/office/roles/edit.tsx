import { Head } from '@inertiajs/react';
import { RoleForm } from '@/components/roles/role-form';
import type { PermissionOption } from '@/components/roles/role-form';
import { update } from '@/routes/office/roles';

type Props = {
    role: {
        id: number;
        name: string;
        permissions: { id: number; name: string }[];
    };
    allPermissions: PermissionOption[];
};

export default function Edit({ role, allPermissions }: Props) {
    return (
        <>
            <Head title={`Edit ${role.name}`} />
            <div className="flex flex-col gap-4 p-4">
                <div>
                    <h2 className="font-heading text-xl font-medium">
                        Edit role
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Update the role and its permissions.
                    </p>
                </div>
                <div className="w-full">
                    <RoleForm
                        permissions={allPermissions}
                        initial={{
                            name: role.name,
                            permissionIds: role.permissions.map((p) => p.id),
                        }}
                        submitLabel="Update role"
                        action={update.url(role)}
                        method="put"
                    />
                </div>
            </div>
        </>
    );
}
