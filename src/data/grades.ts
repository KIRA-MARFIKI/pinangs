export type GradeId = 'split-85' | 'split-95' | 'whole-dried';

export interface GradeSpec {
  hsCode: string;
  moistureContent: string;
  cutQuality: string;
  defectTolerance: string;
  packaging: string;
  loadability: string;
  incoterms: string;
  payment: string;
  documents: string;
}

export interface ArecaGrade {
  id: GradeId;
  shortLabel: string;
  title: string;
  watermark: string;
  imageSrc: string;
  imageAlt: string;
  placeholderLabel: string;
  imageWidth: number;
  imageHeight: number;
  heroFacts: {
    moistureLimit: string;
    goodCutRatio: string;
    packingUnit: string;
  };
  specs: GradeSpec;
}

export const GRADES: readonly ArecaGrade[] = [
  {
    id: 'split-85',
    shortLabel: 'Split 80-85%',
    title: 'Split 80-85%',
    watermark: '85%',
    imageSrc: './images/hero-split-85.webp',
    imageAlt: 'Isolated Indonesian dried split areca nuts graded at 80-85 percent good cut',
    placeholderLabel: '[REAL PHOTO REQUIRED: Isolated Split 85%]',
    imageWidth: 1600,
    imageHeight: 900,
    heroFacts: {
      moistureLimit: 'Max 5%',
      goodCutRatio: '80-85% Good Cut',
      packingUnit: '50 kg / 60 kg Jute or PP Bag',
    },
    specs: {
      hsCode: '0802.80.00',
      moistureContent: 'Max 5%',
      cutQuality: '80-85% Good Cut (Half Split, Sun & Mechanical Dried)',
      defectTolerance: 'Max 15-20% Blemish, Dark Cut, or Minor Crack',
      packaging: '50 kg / 60 kg Jute or PP Bag',
      loadability: '18 MT / 20ft FCL',
      incoterms: 'FOB / CIF',
      payment: 'T/T DP 30-50% or Irrevocable L/C at Sight',
      documents: 'Phytosanitary, COO Form AI/IP, Fumigation',
    },
  },
  {
    id: 'split-95',
    shortLabel: 'Split 90-95%',
    title: 'Split 90-95%',
    watermark: '95%',
    imageSrc: './images/hero-split-95.webp',
    imageAlt: 'Isolated Indonesian dried split areca nuts graded at 90-95 percent good cut',
    placeholderLabel: '[REAL PHOTO REQUIRED: Isolated Split 95%]',
    imageWidth: 1600,
    imageHeight: 900,
    heroFacts: {
      moistureLimit: 'Max 5%',
      goodCutRatio: '90-95% Good Cut',
      packingUnit: '50 kg / 60 kg Jute or PP Bag',
    },
    specs: {
      hsCode: '0802.80.00',
      moistureContent: 'Max 5%',
      cutQuality: '90-95% Good Cut (Hand-Selected Uniform Split)',
      defectTolerance: 'Max 5-10% Blemish or Discolored Kernel',
      packaging: '50 kg / 60 kg Jute or PP Bag',
      loadability: '18 MT / 20ft FCL',
      incoterms: 'FOB / CIF',
      payment: 'T/T DP 30-50% or Irrevocable L/C at Sight',
      documents: 'Phytosanitary, COO Form AI/IP, Fumigation',
    },
  },
  {
    id: 'whole-dried',
    shortLabel: 'Whole Dried',
    title: 'Whole Dried',
    watermark: '0802.80',
    imageSrc: './images/hero-whole-dried.webp',
    imageAlt: 'Isolated Indonesian whole dried areca nuts graded for export',
    placeholderLabel: '[REAL PHOTO REQUIRED: Isolated Whole Dried]',
    imageWidth: 1600,
    imageHeight: 900,
    heroFacts: {
      moistureLimit: 'Max 5%',
      goodCutRatio: 'Whole Unsplit Sound Kernel',
      packingUnit: '50 kg / 60 kg Jute or PP Bag',
    },
    specs: {
      hsCode: '0802.80.00',
      moistureContent: 'Max 5%',
      cutQuality: 'Whole Dried Unsplit (85-90% Sound Interior on Cut Test)',
      defectTolerance: 'Max 5% Shrivelled, Broken, or Foreign Matter < 0.5%',
      packaging: '50 kg / 60 kg Jute or PP Bag',
      loadability: '18 MT / 20ft FCL',
      incoterms: 'FOB / CIF',
      payment: 'T/T DP 30-50% or Irrevocable L/C at Sight',
      documents: 'Phytosanitary, COO Form AI/IP, Fumigation',
    },
  },
];

export const ORDER_TYPES = [
  '1-2 kg Sample',
  'Trial Shipment',
  '1x20ft Container (18 MT)',
] as const;

export function getGradeById(id: GradeId): ArecaGrade {
  return GRADES.find((grade) => grade.id === id) ?? GRADES[0];
}
