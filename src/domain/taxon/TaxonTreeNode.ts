export interface TaxonTreeNode {
  taxonid: string;
  taxonName: string;
  depth: number;
  descendants: TaxonTreeNode[];
}
