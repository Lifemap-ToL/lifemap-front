import { Component, Inject, Prop, Vue, Watch } from 'vue-facing-decorator';
import { TaxonAutocompleteVue } from '@/primary/tree/taxon/taxon-autcomplete';
import { type Taxon } from '@/domain/taxon/Taxon';

const MOBILE_MAX_WIDTH = 650;

@Component({ components: { TaxonAutocompleteVue }, emits: ['change'] })
export default class AncestorFormComponent extends Vue {
  @Prop({ type: Array, required: false })
  value?: Taxon[];

  @Inject()
  globalWindow!: () => Window & typeof globalThis;

  ancestorRouteStartTaxonid?: number;
  ancestorRouteEndTaxonid?: number;

  created() {
    this.updateAncestorRouteExtremes();
  }

  private mobile() {
    return this.globalWindow().document.body.clientWidth < MOBILE_MAX_WIDTH;
  }

  selectAncestorRouteStartTaxon(taxonid: number) {
    this.ancestorRouteStartTaxonid = taxonid;
    this.notify();
  }

  selectAncestorRouteEndTaxon(taxonid: number) {
    this.ancestorRouteEndTaxonid = taxonid;
    this.notify();
  }

  private notify() {
    if (this.ancestorRouteStartTaxonid !== undefined && this.ancestorRouteEndTaxonid !== undefined) {
      this.$router.push({
        name: this.$router.currentRoute.value.name!,
        query: {
          ...this.$router.currentRoute.value.query,
          ...(this.mobile() ? { tool: undefined } : {}),
          ancestor: `${this.ancestorRouteStartTaxonid},${this.ancestorRouteEndTaxonid}`,
        },
      });
    }
  }

  private updateAncestorRouteExtremes() {
    this.ancestorRouteStartTaxonid = this.value![0] ? this.value![0].id : undefined;
    this.ancestorRouteEndTaxonid = this.value![1] ? this.value![1].id : undefined;
  }

  @Watch('value')
  valueWatcher() {
    this.updateAncestorRouteExtremes();
  }
}
