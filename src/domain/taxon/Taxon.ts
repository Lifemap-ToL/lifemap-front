import type { Numeral } from '@/domain/Numeral';
import type { TaxonAdditionalData } from '@/domain/taxon/TaxonAdditionalData';

export type Taxon = TaxonCore & Partial<TaxonAdditionalData>;

interface TaxonCore {
  id: string;
  name: string;
  nameInItalic: boolean;
  commonName?: string;
  rank: string;
  synonyms?: string[];
  zoomLevel: number;
  descendants?: Numeral;
  coordinates: [number, number];
}
