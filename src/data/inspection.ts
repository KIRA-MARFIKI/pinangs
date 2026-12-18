export interface InspectionSlide {
  id: string;
  label: string;
  caption: string;
  imageSrc: string;
  imageAlt: string;
  placeholderLabel: string;
  width: number;
  height: number;
}

export const INSPECTION_SLIDES: readonly InspectionSlide[] = [
  {
    id: 'cut-test',
    label: '100-Seed Cut Test',
    caption: '100-seed batch cut test verifying sound marbled endosperm ratio.',
    imageSrc: './images/qc-cut-test.webp',
    imageAlt: 'Macro photograph of 100-seed areca nut cut test inspection',
    placeholderLabel: '[REAL PHOTO REQUIRED: Cut Test]',
    width: 1400,
    height: 1050,
  },
  {
    id: 'moisture-check',
    label: 'Moisture Meter <= 5%',
    caption: 'Digital grain moisture verification below 5% prior to bagging.',
    imageSrc: './images/qc-moisture-check.webp',
    imageAlt: 'Digital moisture meter reading on dried export areca nuts',
    placeholderLabel: '[REAL PHOTO REQUIRED: Moisture Meter <= 5%]',
    width: 1400,
    height: 1050,
  },
  {
    id: 'packing-jute',
    label: 'Jute / PP Bag Packing',
    caption: 'Double-stitched 50 kg and 60 kg export jute and PP bags.',
    imageSrc: './images/qc-packing-jute.webp',
    imageAlt: 'Stacked jute and polypropylene export bags of dried areca nuts',
    placeholderLabel: '[REAL PHOTO REQUIRED: Jute/PP Bag Packing]',
    width: 1400,
    height: 1050,
  },
  {
    id: 'container-stuffing',
    label: 'Container Stuffing & Silica Gel',
    caption: '20ft FCL container stuffing with desiccant packs and moisture barrier.',
    imageSrc: './images/qc-container-stuffing.webp',
    imageAlt: '20-foot container stuffing with silica gel moisture protection',
    placeholderLabel: '[REAL PHOTO REQUIRED: Container Stuffing & Silica Gel]',
    width: 1400,
    height: 1050,
  },
];
