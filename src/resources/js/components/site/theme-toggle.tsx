import { Moon, Sun } from 'lucide-react';
import { Toggle } from '@/components/ui/toggle';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

type ThemeToggleProps = {
    className?: string;
};

export default function ThemeToggle({ className }: ThemeToggleProps) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    return (
        <Toggle
            type="button"
            variant="default"
            size="default"
            pressed={isDark}
            onPressedChange={() => updateAppearance(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Gunakan tema terang' : 'Gunakan tema gelap'}
            className={cn('size-9 min-w-0 rounded-md p-0', className)}
        >
            {isDark ? (
                <Moon className="size-4" aria-hidden="true" />
            ) : (
                <Sun className="size-4" aria-hidden="true" />
            )}
        </Toggle>
    );
}
