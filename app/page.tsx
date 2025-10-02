'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/Badge';

type EventType = 'yard-sale' | 'street-festival' | 'block-party' | 'flea' | 'market';
interface EventItem {
  id: string;
  title: string;
  type: EventType;
  startDate: string;
  endDate?: string;
  neighborhood: string;
  address?: string;
  description?: string;
  price?: 'free' | '$' | '$$';
  familyFriendly?: boolean;
  petFriendly?: boolean;
  sourceUrl?: string;
}

const TYPES: { label: string; value: EventType | 'all' }[] = [
  { label: 'All types', value: 'all' },
  { label: 'Yard sales', value: 'yard-sale' },
  { label: 'Street festivals', value: 'street-festival' },
  { label: 'Block parties', value: 'block-party' },
  { label: 'Flea', value: 'flea' },
  { label: 'Markets', value: 'market' },
];

export default function Page() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [q, setQ] = useState('');
  const [type, setType] = useState<EventType | 'all'>('all');
  const [neighborhood, setNeighborhood] = useState<string>('all');
  const [onlyFree, setOnlyFree] = useState(false);
  const [familyOnly, setFamilyOnly] = useState(false);
  const [petOnly, setPetOnly] = useState(false);

  useEffect(() => {
    fetch('/api/events').then(r => r.json()).then(setEvents);
  }, []);

  const neighborhoods = useMemo(
    () => Array.from(new Set(events.map(e => e.neighborhood))).sort((a, b) => a.localeCompare(b)),
    [events]
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return events
      .filter(e => (type === 'all' ? true : e.type === type))
      .filter(e => (neighborhood === 'all' ? true : e.neighborhood === neighborhood))
      .filter(e => (onlyFree ? e.price === 'free' : true))
      .filter(e => (familyOnly ? !!e.familyFriendly : true))
      .filter(e => (petOnly ? !!e.petFriendly : true))
      .filter(e => {
        if (!query) return true;
        const hay = [e.title, e.description, e.address, e.neighborhood].join(' ').toLowerCase();
        return hay.includes(query);
      })
      .sort(
        (a, b) =>
          a.neighborhood.localeCompare(b.neighborhood) ||
          new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      );
  }, [events, q, type, neighborhood, onlyFree, familyOnly, petOnly]);

  const grouped = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const ev of filtered) {
      const key = ev.neighborhood;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(ev);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b">
        <div className="mx-auto max-w-6xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl border grid place-items-center text-sm font-semibold">SS</div>
            <div>
              <h1 className="text-xl font-semibold leading-tight">Sidewalk Scene — Philadelphia</h1>
              <p className="text-xs opacity-70">Track yard sales & street festivals by neighborhood</p>
            </div>
          </div>
          <a href="#" onClick={e => e.preventDefault()} className="text-sm border rounded-xl px-3 py-1 hover:shadow" title="Submission form coming soon">
            Submit an event
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-4">
        <section className="grid gap-3 md:grid-cols-6">
          <input className="md:col-span-2 border rounded-xl p-2" placeholder="Search title, description, address" value={q} onChange={e => setQ(e.target.value)} />
          <select className="border rounded-xl p-2" value={type} onChange={e => setType(e.target.value as any)}>
            {TYPES.map(t => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <select className="border rounded-xl p-2" value={neighborhood} onChange={e => setNeighborhood(e.target.value)}>
            <option value="all">All neighborhoods</option>
            {neighborhoods.map(n => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyFree} onChange={e => setOnlyFree(e.target.checked)} /> Free only
          </label>
          <div className="flex items-center gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={familyOnly} onChange={e => setFamilyOnly(e.target.checked)} /> Family
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={petOnly} onChange={e => setPetOnly(e.target.checked)} /> Pet-friendly
            </label>
          </div>
        </section>

        <section className="mt-6">
          {grouped.length === 0 ? (
            <p className="opacity-70">No upcoming events match your filters.</p>
          ) : (
            <div className="space-y-8">
              {grouped.map(([hood, items]) => (
                <div key={hood}>
                  <h2 className="text-lg font-semibold sticky top-[60px] bg-white/80 backdrop-blur py-2">{hood}</h2>
                  <ul className="mt-2 grid gap-4 md:grid-cols-2">
                    {items.map(ev => (
                      <li key={ev.id} className="border rounded-2xl p-4 hover:shadow transition">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs opacity-70">{formatDateRange(ev.startDate, ev.endDate)}</div>
                            <h3 className="text-base font-medium mt-1">{ev.title}</h3>
                            <div className="text-sm opacity-80">{ev.address ?? hood}</div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <div className="flex gap-2 flex-wrap justify-end">
                              {ev.price === 'free' && <Badge>Free</Badge>}
                              {ev.familyFriendly && <Badge>Family</Badge>}
                              {ev.petFriendly && <Badge>Pet-friendly</Badge>}
                              <Badge>{labelForType(ev.type)}</Badge>
                            </div>
                            <a href="#" onClick={e => e.preventDefault()} className="text-xs underline" title="Add-to-calendar wiring TBD">
                              Add to Calendar
                            </a>
                          </div>
                        </div>
                        {ev.description && <p className="text-sm mt-3 opacity-90">{ev.description}</p>}
                        {ev.sourceUrl && (
                          <a className="text-xs mt-2 inline-block underline" href={ev.sourceUrl} target="_blank" rel="noreferrer">
                            Source
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="mx-auto max-w-6xl p-4 mt-10 border-t text-xs opacity-70">
        <p>Sidewalk Scene — Philadelphia. Times and details may change. Always check event sources.</p>
      </footer>
    </div>
  );
}

function formatDateRange(startISO: string, endISO?: string) {
  const start = new Date(startISO);
  const end = endISO ? new Date(endISO) : undefined;
  const date = start.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const startTime = start.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const endTime = end ? end.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : undefined;
  return endTime ? `${date} • ${startTime}–${endTime}` : `${date} • ${startTime}`;
}

function labelForType(t: EventType) {
  switch (t) {
    case 'yard-sale': return 'Yard Sale';
    case 'street-festival': return 'Street Festival';
    case 'block-party': return 'Block Party';
    case 'flea': return 'Flea';
    case 'market': return 'Market';
  }
}