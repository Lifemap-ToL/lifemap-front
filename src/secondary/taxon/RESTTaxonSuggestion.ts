import { TAXON_RANK_REQUIRING_NAME_IN_ITALIC } from '@/domain/taxon/TaxonRankItalic';
import { type TaxonSuggestion } from '@/domain/taxon/TaxonSuggestion';

export interface RESTTaxonSuggestion {
  id: string;
  sci_name: string;
  common_name: string;
  rank: string;
  synonyms: string;
}

export function toTaxonSuggestion(restTaxonSuggestion: RESTTaxonSuggestion): TaxonSuggestion {
  return {
    id: restTaxonSuggestion.id,
    scientificName: restTaxonSuggestion.sci_name,
    commonName: restTaxonSuggestion.common_name,
    nameInItalic: TAXON_RANK_REQUIRING_NAME_IN_ITALIC.includes(restTaxonSuggestion.rank),
    rank: restTaxonSuggestion.rank,
    synonyms: restTaxonSuggestion.synonyms.split(', ').filter(Boolean),
  };
}
