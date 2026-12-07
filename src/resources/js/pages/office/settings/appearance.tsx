import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';

export default function Appearance() {
    return (
        <>
            <Head title="Appearance settings" />

            <div className="space-y-6">
                <div>
                    <h2 className="font-heading text-xl font-medium">
                        Appearance
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Update the appearance settings for your account
                    </p>
                </div>
                <AppearanceTabs />
            </div>
        </>
    );
}
