import { Head } from '@inertiajs/react';
import { UserForm } from '@/components/users/user-form';
import type { RoleOption } from '@/components/users/user-form';
import { store } from '@/routes/office/users';

export default function Create({ roles }: { roles: RoleOption[] }) {
    return (
        <>
            <Head title="Tambah User" />
            <div className="flex flex-col gap-4 p-4">
                <div>
                    <h2 className="font-heading text-xl font-medium">
                        Tambah user
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Buat akun pengguna database dan tetapkan role.
                    </p>
                </div>
                <UserForm
                    roles={roles}
                    action={store.url()}
                    method="post"
                    submitLabel="Simpan user"
                />
            </div>
        </>
    );
}
