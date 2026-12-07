import { useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

export type RoleOption = { id: number; name: string };

type Props = {
    roles: RoleOption[];
    initial?: {
        name: string;
        username: string;
        email: string;
        isActive: boolean;
        roleIds: number[];
    };
    action: string;
    method: 'post' | 'put';
    submitLabel: string;
};

export function UserForm({
    roles,
    initial,
    action,
    method,
    submitLabel,
}: Props) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: initial?.name ?? '',
        username: initial?.username ?? '',
        email: initial?.email ?? '',
        password: '',
        password_confirmation: '',
        is_active: initial?.isActive ?? true,
        roles: initial?.roleIds ?? [],
    });

    const toggleRole = (id: number, checked: boolean) => {
        setData(
            'roles',
            checked
                ? [...data.roles, id]
                : data.roles.filter((roleId) => roleId !== id),
        );
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const options = { preserveScroll: true };

        if (method === 'post') {
            post(action, options);
        } else {
            put(action, options);
        }
    };

    return (
        <form onSubmit={submit} className="max-w-3xl space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="name">Nama</Label>
                    <Input
                        id="name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                    />
                    <InputError message={errors.name} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                        id="username"
                        value={data.username}
                        onChange={(e) => setData('username', e.target.value)}
                        autoComplete="username"
                    />
                    <InputError message={errors.username} />
                </div>
                <div className="grid gap-2 sm:col-span-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        autoComplete="email"
                    />
                    <InputError message={errors.email} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="password">
                        Password {initial && '(kosongkan jika tidak diubah)'}
                    </Label>
                    <Input
                        id="password"
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        autoComplete="new-password"
                    />
                    <InputError message={errors.password} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="password_confirmation">
                        Konfirmasi password
                    </Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        value={data.password_confirmation}
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        autoComplete="new-password"
                    />
                </div>
            </div>

            <div className="space-y-3">
                <Label>Role</Label>
                <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
                    {roles.map((role) => (
                        <div key={role.id} className="flex items-center gap-3">
                            <Checkbox
                                id={`role-${role.id}`}
                                checked={data.roles.includes(role.id)}
                                onCheckedChange={(checked) =>
                                    toggleRole(role.id, checked === true)
                                }
                            />
                            <Label
                                htmlFor={`role-${role.id}`}
                                className="cursor-pointer font-normal"
                            >
                                {role.name}
                            </Label>
                        </div>
                    ))}
                </div>
                <InputError message={errors.roles} />
            </div>

            <div className="flex items-center gap-3 rounded-lg border p-4">
                <Checkbox
                    id="is_active"
                    checked={data.is_active}
                    onCheckedChange={(checked) =>
                        setData('is_active', checked === true)
                    }
                />
                <div>
                    <Label htmlFor="is_active" className="cursor-pointer">
                        Akun aktif
                    </Label>
                    <p className="text-sm text-muted-foreground">
                        User hanya dapat login saat akun aktif.
                    </p>
                </div>
            </div>
            <InputError message={errors.is_active} />

            <Button type="submit" disabled={processing}>
                {processing && <Spinner />}
                {submitLabel}
            </Button>
        </form>
    );
}
