/**
 * Turns a lead from a Meta (Facebook/Instagram) instant form into an owner application row
 * (migration 0042). Kept free of server-only code so it can be tested.
 */

export type MetaLead = {
  id: string;
  created_time?: string;
  field_data?: { name: string; values?: string[] }[];
  ad_name?: string;
  adset_name?: string;
  campaign_name?: string;
  form_id?: string;
  platform?: string;
  is_organic?: boolean;
};

export type MetaLeadRow = {
  meta_lead_id: string;
  name: string;
  phone: string;
  email: string;
  location: string;
  description: string;
  campaign: string;
  created_at: string;
};

const STANDARD = new Set(['full_name', 'first_name', 'last_name', 'phone_number', 'phone', 'email', 'work_email', 'city']);
const PLACE = /mesto|grad|lokacij|gde|gdje|where|city|location|vikendic|kuc|selo|opstin|opštin/i;

/** "gde_se_nalazi_vaša_vikendica?" → "Gde se nalazi vaša vikendica?" */
export function questionLabel(name: string): string {
  const text = name.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function mapMetaLead(lead: MetaLead, formName?: string): MetaLeadRow {
  const fields = new Map<string, string>();
  for (const f of lead.field_data ?? []) {
    const value = (f.values ?? []).map((v) => String(v).trim()).filter(Boolean).join(', ');
    if (value) fields.set(f.name, value);
  }
  const get = (...names: string[]) => names.map((n) => fields.get(n)).find(Boolean) ?? '';
  const custom = [...fields].filter(([name]) => !STANDARD.has(name));

  const name = get('full_name') || [get('first_name'), get('last_name')].filter(Boolean).join(' ');
  const location = get('city') || custom.find(([q]) => PLACE.test(q))?.[1] || custom[0]?.[1] || '';

  const platform = lead.platform === 'ig' ? 'Instagram' : lead.platform === 'fb' ? 'Facebook' : '';
  const description = [
    ...custom.map(([q, a]) => `${questionLabel(q)}: ${a}`),
    `Meta formular${formName ? ` „${formName}“` : ''}${platform ? ` · ${platform}` : ''}${lead.is_organic ? ' · bez reklame' : ''}`,
    ...(lead.ad_name ? [`Reklama: ${lead.ad_name}`] : []),
  ].join('\n');

  return {
    meta_lead_id: String(lead.id),
    name,
    phone: get('phone_number', 'phone'),
    email: get('email', 'work_email'),
    location,
    description,
    campaign: [lead.campaign_name, lead.ad_name].filter(Boolean).join(' · ') || formName || '',
    created_at: lead.created_time ? new Date(lead.created_time).toISOString() : new Date().toISOString(),
  };
}
