import { Link, usePage } from '@inertiajs/react';
import { Layers3 } from 'lucide-react';
import ThemeToggle from '@/components/site/theme-toggle';
import { Button } from '@/components/ui/button';
import { login } from '@/routes';
import { dashboard } from '@/routes/office';

export default function SiteHeader() {
    const { auth } = usePage().props;

    return (
        <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
                <Link
                    href="/"
                    className="flex items-center gap-2 font-heading text-lg font-semibold"
                >
                    <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <Layers3 className="size-4" />
                    </span>
                    Starter
                </Link>
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    {auth.user ? (
                        <Button asChild size="sm">
                            <Link href={dashboard()}>Dashboard</Link>
                        </Button>
                    ) : (
                        <Button asChild size="sm">
                            <Link href={login()}>Masuk</Link>
                        </Button>
                    )}
                </div>
            </div>
        </header>
    );
}
