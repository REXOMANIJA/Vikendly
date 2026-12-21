import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { loadHolidayAsk } from '@/lib/admin-data';
import HolidayAsk from '@/components/admin/HolidayAsk';

/** Admin → Praznici → "Pitajte vlasnike": message every owner, enter their answers */
export default async function HolidayAskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await loadHolidayAsk(id);
  if (!data) notFound();

  return (
    <>
      <Link href="/admin/praznici" className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Praznici
      </Link>
      <h1 className="font-serif text-3xl font-bold text-primary">Pitajte vlasnike: {data.holiday.name_sr}</h1>
      <p className="mb-6 mt-1 max-w-3xl text-text/70">
        Za svaku kuću: pošaljite poruku vlasniku (tekst je već upisan), označite „Poslato“. Kad odgovori, upišite
        njegovu cenu i kliknite „Slobodna – stavi u ponudu“: cena se upisuje za praznične noći i kuća se odmah
        pojavljuje u novogodišnjoj ponudi. Ako je zauzeta, kliknite „Zauzeta“.
      </p>
      {!data.answersReady && (
        <p className="mb-6 rounded-2xl bg-accent/10 p-4 text-sm text-accent-dark">
          Da bi se pamtilo kome je poruka poslata, pokrenite migraciju <strong>0074_praznici_pitaj_vlasnike.sql</strong> u
          Supabase-u (SQL Editor). Unos cena i „Zauzeta“ rade i bez nje.
        </p>
      )}
      <HolidayAsk holiday={data.holiday} houses={data.houses} answersReady={data.answersReady} />
    </>
  );
}
