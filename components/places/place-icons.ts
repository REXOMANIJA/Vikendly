import {
  Bath,
  Bike,
  Binoculars,
  Car,
  Castle,
  Church,
  Droplets,
  Flashlight,
  Footprints,
  Landmark,
  Mountain,
  MountainSnow,
  Route,
  Sailboat,
  TentTree,
  Trees,
  Umbrella,
  WavesHorizontal,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { PlaceKind, TravelMode } from '@/lib/places';

/** One icon per kind of place (labels: locales "places.kinds") */
export const placeIcons: Record<PlaceKind, LucideIcon> = {
  viewpoint: Binoculars,
  peak: Mountain,
  river: WavesHorizontal,
  beach: Umbrella,
  lake: Sailboat,
  waterfall: Droplets,
  cave: Flashlight,
  canyon: Mountain,
  nature: Trees,
  monastery: Church,
  monument: Landmark,
  fortress: Castle,
  village: TentTree,
  spa: Bath,
  trail: Route,
  ski: MountainSnow,
};

export const travelIcons: Record<TravelMode, LucideIcon> = {
  walk: Footprints,
  bike: Bike,
  car: Car,
};
