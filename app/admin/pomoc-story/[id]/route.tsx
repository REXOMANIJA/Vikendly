import { createAdminClient, getAdminUser } from '@/lib/supabase/server';
import { aidStoryImage } from '@/lib/aid-story';

/** Admin only: Instagram story PNG for one "Pomoć Barič" request (button in admin → Pomoć Barič) */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await getAdminUser())) return new Response('Niste prijavljeni.', { status: 401 });
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response('Nema upita.', { status: 404 });

  const supabase = await createAdminClient();
  const { data, error } = await supabase.from('aid_requests').select('*').eq('id', id).maybeSingle();
  if (error || !data) return new Response('Nema upita.', { status: 404 });
  const r = data as { name: string; people: number; area?: string; public_name?: string; public_text?: string };

  return aidStoryImage({
    // Only what may be public: never the surname, phone or private message
    name: r.public_name || r.name.trim().split(/\s+/)[0] || '',
    people: r.people,
    area: r.area ?? '',
    text: r.public_text ?? '',
  });
}
