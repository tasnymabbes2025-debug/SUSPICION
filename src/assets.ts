import type { SuspectId } from './types';

export const HERO_CORRIDOR_IMAGE = '/src/assets/images/hero_corridor_1797968266019.jpg';
export const EVIDENCE_DESK_IMAGE = '/src/assets/images/evidence_desk_1797968267420.jpg';

/**
 * Temporary Phase 1 placeholder mapping reusing baseline artwork.
 * Dedicated Montclair Manor portraits and room visuals are scheduled for Phase 6.
 */
export const SUSPECT_PORTRAITS: Partial<Record<SuspectId, string>> = {
  sarah: '/src/assets/images/suspect_vance_1797968265443.jpg',
  daniel: '/src/assets/images/suspect_pendelton_1797968266083.jpg',
  lina: '/src/assets/images/suspect_rostova_1797968266219.jpg',
};
