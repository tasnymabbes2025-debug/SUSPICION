import type {
  ClueCategory,
  PublicCaseSummary,
  RoomId,
  SuspectId,
} from '../src/types.ts';

export const CANONICAL_SUSPECT_IDS: readonly SuspectId[] = Object.freeze([
  'adam',
  'sarah',
  'youssef',
  'lina',
  'daniel',
]);

export const CANONICAL_ROOMS: ReadonlyArray<{ id: RoomId; label: string }> = Object.freeze([
  { id: 'library', label: 'Library' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'garden', label: 'Garden' },
  { id: 'living_room', label: 'Living Room' },
]);

export interface CanonicalClueTemplate {
  category: ClueCategory;
  code: string;
  title: string;
  roomId: RoomId;
  room: string;
  isHiddenByDefault: boolean;
}

export const CANONICAL_CLUES: readonly CanonicalClueTemplate[] = Object.freeze([
  {
    category: 'fingerprints',
    code: 'EXH-01',
    title: 'Fingerprints',
    roomId: 'library',
    room: 'Library',
    isHiddenByDefault: false,
  },
  {
    category: 'threatening_letter',
    code: 'EXH-02',
    title: 'Threatening Letter',
    roomId: 'library',
    room: 'Library',
    isHiddenByDefault: false,
  },
  {
    category: 'suspicious_glass',
    code: 'EXH-03',
    title: 'Suspicious Glass',
    roomId: 'kitchen',
    room: 'Kitchen',
    isHiddenByDefault: false,
  },
  {
    category: 'broken_watch',
    code: 'EXH-04',
    title: 'Broken Watch',
    roomId: 'bedroom',
    room: 'Bedroom',
    isHiddenByDefault: false,
  },
  {
    category: 'footprints',
    code: 'CLU-05',
    title: 'Footprints',
    roomId: 'garden',
    room: 'Garden',
    isHiddenByDefault: true,
  },
  {
    category: 'unknown_key',
    code: 'CLU-06',
    title: 'Unknown Key',
    roomId: 'garden',
    room: 'Garden',
    isHiddenByDefault: true,
  },
  {
    category: 'torn_photograph',
    code: 'CLU-07',
    title: 'Torn Photograph',
    roomId: 'living_room',
    room: 'Living Room',
    isHiddenByDefault: true,
  },
  {
    category: 'secret_document',
    code: 'CLU-08',
    title: 'Secret Document',
    roomId: 'living_room',
    room: 'Living Room',
    isHiddenByDefault: true,
  },
]);

export interface SuspectProfile {
  id: SuspectId;
  name: string;
  role: string;
  age: number;
  wardNote: string;
  relationshipToVictim: string;
  personality: string;
  speechStyle: string;
  shoeDetail: string;
  personalHabit: string;
  secretArchetypes: string[];
  motiveArchetypes: string[];
  innocentAlibis: string[];
}

export const SUSPECT_PROFILES: Readonly<Record<SuspectId, SuspectProfile>> = Object.freeze({
  adam: {
    id: 'adam',
    name: 'Adam',
    role: 'Estate Lawyer & Executor',
    age: 41,
    wardNote: 'Drafted the latest codicil to Mr. Black’s Montclair Manor estate.',
    relationshipToVictim: 'Longtime legal advisor who grew deeply entangled in Mr. Black’s debts.',
    personality: 'Composed, clipped, rehearsed, turns sharply defensive when paperwork or deadlines are challenged.',
    speechStyle: 'Measured legal phrasing, controlled pauses, subtle slips when caught in a timeline mismatch.',
    shoeDetail: 'narrow Italian dress heel with a chipped left sole',
    personalHabit: 'carries a brass fountain pen and smells faintly of bitter espresso',
    secretArchetypes: [
      'quietly mortgaged two Montclair parcels without Mr. Black’s final signature',
      'concealed a threatened bar investigation linked to a trust transfer from 1982',
      'hid an unpaid gambling ledger inside the manor’s leather safe',
    ],
    motiveArchetypes: [
      'Mr. Black discovered embezzled trust funds and vowed to summon the prosecutor at dawn.',
      'Mr. Black planned to revoke Adam’s executorship and freeze his firm’s accounts at sunrise.',
      'Mr. Black threatened to turn over forged property deeds bearing Adam’s private seal.',
    ],
    innocentAlibis: [
      'Claims he remained in the Living Room reviewing land deeds by the hearth during the storm.',
      'Claims he stayed on the hall telephone trying to reach the county clerk until the line went dead.',
      'Claims he was sorting sealed envelopes beside the mahogany desk and never stepped near the Bedroom.',
    ],
  },
  sarah: {
    id: 'sarah',
    name: 'Sarah',
    role: 'Private Physician',
    age: 37,
    wardNote: 'Prescribed Mr. Black’s evening sleeping tonic and oversaw his health records.',
    relationshipToVictim: 'Trusted household doctor whose clinic relied on Mr. Black’s patronage.',
    personality: 'Coolly analytical, protective of her clinical reputation, speaks with surgical precision.',
    speechStyle: 'Calm clinical tone, exact observations about symptoms and timing, brittle edge when pressed about glassware.',
    shoeDetail: 'rubber-soled clinic loafer leaving faint tread bars',
    personalHabit: 'wears faint clove-scented antiseptic and keeps her hair pinned tightly',
    secretArchetypes: [
      'replaced a missing vial of sedative after an unlogged night call earlier this week',
      'continued practicing under a provisional suspension Mr. Black helped keep quiet',
      'discovered a hereditary chart error in Mr. Black’s earlier diagnosis and concealed it',
    ],
    motiveArchetypes: [
      'Mr. Black learned Sarah had been diverting controlled sedatives from the manor cabinet and threatened to report her board license.',
      'Mr. Black discovered a lethal dosage discrepancy in an earlier patient chart Sarah buried.',
      'Mr. Black prepared to withdraw funding from Sarah’s clinic and expose her unapproved trials.',
    ],
    innocentAlibis: [
      'Claims she stayed inside the Kitchen rinsing her medicine dropper and measuring warm herbal tea.',
      'Claims she checked Mr. Black’s pulse earlier in the evening and retired down the hall to read journals.',
      'Claims she was drying damp glassware beside the conservatory window when the rain worsened.',
    ],
  },
  youssef: {
    id: 'youssef',
    name: 'Youssef',
    role: 'Groundskeeper & Night Steward',
    age: 34,
    wardNote: 'Holds maintenance keys to the Garden gate, cellar, and side shutters.',
    relationshipToVictim: 'Loyal steward who maintained Montclair Manor for nine years and knew every hidden latch.',
    personality: 'Watchful, proud, plainspoken, quick to bristle when blamed for outsiders or estate neglect.',
    speechStyle: 'Grounded sensory language about mud, rain, iron gates, and footprints; quiet restraint under anger.',
    shoeDetail: 'heavy lugged garden boot caked in wet clay and gravel',
    personalHabit: 'hands stained with dark pine resin and damp soil',
    secretArchetypes: [
      'admitted a stranger through the back Garden hedge earlier to return a family heirloom',
      'borrowed manor funds to pay an urgent hospital debt without telling Mr. Black',
      'kept a spare cellar key after Mr. Black ordered the lower greenhouse locked',
    ],
    motiveArchetypes: [
      'Mr. Black caught Youssef removing archived family records from the cellar and threatened immediate arrest.',
      'Mr. Black refused to honor a decade-old deed promise and planned to evict Youssef’s family before morning.',
      'Mr. Black discovered Youssef secretly traded access to the east hedge and warned he would ruin him.',
    ],
    innocentAlibis: [
      'Claims he walked the lower Garden fence checking fallen branches until thunder cracked overhead.',
      'Claims he stayed in the tool shed oiling the wrought-iron gate hinge throughout the blackout.',
      'Claims he swept storm mud off the rear terrace and locked the shed before returning inside.',
    ],
  },
  lina: {
    id: 'lina',
    name: 'Lina',
    role: 'Archivist & Distant Niece',
    age: 29,
    wardNote: 'Invited to Montclair Manor to catalog Mr. Black’s private correspondence and photographs.',
    relationshipToVictim: 'Estranged niece searching for the truth about her late mother’s disappearance.',
    personality: 'Quietly intense, hyper-observant, sharp memory for faces, torn dates, and handwriting.',
    speechStyle: 'Soft, deliberate sentences loaded with memory and observation; calm defiance when accused.',
    shoeDetail: 'slim leather ankle boot with a crescent scuff near the toe',
    personalHabit: 'leaves faint graphite dust on paper corners and tucks old notes into her sleeve',
    secretArchetypes: [
      'secretly copied pages from Mr. Black’s locked correspondence box after midnight',
      'hid a torn portrait showing her mother standing beside Mr. Black the night she vanished',
      'met a private investigator outside the manor gates two evenings ago',
    ],
    motiveArchetypes: [
      'Mr. Black refused to surrender the secret document proving his role in concealing Lina’s mother’s fate.',
      'Mr. Black planned to burn the Library archives at dawn, erasing the last proof of Lina’s inheritance.',
      'Mr. Black learned Lina had already copied the concealed correspondence and threatened to confine her.',
    ],
    innocentAlibis: [
      'Claims she sat inside the Library cataloging damp letters beneath the green banker lamp.',
      'Claims she was sorting old family photographs by the Living Room fireplace when she heard glass break.',
      'Claims she stepped into the upper hallway only after hearing the Bedroom clock chime abruptly.',
    ],
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel',
    role: 'Business Partner & Houseguest',
    age: 48,
    wardNote: 'Arrived unexpectedly at dusk demanding a private meeting with Mr. Black.',
    relationshipToVictim: 'Former co-founder whose venture collapsed after Mr. Black withdrew his guarantee.',
    personality: 'Impatient, charismatic when relaxed, brittle and volatile when cornered about money or rage.',
    speechStyle: 'Direct, slightly theatrical, quick to redirect blame onto other houseguests.',
    shoeDetail: 'broad oxford shoe with a worn outer right rim',
    personalHabit: 'smells faintly of cedar smoke and taps a silver signet ring against glass',
    secretArchetypes: [
      'came to Montclair Manor carrying an unsigned buyout ultimatum hidden in his coat',
      'shouted at Mr. Black in the Kitchen earlier over a vanished shipment contract',
      'poured himself a stiff nightcap alone to calm his shaking hands before the storm hit',
    ],
    motiveArchetypes: [
      'Mr. Black prepared to dissolve their partnership at sunrise and hand over the ledger showing Daniel’s fraud.',
      'Mr. Black refused to return the collateral deeds holding Daniel’s failing company afloat.',
      'Mr. Black threatened to expose Daniel’s anonymous blackmail letters to the investors tomorrow.',
    ],
    innocentAlibis: [
      'Claims he paced the Living Room finishing a glass of bourbon while rain hammered the shutters.',
      'Claims he stepped out to the covered porch for cedar smoke and heard footsteps inside the Kitchen.',
      'Claims he remained in the hallway waiting for Mr. Black to finish a private meeting upstairs.',
    ],
  },
});

export function getCanonicalCaseSummary(): PublicCaseSummary[] {
  return [
    {
      id: 'montclair-manor',
      caseNumber: 'Montclair Dossier',
      title: 'Murder at Montclair Manor',
      location: 'Montclair Manor',
      year: 1984,
      summary:
        'Mr. Black was found dead inside Montclair Manor during a midnight storm. Each new playthrough generates a unique culprit, motive, and consistent configuration of all eight canonical clues across five rooms.',
    },
  ];
}
