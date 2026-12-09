import { getAdminOptions, getTravelTimesStatus, listHousePins, listPlacesForAdmin } from '@/lib/admin-data';
import PlaceManager from '@/components/admin/PlaceManager';
import TravelTimesPanel from '@/components/admin/TravelTimesPanel';

export default async function AdminPlacesPage() {
  const [{ places, missingTable }, houses, options, travelStatus] = await Promise.all([
    listPlacesForAdmin(),
    listHousePins(),
    getAdminOptions(),
    getTravelTimesStatus(),
  ]);

  return (
    <>
      <h1 className="font-serif text-3xl font-bold text-primary">Mesta</h1>
      <p className="mb-6 max-w-3xl text-text/70">
        Vidikovci, vrhovi, reke, plaže, manastiri, staze… Svako mesto je pin na mapi. Kuće u blizini ga
        automatski prikazuju u delu „Šta je u blizini“, sa okvirnim vremenom pešice ili kolima.
        Koliko daleko se mesto prikazuje zavisi od njegove važnosti.
      </p>
      {missingTable ? (
        <p role="alert" className="rounded-2xl bg-accent/10 p-5 text-accent-dark">
          Tabela „Mesta“ još ne postoji. Pokrenite migraciju <strong>0032_places.sql</strong> u Supabase-u (SQL
          Editor), pa osvežite ovu stranu.
        </p>
      ) : (
        <>
          <TravelTimesPanel status={travelStatus} />
          <PlaceManager places={places} houses={houses} destinations={options.destinations} />
        </>
      )}
    </>
  );
}
