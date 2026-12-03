import { type Taxon } from '@/domain/taxon/Taxon';
import { Numeral } from '@/domain/Numeral';
import { TAXON_RANK_REQUIRING_NAME_IN_ITALIC } from '@/domain/taxon/TaxonRankItalic';

export interface RESTTaxon {
  id: string | number;
  sci_name: string;
  common_name: string;
  synonyms: string;
  n_desc: number;
  rank: string;
  zoom: number;
  lon: number;
  lat: number;
}

export function toTaxon(): (restTaxon: RESTTaxon) => Taxon {
  return function (restTaxon: RESTTaxon): Taxon {
    return {
      id: restTaxon.id.toString(),
      name: restTaxon.sci_name,
      nameInItalic: TAXON_RANK_REQUIRING_NAME_IN_ITALIC.includes(restTaxon.rank),
      commonName: restTaxon.common_name,
      rank: restTaxon.rank,
      synonyms: restTaxon.synonyms ? restTaxon.synonyms.split(', ').filter(Boolean) : [],
      zoomLevel: restTaxon.zoom,
      descendants: restTaxon.n_desc ? Numeral.of(restTaxon.n_desc) : Numeral.of(NaN),
      coordinates: [restTaxon.lon, restTaxon.lat],
    };
  };
}
