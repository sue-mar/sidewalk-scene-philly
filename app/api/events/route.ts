import { NextResponse } from 'next/server';

export type EventType = 'yard-sale' | 'street-festival' | 'block-party' | 'flea' | 'market';
export interface EventItem {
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
  imageUrl?: string;
  sourceUrl?: string;
}

const EVENTS: EventItem[] = [
  { id: '1', title: 'Flea on Frankford', type: 'market', startDate: '2025-10-04T10:00:00-04:00', endDate: '2025-10-04T16:00:00-04:00', neighborhood: 'Fishtown', address: 'Frankford Ave & E Girard Ave', description: 'Vendors, vintage, and local makers along Frankford Ave.', price: 'free', familyFriendly: true, petFriendly: true },
  { id: '2', title: 'South Street Stoop Sale', type: 'yard-sale', startDate: '2025-10-05T09:00:00-04:00', endDate: '2025-10-05T14:00:00-04:00', neighborhood: 'South Philly', address: '600 block of South St', description: 'Block-wide stoop sale and music.', price: 'free', familyFriendly: true },
  { id: '3', title: 'Rittenhouse Pop-Up Market', type: 'market', startDate: '2025-10-11T11:00:00-04:00', endDate: '2025-10-11T17:00:00-04:00', neighborhood: 'Rittenhouse', address: 'Rittenhouse Sq North Walk', description: 'Makers, baked goods, and live acoustic sets.', price: '$' },
  { id: '4', title: 'Graduate Hospital Yard Trail', type: 'yard-sale', startDate: '2025-10-12T08:00:00-04:00', endDate: '2025-10-12T13:00:00-04:00', neighborhood: 'Graduate Hospital', address: '18th & Christian St corridor', description: 'Multi-home yard sale — furniture, toys, books.', price: 'free', familyFriendly: true },
  { id: '5', title: 'Northern Liberties Street Fest', type: 'street-festival', startDate: '2025-10-18T12:00:00-04:00', endDate: '2025-10-18T20:00:00-04:00', neighborhood: 'Northern Liberties', address: 'N 2nd St between Poplar & Fairmount', description: 'Food trucks, live bands, and kids zone.', price: '$$', familyFriendly: true, petFriendly: true },
  { id: '6', title: 'Germantown Porch Market', type: 'market', startDate: '2025-10-19T10:00:00-04:00', endDate: '2025-10-19T15:00:00-04:00', neighborhood: 'Germantown', address: 'Germantown Ave historic stretch', description: 'Porch vendors + local artisans; easy family stroll.', price: 'free', familyFriendly: true },
  { id: '7', title: 'East Passyunk Curb Market', type: 'market', startDate: '2025-10-25T10:00:00-04:00', neighborhood: 'East Passyunk', description: 'Curated secondhand + handmade finds along the avenue.', price: '$', petFriendly: true },
  { id: '8', title: 'Old City First Friday Sidewalks', type: 'street-festival', startDate: '2025-11-07T17:00:00-05:00', neighborhood: 'Old City', description: 'Galleries spill onto the sidewalks with vendors & music.', price: 'free' },
  { id: '9', title: 'Manayunk Multi-Block Yard Sale', type: 'yard-sale', startDate: '2025-10-04T09:00:00-04:00', neighborhood: 'Manayunk', description: 'Multiple blocks participating — great for baby gear + books.', price: 'free', familyFriendly: true },
  { id: '10', title: 'Fairmount Fall Flea', type: 'flea', startDate: '2025-10-26T09:00:00-04:00', neighborhood: 'Fairmount', description: 'Antiques, vinyl, and local coffee pop-ups.', price: '$' }
];

export async function GET() {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const upcoming = EVENTS
    .filter(e => new Date(e.startDate) >= startOfToday)
    .sort((a, b) => a.neighborhood.localeCompare(b.neighborhood) || new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  return NextResponse.json(upcoming);
}