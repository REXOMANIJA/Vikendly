import { getSupabase } from '@/lib/supabase/public';

/**
 * "Pomoć za Barič" (migration 0065): free places to stay for families who lost their home,
 * offered by people through Vikendly. No dates, no prices: people send a request, the team
 * calls them and the host. Page: /pomoc-baric (app/[locale]/help/page.tsx), admin → Pomoć.
 */
export const AID = {
  /** Shows the strip on top of every page and the section on the homepage. false = hidden. */
  active: true,
  /** Who to call when it is urgent (owner's own number, 14 Dec 2026), shown on /pomoc-baric */
  phone: '+381 64 477 3663',
};

export type AidPlace = {
  id: string;
  title: string;
  town: string;
  capacity: number;
  description: { sr: string; en: string };
  imageUrl: string | null;
};

type AidPlaceRow = {
  id: string;
  title: string;
  town: string;
  capacity: number;
  description_sr: string;
  description_en: string;
  image_url: string | null;
};

export const AID_PUBLIC_COLUMNS = 'id, title, town, capacity, description_sr, description_en, image_url';

export const toAidPlace = (r: AidPlaceRow): AidPlace => ({
  id: r.id,
  title: r.title,
  town: r.town,
  capacity: r.capacity,
  description: { sr: r.description_sr, en: r.description_en },
  imageUrl: r.image_url,
});

/** Places shown on the site; empty before migration 0065 is run */
export async function getAidPlaces(): Promise<AidPlace[]> {
  if (process.env.NODE_ENV === 'test') return [];
  const { data, error } = await getSupabase()
    .from('aid_places')
    .select(AID_PUBLIC_COLUMNS)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });
  if (error) {
    if (!/aid_places/.test(error.message)) console.error('Aid places failed:', error.message);
    return [];
  }
  return (data as AidPlaceRow[]).map(toAidPlace);
}

/** Limits shared by the form and the server */
export const AID_LIMITS = { maxPeople: 50, message: 2000 } as const;
