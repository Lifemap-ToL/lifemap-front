import { type TaxonRepository } from '@/domain/taxon/TaxonRepository';
import { type TaxonSuggestion } from '@/domain/taxon/TaxonSuggestion';
import { type RESTTaxonSuggestion, toTaxonSuggestion } from '@/secondary/taxon/RESTTaxonSuggestion';
import { type Taxon } from '@/domain/taxon/Taxon';
import { type RESTTaxon, toTaxon } from '@/secondary/taxon/RESTTaxon';
import { type Extent } from '@/domain/map/Extent';
import { type RESTTaxonAdditionalData } from '@/secondary/taxon/RESTTaxonAdditionalData';
import { Numeral } from '@/domain/Numeral';
import type { AxiosInstance } from 'axios';
import type { TaxonAdditionalData } from '@/domain/taxon/TaxonAdditionalData';
import { NotFound, NotFoundIds } from '@/domain/NotFound';
import type { WikidataCaller } from '@/secondary/wikidata/WikidataCaller';
import type { TaxonWikidataRecord } from '@/domain/taxon/TaxonWikidataRecord';
import { type RESTTaxonWikidataRecord, toTaxonWikidataRecord } from '@/secondary/taxon/RESTTaxonWikidataRecord';
import type { TaxonWikipediaPage } from '@/domain/taxon/TaxonWikipediaPage';
import { type RESTTaxonWikipediaPage, toTaxonWikipediaPage } from '@/secondary/taxon/RESTTaxonWikipediaPage';
import type { WikipediaPageSummary } from '@/domain/taxon/wikimedia/WikipediaPageSummary';
import type { RESTWikipediaPageSummary } from '@/secondary/taxon/wikimedia/RESTWikipediaPageSummary';
import { toPageSummary } from '@/secondary/taxon/wikimedia/RESTWikipediaPageSummary';
import { queryTaxonWikidataRecord, queryTaxonWikipediaPages } from '@/secondary/taxon/wikidata-query/WikidataQuery';
import type { TreeLocale } from '@/domain/tree/TreeLocale';

const ROOT: Taxon = {
  id: 'root',
  name: 'Root',
  nameInItalic: false,
  rank: '',
  zoomLevel: 7,
  descendants: Numeral.of(0),
  coordinates: [0, -4.226497] as [number, number],
};

const DEFAULT_TAXA_IDS_FIELDS = ['id', 'sci_name', 'synonyms', 'n_desc', 'zoom', 'lat', 'lon', 'rank', 'common_name'];
const DEFAULT_ADDI_IDS_FIELDS = ['id', 'n_genomes', 'age', 'ascend'];

type RESTSuggester<T> = T[];

type RESTResponse<T> = {
  items: T[];
};

function mergeUniq(array1: string[], array2: string[]): string[] {
  return [...array1, ...array2].filter((value, index, array) => array.indexOf(value) === index);
}

function mergeTaxonWikidataRecord(
  taxonWikidataRecord1: TaxonWikidataRecord,
  taxonWikidataRecord2: TaxonWikidataRecord
): TaxonWikidataRecord {
  return {
    iucnStatus: taxonWikidataRecord1.iucnStatus || taxonWikidataRecord2.iucnStatus,
    iucnIds: mergeUniq(taxonWikidataRecord1.iucnIds, taxonWikidataRecord2.iucnIds),
    gbifIds: mergeUniq(taxonWikidataRecord1.gbifIds, taxonWikidataRecord2.gbifIds),
    inaturalistIds: mergeUniq(taxonWikidataRecord1.inaturalistIds, taxonWikidataRecord2.inaturalistIds),
    openTreeOfLifeIds: mergeUniq(taxonWikidataRecord1.openTreeOfLifeIds, taxonWikidataRecord2.openTreeOfLifeIds),
    catalogueOfLifeIds: mergeUniq(taxonWikidataRecord1.catalogueOfLifeIds, taxonWikidataRecord2.catalogueOfLifeIds),
    wormsIds: mergeUniq(taxonWikidataRecord1.wormsIds, taxonWikidataRecord2.wormsIds),
    taxRefIds: mergeUniq(taxonWikidataRecord1.taxRefIds, taxonWikidataRecord2.taxRefIds),
  };
}

function taxonWikipediaPagesReducer(
  accumulator: Record<string, TaxonWikipediaPage>,
  taxonWikipediaPage: TaxonWikipediaPage
): Record<string, TaxonWikipediaPage> {
  return { ...accumulator, [taxonWikipediaPage.lang]: taxonWikipediaPage };
}

function filterTaxonWikipediaPages(taxonWikipediaPages: TaxonWikipediaPage[]): TaxonWikipediaPage[] {
  const pageURLsByLang = taxonWikipediaPages.reduce(taxonWikipediaPagesReducer, {});
  return Object.keys(pageURLsByLang).map(key => pageURLsByLang[key]);
}

function taxonWikipediaPagesSorter(taxonWikipediaPage1: TaxonWikipediaPage, taxonWikipediaPage2: TaxonWikipediaPage): number {
  return taxonWikipediaPage1.lang.localeCompare(taxonWikipediaPage2.lang);
}

export class RESTTaxonRepository implements TaxonRepository {
  constructor(private axiosInstance: AxiosInstance, private wikidataCaller: WikidataCaller) {}

  public async listAncestors(ids: string[]): Promise<string[][]> {
    const toAncestry = (restAncestries: RESTTaxonAdditionalData[]) => (id: string) =>
      id === '0'
        ? ['0']
        : [id.toString(), ...restAncestries.find(restAncestry => restAncestry.id === id)!.ascend.map((d: number) => d.toString())];

    const url = '/v1/additional/ncbi/ids/';

    const items = await this.axiosInstance
      .post<RESTResponse<RESTTaxonAdditionalData>>(url, { id: ids, field: ['id', 'ascend'] })
      .then(response => response.data.items);

    // Check if some taxids have not been found
    const foundTaxids = items.map((d: RESTTaxonAdditionalData) => d.id);
    let notFoundTaxids = ids.filter(d => !foundTaxids.includes(d));
    // taxid 0 is used for the root element
    notFoundTaxids = notFoundTaxids.filter(d => d != '0');

    if (notFoundTaxids.length > 0) {
      throw new NotFoundIds('Some taxonomy ids have not been found', notFoundTaxids);
    }

    return ids.map(toAncestry(items));
  }

  public async findById(id: string, lang: TreeLocale, fields?: string[]): Promise<Taxon> {
    fields = fields ?? DEFAULT_TAXA_IDS_FIELDS;
    const url = '/v1/taxa/ncbi/ids/';
    return this.axiosInstance
      .post<RESTResponse<RESTTaxon>>(url, { id: [id], lang: lang, field: fields })
      .then(response => toTaxon()(response.data.items[0]));
  }

  public async listByIds(ids: string[], lang: TreeLocale, fields?: string[]): Promise<Taxon[]> {
    fields = fields ?? DEFAULT_TAXA_IDS_FIELDS;
    const url = '/v1/taxa/ncbi/ids/';
    return this.axiosInstance
      .post<RESTResponse<RESTTaxon>>(url, { id: ids, lang: lang, field: fields })
      .then(response => response.data.items.map(toTaxon()))
      .then(taxa => taxa.sort((taxon1, taxon2) => (ids.indexOf(taxon1.id) < ids.indexOf(taxon2.id) ? -1 : 1)))
      .then(taxa => {
        if (ids.includes('0')) {
          taxa.splice(ids.indexOf('0'), 0, { ...ROOT });
        }
        return taxa;
      });
  }

  public async findSequencedGenomes(id: string): Promise<Numeral> {
    const url = `/v1/additional/ncbi/ids/?id=${id}&field=n_genomes`;

    return this.axiosInstance
      .get<RESTResponse<RESTTaxonAdditionalData>>(url)
      .then(response => response.data.items)
      .then(docs => Numeral.of(docs[0].n_genomes));
  }

  public async findTaxonAdditionalData(id: string, fields?: string[]): Promise<TaxonAdditionalData> {
    fields = fields ?? DEFAULT_ADDI_IDS_FIELDS;

    const url = '/v1/additional/ncbi/ids/';
    return this.axiosInstance
      .post<RESTResponse<RESTTaxonAdditionalData>>(url, { id: [id], field: fields })
      .then(response => response.data.items)
      .then(docs => ({
        sequencedGenomes: Numeral.of(docs[0].n_genomes),
        age: docs[0].age ? Numeral.of(docs[0].age) : undefined,
      }));
  }

  public async findTaxonWikidataRecord(id: string): Promise<TaxonWikidataRecord> {
    return this.wikidataCaller.get<RESTTaxonWikidataRecord>(queryTaxonWikidataRecord(id)).then(restTaxonWikidataRecords => {
      const records = restTaxonWikidataRecords.map(toTaxonWikidataRecord);
      const reduced =
        records.length > 0 ? records.reduce(mergeTaxonWikidataRecord) : toTaxonWikidataRecord({ ncbi: { value: id.toString() } });
      return reduced;
    });
  }

  public async findTaxonWikipediaPages(id: string): Promise<TaxonWikipediaPage[]> {
    return this.wikidataCaller
      .get<RESTTaxonWikipediaPage>(queryTaxonWikipediaPages(id))
      .then(restTaxonWikipediaPages => restTaxonWikipediaPages.map(toTaxonWikipediaPage))
      .then(taxonWikipediaPages => filterTaxonWikipediaPages(taxonWikipediaPages))
      .then(taxonWikipediaPages => taxonWikipediaPages.sort(taxonWikipediaPagesSorter));
  }

  public async findTaxonWikipediaPageSummary(url: string): Promise<WikipediaPageSummary> {
    const [, lang, title] = url.match(/^https:\/\/(.+)\.wikipedia.org\/wiki\/(.+)$/)!;
    const wikipediaAPIURL = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${title}`;

    return this.axiosInstance
      .get<RESTWikipediaPageSummary>(wikipediaAPIURL)
      .then(response => toPageSummary(response.data))
      .catch(() => {
        throw new NotFound(`resource at ${url} not found`);
      });
  }

  private async listFullySequencedGenomes(ids: string[]): Promise<number[]> {
    const toFullySequencedGenomes = (restTaxonAdditionalData: RESTTaxonAdditionalData[]) => (id: string) =>
      id.toString() === '0' ? 0 : restTaxonAdditionalData.find(restTaxonAdditional => restTaxonAdditional.id.toString() === id)!.n_genomes;

    const url = '/v1/additional/ncbi/ids/';

    return this.axiosInstance
      .post<RESTResponse<RESTTaxonAdditionalData>>(url, { id: ids })
      .then(response => response.data.items)
      .then(items => ids.map(toFullySequencedGenomes(items)));
  }

  public listForExtent(maxZoom: number, extent: Extent, lang: TreeLocale, loadFullySequencedGenomes = false): Promise<Taxon[]> {
    const url = `/v1/taxa/ncbi/extent/?zoom_min=0&zoom_max=${maxZoom}&x_min=${extent[0]}&x_max=${extent[2]}&y_min=${extent[1]}&y_max=${extent[3]}&limit=1000`;

    const listTaxa = (): Promise<Taxon[]> =>
      this.axiosInstance
        .get<RESTResponse<RESTTaxon>>(url)
        .then(response => {
          return response.data.items.map(toTaxon());
        })
        .catch(() => {
          throw new NotFound(`resource at ${url} not found`);
        });

    const listTaxaWithFullySequencedGenomes = (): Promise<Taxon[]> =>
      listTaxa()
        .then(taxa => Promise.all([Promise.resolve(taxa), this.listFullySequencedGenomes(taxa.map(taxon => taxon.id))]))
        .then(([taxa, fullySequencedGenomes]) =>
          taxa.map((taxon, index) => ({
            ...taxon,
            sequencedGenomes: Numeral.of(fullySequencedGenomes[index]),
          }))
        );

    return loadFullySequencedGenomes ? listTaxaWithFullySequencedGenomes() : listTaxa();
  }

  public async listSuggestion(search: string, lang: TreeLocale): Promise<TaxonSuggestion[]> {
    const url = `/v1/suggest/ncbi/${lang}/?search=${search}&remove_markup=true`;
    return this.axiosInstance.get<RESTSuggester<RESTTaxonSuggestion>>(url).then(response => response.data.map(toTaxonSuggestion));
  }
}
