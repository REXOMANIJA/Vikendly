/**
 * Everything a house can have ("Šta kuća ima"), in display order and grouped for the
 * admin form. Labels live in locales/{sr,en}/common.json under "amenities".
 * Every id here must also exist in the `amenities` table (migration 0025).
 */
export type AmenityGroup = { id: string; label: string; ids: string[] };

export const AMENITY_GROUPS: AmenityGroup[] = [
  {
    id: 'basics',
    label: 'Osnovno',
    ids: ['wifi', 'tv', 'smart_tv', 'streaming', 'hot_water', 'towels', 'bed_linen', 'hair_dryer', 'iron', 'workspace', 'toiletries', 'wardrobe'],
  },
  {
    id: 'climate',
    label: 'Grejanje i klima',
    ids: ['heating', 'central_heating', 'floor_heating', 'ac', 'fireplace', 'wood_stove', 'firewood', 'fan'],
  },
  {
    id: 'kitchen',
    label: 'Kuhinja',
    ids: ['kitchen', 'kitchenette', 'fridge', 'freezer', 'stove', 'oven', 'microwave', 'dishwasher', 'coffee_machine', 'kettle', 'toaster', 'blender', 'cookware', 'dining_table', 'large_dining'],
  },
  {
    id: 'laundry',
    label: 'Pranje veša',
    ids: ['washer', 'dryer', 'drying_rack'],
  },
  {
    id: 'wellness',
    label: 'Bazen i wellness',
    ids: ['pool', 'heated_pool', 'indoor_pool', 'kids_pool', 'hot_tub', 'wood_hot_tub', 'sauna', 'steam_room', 'salt_room', 'massage_chair', 'gym'],
  },
  {
    id: 'outdoor',
    label: 'Dvorište',
    ids: ['terrace', 'balcony', 'garden', 'fenced_yard', 'gazebo', 'covered_area', 'outdoor_furniture', 'sun_loungers', 'hammock', 'outdoor_shower', 'fire_pit', 'outdoor_lighting'],
  },
  {
    id: 'grill',
    label: 'Roštilj i kuvanje napolju',
    ids: ['bbq', 'gas_grill', 'summer_kitchen', 'bread_oven', 'pizza_oven', 'cauldron', 'smokehouse', 'outdoor_sink'],
  },
  {
    id: 'fun',
    label: 'Zabava i igre',
    ids: ['sound_system', 'karaoke', 'projector', 'game_console', 'board_games', 'books', 'ping_pong', 'billiards', 'darts', 'foosball', 'card_table'],
  },
  {
    id: 'sport',
    label: 'Sport i aktivnosti',
    ids: ['sports_court', 'football_goal', 'basketball_hoop', 'badminton', 'bikes', 'kayaks', 'boat', 'fishing_gear', 'ski_storage', 'hiking_trails'],
  },
  {
    id: 'family',
    label: 'Za decu i porodice',
    ids: ['playground', 'trampoline', 'sandbox', 'toys', 'crib', 'high_chair', 'baby_bath', 'stair_gate'],
  },
  {
    id: 'location',
    label: 'Pogled i lokacija',
    ids: ['mountain_view', 'lake_view', 'river_view', 'forest_view', 'city_view', 'lake_access', 'river_access', 'beach_access', 'private_dock', 'near_ski', 'secluded', 'asphalt_road'],
  },
  {
    id: 'parking',
    label: 'Parking i pristup',
    ids: ['parking', 'covered_parking', 'garage', 'bus_parking', 'ev_charger', 'private_entrance', 'ground_floor', 'wheelchair', 'elevator'],
  },
  {
    id: 'safety',
    label: 'Sigurnost',
    ids: ['smoke_detector', 'co_detector', 'fire_extinguisher', 'first_aid', 'outdoor_cameras', 'alarm', 'safe', 'generator', 'water_tank'],
  },
  {
    id: 'farm',
    label: 'Seosko i domaće',
    ids: ['homemade_food', 'orchard', 'vegetable_garden', 'farm_animals', 'horse_riding', 'wine_cellar'],
  },
];

/** All ids in display order */
export const AMENITY_ORDER: string[] = AMENITY_GROUPS.flatMap((g) => g.ids);

const rank = new Map(AMENITY_ORDER.map((id, i) => [id, i]));

/** Sorts ids in catalogue order; unknown ids go last, in their original order. */
export function sortAmenities(ids: string[]): string[] {
  return [...ids].sort((a, b) => (rank.get(a) ?? 1e6) - (rank.get(b) ?? 1e6));
}

/**
 * Groups for the admin form, limited to ids that exist in the database (so the form works
 * before the migration runs). Ids in the database but not in the catalogue go to "Ostalo".
 */
export function amenityGroupsFor(dbIds: string[]): AmenityGroup[] {
  const inDb = new Set(dbIds);
  const groups = AMENITY_GROUPS.map((g) => ({ ...g, ids: g.ids.filter((id) => inDb.has(id)) })).filter((g) => g.ids.length > 0);
  const other = dbIds.filter((id) => !rank.has(id));
  if (other.length) groups.push({ id: 'other', label: 'Ostalo', ids: other });
  return groups;
}
