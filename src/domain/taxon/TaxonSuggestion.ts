export interface TaxonSuggestion {
  id: string;
  scientificName: string;
  commonName: string;
  nameInItalic: boolean;
  rank: string;
  synonyms: string[];
}
