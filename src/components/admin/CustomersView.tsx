'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { getCustomers, type AdminCustomer } from '@/lib/customersApi';
import { humanizeApiError } from '@/lib/api';

export function CustomersView() {
  const [customers, setCustomers] = useState<AdminCustomer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getCustomers().then((rows) => {
      if (!active) return;
      setCustomers(rows);
      setError(null);
    }).catch((cause: unknown) => {
      if (!active) return;
      setCustomers(null);
      setError(humanizeApiError(cause));
    });
    return () => { active = false; };
  }, [attempt]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return (customers ?? []).filter((customer) =>
      `${customer.name} ${customer.phone}`.toLocaleLowerCase().includes(needle),
    );
  }, [customers, query]);

  if (!customers && !error) return <Skeleton className="h-64" />;
  if (!customers) {
    return <StateMessage title="Couldn't load customers" description={error ?? undefined}>
      <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
    </StateMessage>;
  }

  return (
    <div className="space-y-4">
      <label className="block max-w-md text-sm">
        <span className="mb-1 block font-medium">Search by name or phone</span>
        <input className="min-h-11 w-full rounded-lg border border-border bg-background px-3" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {filtered.length === 0 ? (
        <Card><p className="py-6 text-center text-sm text-muted-foreground">{customers.length === 0 ? 'No customers have booked yet.' : 'No customers match your search.'}</p></Card>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {filtered.map((customer) => (
            <li key={customer.id}>
              <Card className="h-full">
                <h2 className="font-medium">{customer.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{customer.phone}</p>
                {customer.email && <p className="text-sm text-muted-foreground">{customer.email}</p>}
                {customer._count && <p className="mt-3 text-sm">{customer._count.bookings} {customer._count.bookings === 1 ? 'booking' : 'bookings'}</p>}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
