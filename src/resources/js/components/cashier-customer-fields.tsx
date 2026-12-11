import { useEffect, useRef, useState } from 'react';
import { Field } from '@/components/boutique-sales';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { customers } from '@/routes/office/sales';

type Contact = { customer: string; phone: string };
type Suggestion = { id: number; name: string | null; phone: string | null };

export default function CashierCustomerFields({
    contact,
    errors,
    onChange,
}: {
    contact: Contact;
    errors: Partial<Contact>;
    onChange: (contact: Contact) => void;
}) {
    const nameInput = useRef<HTMLInputElement>(null);
    const [search, setSearch] = useState('');
    const [result, setResult] = useState<{
        query: string;
        matches: Suggestion[];
        failed?: boolean;
    }>();
    const query = search.trim();

    useEffect(() => {
        if (query.length < 2 || query.length > 120) {
            return;
        }

        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            try {
                const response = await fetch(
                    customers.url({ query: { search: query } }),
                    {
                        headers: { Accept: 'application/json' },
                        signal: controller.signal,
                    },
                );

                if (!response.ok) {
                    throw new Error('Gagal mencari pelanggan');
                }

                const matches: Suggestion[] = await response.json();

                if (!controller.signal.aborted) {
                    setResult({ query, matches });
                }
            } catch {
                if (!controller.signal.aborted) {
                    setResult({ query, matches: [], failed: true });
                }
            }
        }, 250);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [query]);

    const currentResult = result?.query === query ? result : undefined;

    function edit(field: keyof Contact, value: string) {
        setSearch(value);
        onChange({ ...contact, [field]: value });
    }

    function select(suggestion: Suggestion) {
        nameInput.current?.focus();
        setSearch('');
        onChange({
            customer: suggestion.name ?? '',
            phone: suggestion.phone ?? '',
        });
    }

    return (
        <div
            className="grid gap-4"
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    setSearch('');
                }
            }}
            onKeyDown={(event) => {
                if (event.key === 'Escape') {
                    setSearch('');
                }
            }}
        >
            <Field label="Nama pelanggan (opsional)" error={errors.customer}>
                {(id) => (
                    <Input
                        id={id}
                        ref={nameInput}
                        autoComplete="off"
                        maxLength={120}
                        value={contact.customer}
                        onChange={(event) =>
                            edit('customer', event.target.value)
                        }
                    />
                )}
            </Field>
            <Field label="Nomor WhatsApp (opsional)" error={errors.phone}>
                {(id) => (
                    <Input
                        id={id}
                        type="tel"
                        autoComplete="off"
                        placeholder="0812… atau +62812…"
                        value={contact.phone}
                        onChange={(event) => edit('phone', event.target.value)}
                    />
                )}
            </Field>
            {currentResult?.failed && (
                <p role="status" className="text-sm text-muted-foreground">
                    Pencarian pelanggan gagal. Data bisa diisi manual.
                </p>
            )}
            {currentResult && currentResult.matches.length > 0 && (
                <ul
                    aria-label="Saran pelanggan"
                    className="max-h-48 overflow-y-auto rounded-md border p-1"
                >
                    {currentResult.matches.map((suggestion) => (
                        <li key={suggestion.id}>
                            <Button
                                type="button"
                                variant="ghost"
                                className="h-auto w-full justify-start overflow-hidden text-left whitespace-normal"
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => select(suggestion)}
                            >
                                {[
                                    suggestion.name,
                                    suggestion.phone && `+${suggestion.phone}`,
                                ]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
