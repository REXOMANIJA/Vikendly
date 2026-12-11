import { mapMetaLead, questionLabel } from '@/lib/meta-lead-map';

describe('mapMetaLead (Meta form → owner application)', () => {
  const lead = {
    id: '1234567890',
    created_time: '2026-12-10T18:22:05+0000',
    platform: 'ig',
    ad_name: 'Grom',
    campaign_name: 'Vlasnici – formular – dec 2026',
    field_data: [
      { name: 'gde_se_nalazi_vaša_vikendica?', values: ['Divčibare'] },
      { name: 'full_name', values: ['Petar Petrović'] },
      { name: 'phone_number', values: ['+381641234567'] },
    ],
  };

  it('takes name, phone, place and campaign', () => {
    const row = mapMetaLead(lead, 'Vikendly – prijava vlasnika');
    expect(row).toMatchObject({
      meta_lead_id: '1234567890',
      name: 'Petar Petrović',
      phone: '+381641234567',
      location: 'Divčibare',
      campaign: 'Vlasnici – formular – dec 2026 · Grom',
      created_at: '2026-12-10T18:22:05.000Z',
    });
    expect(row.description).toContain('Gde se nalazi vaša vikendica?: Divčibare');
    expect(row.description).toContain('Meta formular „Vikendly – prijava vlasnika“ · Instagram');
    expect(row.description).toContain('Reklama: Grom');
  });

  it('copes with first/last name, e-mail and no custom question', () => {
    const row = mapMetaLead({
      id: '9',
      field_data: [
        { name: 'first_name', values: ['Ana'] },
        { name: 'last_name', values: ['Jović'] },
        { name: 'email', values: ['ana@example.com'] },
        { name: 'phone_number', values: [''] },
      ],
    });
    expect(row.name).toBe('Ana Jović');
    expect(row.email).toBe('ana@example.com');
    expect(row.phone).toBe('');
    expect(row.location).toBe('');
  });

  it('makes questions readable', () => {
    expect(questionLabel('koliko_ljudi_prima_kuća?')).toBe('Koliko ljudi prima kuća?');
  });
});
