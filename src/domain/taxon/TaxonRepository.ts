import type { TaxonSuggestion } from '@/domain/taxon/TaxonSuggestion';
import type { Taxon } from '@/domain/taxon/Taxon';
import type { Extent } from '@/domain/map/Extent';
import type { Numeral } from '@/domain/Numeral';
import type { TaxonAdditionalData } from '@/domain/taxon/TaxonAdditionalData';
import type { TaxonWikidataRecord } from '@/domain/taxon/TaxonWikidataRecord';
import type { TaxonWikipediaPage } from '@/domain/taxon/TaxonWikipediaPage';
import type { WikipediaPageSummary } from '@/domain/taxon/wikimedia/WikipediaPageSummary';
import type { TreeLocale } from '@/domain/tree/TreeLocale';

export interface TaxonRepository {
  listAncestors(ids: string[]): Promise<string[][]>;
  listByIds(ids: string[], lang: TreeLocale): Promise<Taxon[]>;
  findById(id: string, lang: TreeLocale): Promise<Taxon>;
  findTaxonAdditionalData(id: string): Promise<TaxonAdditionalData>;
  findTaxonWikidataRecord(id: string): Promise<TaxonWikidataRecord>;
  findTaxonWikipediaPages(id: string): Promise<TaxonWikipediaPage[]>;
  findTaxonWikipediaPageSummary(url: string): Promise<WikipediaPageSummary>;
  findSequencedGenomes(id: string): Promise<Numeral>;
  listForExtent(maxZoom: number, extent: Extent, lang: TreeLocale, loadSequencedGenomes?: boolean): Promise<Taxon[]>;
  listSuggestion(search: string, lang: TreeLocale): Promise<TaxonSuggestion[]>;
}
