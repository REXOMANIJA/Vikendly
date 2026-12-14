import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { AID } from '@/lib/aid';
import { osobe } from '@/lib/push-text';

/**
 * Instagram story (1080×1920 PNG) for one "Pomoć za Barič" request, made in admin → Pomoć Barič
 * so the team can share it from a phone. Uses only what may be public: first name, number of
 * people, area and the team's text for the site. Never the phone, surname or private message.
 */
export type AidStoryData = { name: string; people: number; area: string; text: string };

const C = { primary: '#1a3c34', bg: '#f5f1e8', accent: '#e07a5f', accentDark: '#a84b2e', light: '#f6c870' };

let fonts: Promise<{ name: string; data: Buffer; weight: 500 | 700 | 800; style: 'normal' | 'italic' }[]> | null = null;
function loadFonts() {
  const dir = join(process.cwd(), 'assets', 'fonts');
  fonts ??= Promise.all([
    readFile(join(dir, 'Inter-Medium.ttf')).then((data) => ({ name: 'Inter', data, weight: 500 as const, style: 'normal' as const })),
    readFile(join(dir, 'Inter-ExtraBold.ttf')).then((data) => ({ name: 'Inter', data, weight: 800 as const, style: 'normal' as const })),
    readFile(join(dir, 'PlayfairDisplay-Bold.ttf')).then((data) => ({ name: 'Playfair', data, weight: 700 as const, style: 'normal' as const })),
    readFile(join(dir, 'PlayfairDisplay-BoldItalic.ttf')).then((data) => ({ name: 'Playfair', data, weight: 700 as const, style: 'italic' as const })),
  ]);
  return fonts;
}

const clipText = (s: string, max: number) =>
  s.length <= max ? s : `${s.slice(0, max).replace(/\s+\S*$/, '').replace(/[\s.,;:–-]+$/, '')}…`;

function Icon({ d }: { d: string }) {
  return (
    <div style={{ display: 'flex', width: 76, height: 76, flexShrink: 0, borderRadius: 22, background: 'rgba(224,122,95,.16)', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={C.accentDark} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </div>
  );
}

const ICON_PEOPLE = 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75';
const ICON_PIN = 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z M12 7a3 3 0 1 0 0 6a3 3 0 1 0 0-6';
const ICON_TEXT = 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z';

export async function aidStoryImage(d: AidStoryData): Promise<ImageResponse> {
  const name = clipText(d.name.trim() || 'Porodica iz Bariča', 24);
  // Long texts are shortened so everything fits on one story
  const text = clipText(d.text.trim(), 150);
  const area = clipText(d.area.trim(), 60);
  const nameSize = name.length > 14 ? 84 : 124;
  const row = { display: 'flex', gap: 28, alignItems: 'flex-start', fontSize: 42, lineHeight: 1.3, color: C.primary } as const;

  return new ImageResponse(
    (
      <div style={{ width: 1080, height: 1920, display: 'flex', flexDirection: 'column', position: 'relative', background: C.primary, color: '#fff', fontFamily: 'Inter', padding: '150px 70px 110px' }}>
        <div style={{ position: 'absolute', width: 900, height: 900, borderRadius: 450, background: 'rgba(255,255,255,.05)', right: -380, top: -360 }} />
        <div style={{ position: 'absolute', width: 640, height: 640, borderRadius: 320, background: 'rgba(255,255,255,.04)', left: -320, top: 1380 }} />

        <div style={{ display: 'flex', marginLeft: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: C.accent, borderRadius: 999, padding: '18px 34px', fontSize: 32, fontWeight: 800, letterSpacing: 2 }}>
            <div style={{ width: 18, height: 18, borderRadius: 9, background: '#fff' }} />
            TRAŽI SE SMEŠTAJ
          </div>
        </div>
        <div style={{ display: 'flex', marginLeft: 20, marginTop: 30, fontSize: 32, color: 'rgba(255,255,255,.7)' }}>Pomoć za porodice iz Bariča</div>

        <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 20, marginTop: 50, fontFamily: 'Playfair', fontWeight: 700, letterSpacing: -2, lineHeight: 1.02 }}>
          <div style={{ display: 'flex', fontSize: nameSize }}>{`${name} traži`}</div>
          <div style={{ display: 'flex', fontSize: 124, fontStyle: 'italic', color: C.light }}>krov nad glavom.</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 42, marginTop: 60, background: C.bg, borderRadius: 44, padding: '56px 56px', boxShadow: '0 30px 60px rgba(0,0,0,.25)' }}>
          <div style={row}>
            <Icon d={ICON_PEOPLE} />
            <div style={{ display: 'flex', fontWeight: 800, paddingTop: 12 }}>{osobe(d.people)}</div>
          </div>
          {area && (
            <div style={row}>
              <Icon d={ICON_PIN} />
              <div style={{ display: 'flex', fontWeight: 800, paddingTop: 12, flex: 1 }}>{area}</div>
            </div>
          )}
          {text && (
            <div style={row}>
              <Icon d={ICON_TEXT} />
              <div style={{ display: 'flex', flex: 1, fontSize: 38, paddingTop: 10 }}>{text}</div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 'auto', paddingTop: 40, gap: 40 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 44, lineHeight: 1.35 }}>
            <div style={{ display: 'flex' }}>
              Imate&nbsp;<span style={{ color: C.light, fontWeight: 800 }}>stan, sprat ili kuću</span>&nbsp;u blizini?
            </div>
            <div style={{ display: 'flex' }}>Javite nam se – mi vas povezujemo.</div>
          </div>
          <div style={{ width: 780, height: 120, border: '4px dashed rgba(255,255,255,.45)', borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, color: 'rgba(255,255,255,.75)' }}>
            vikendly.com/pomoc-baric
          </div>
          <div style={{ display: 'flex', fontSize: 36, fontWeight: 800 }}>{`Pozovite: ${AID.phone}`}</div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
      fonts: await loadFonts(),
      headers: { 'Cache-Control': 'private, no-store' },
    }
  );
}
