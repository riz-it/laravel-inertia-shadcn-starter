import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store } from '@/routes/login';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        username: '',
        password: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post(store.url());
    }

    return (
        <>
            <Head title="Masuk" />

            <form className="space-y-6" onSubmit={submit}>
                <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                        id="username"
                        name="username"
                        value={data.username}
                        onChange={(event) =>
                            setData('username', event.target.value)
                        }
                        autoComplete="username"
                        autoFocus
                    />
                    <InputError message={errors.username} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        value={data.password}
                        onChange={(event) =>
                            setData('password', event.target.value)
                        }
                        autoComplete="current-password"
                    />
                    <InputError message={errors.password} />
                </div>

                <Button className="w-full" disabled={processing} type="submit">
                    Masuk
                </Button>
            </form>
        </>
    );
}

Login.layout = {
    title: 'Masuk',
    description: 'Masuk menggunakan kredensial administrator starter.',
};
