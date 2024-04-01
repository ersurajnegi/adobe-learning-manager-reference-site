// import { LitElement, property, PropertyValues, CSSResult } from 'lit-element';
// import { Widget, Dimensions, PrimeEvent } from '../common';
// import { GetCustomElement, GetPrimeWindow, IsFlexibleWidth } from '../windowWrapper';
// import { PrimeDispatchEvent } from './EventHandlingBase';
// import { fixWidgetAttributes } from '../utils';
// import { InitRootCssProps, GetRootCommonComponentCSS, AddStyleToHead } from './PrimeBaseUtils';
// import { GetComponentOverideCssText, GetComponentOverideCssResult } from '../themes';

export const TEMP_CARD_WIDTH_INCLUDING_PADDING = 300; //TODO:r 300 is the hack
export const DEFAULT_MAX_CARDS = 5;
const LEFT_RIGHT_PADDING = 5;
const DEFAULT_WIDGET_PROP = 'widget';
// export abstract class PrimeComponentBase extends LitElement {
//   @property({ type: Object }) public widget!: Widget; //should be same as DEFAULT_WIDGET_PROP

//   private initDone_lxpv = false;
//   private isWidget_lxpv = true; //If its not a widget, it means its a simple component
//   private static globalStyleInitMap_lxpv: Record<string, boolean> = {};
//   constructor(isWidget = true) {
//     super();
//     this.isWidget_lxpv = isWidget;
//   }

//   protected initialize(): void {
//     super.initialize();

//     const staticClass = this.constructor as typeof PrimeComponentBase;
//     const componentName = staticClass.getName();
//     if (
//       !staticClass.hasShadowDom_lxpv &&
//       !PrimeComponentBase.globalStyleInitMap_lxpv[componentName]
//     ) {
//       PrimeComponentBase.globalStyleInitMap_lxpv[componentName] = true;
//       const allStaticStyles = staticClass.styles;
//       const styleContent = allStaticStyles
//         .map(cssResult => {
//           return cssResult.cssText;
//         })
//         .reduce((prevVal, curVal) => {
//           return prevVal + curVal;
//         }, '');
//       AddStyleToHead(styleContent, componentName);
//       GetComponentOverideCssText(componentName).forEach((el, idx) =>
//         AddStyleToHead(el, componentName + '-override' + idx)
//       );
//     }
//   }

//   protected createRenderRoot(): Element | ShadowRoot {
//     const staticClass = this.constructor as typeof PrimeComponentBase;
//     return staticClass.hasShadowDom_lxpv ? super.createRenderRoot() : this;
//   }

//   protected shouldUpdate(changedProperties: PropertyValues): boolean {
//     //let oldVal = changedProperties.get('widget');
//     if (!this.initDone_lxpv) {
//       changedProperties.forEach((_oldval: any, propName: any) => {
//         //console.log(`${propName} changed. oldValue: ${_oldval}`);
//         if (_oldval == undefined) {
//           if (this.isInit(propName)) {
//             //console.log("calling init", this.widget);
//             if (this.isWidget_lxpv) {
//               fixWidgetAttributes(this.widget.attributes);
//             }
//             this.initDone_lxpv = true;
//             this.onInit();
//             if (this.isWidget_lxpv) {
//               //force a proper rerender so that dimensions are sent to parent correctly
//               if (this.widget.layoutAttributes && this.widget.layoutAttributes.isRoot) {
//                 PrimeDispatchEvent(this, PrimeEvent.FORCE_RELAYOUT, false);
//               }
//             }
//           }
//           this.onResizeInternal_lxpv();
//         }
//       });
//     }
//     return true;
//   }

//   protected isInit(propName: string): boolean {
//     return propName == DEFAULT_WIDGET_PROP;
//   }

//   public static get styles(): CSSResult[] {
//     const componentName = this.getName();

//     const childStyles = this.staticStyles();
//     const retval = [...childStyles];
//     if (this.hasShadowDom_lxpv) {
//       retval.push(GetRootCommonComponentCSS());
//       retval.push(...GetComponentOverideCssResult(componentName));
//     }
//     return retval;
//   }

//   public connectedCallback(useExistingCssProps = true): void {
//     super.connectedCallback();
//     InitRootCssProps(this, useExistingCssProps);
//     const componentClass = this.getCEClass();
//     if (componentClass) {
//       this.classList.add(componentClass);
//     }
//   }

//   protected static staticStyles(): CSSResult[] {
//     return [];
//   }

//   public propertyUpdated(): void {
//     this.onResizeInternal_lxpv();
//   }

//   private onResizeInternal_lxpv(): void {
//     if (this.initDone_lxpv) {
//       this.onResizeInternal();
//       this.requestUpdate();
//     }
//   }

//   protected abstract onInit(): void;

//   // eslint-disable-next-line @typescript-eslint/no-empty-function
//   protected onResizeInternal(): void { }

//   protected rootDoc(): DocumentOrShadowRoot {
//     return this.shadowRoot != null ? this.shadowRoot : this.ownerDocument;
//   }
//   protected getActiveElement() {
//     return this.rootDoc().activeElement;
//   }
//   protected root(): HTMLElement {
//     return this.shadowRoot != null ? <any>this.shadowRoot : this;
//   }
//   protected root$(query: string): HTMLElement {
//     const shadowRoot = this.shadowRoot != null ? this.shadowRoot : this;
//     return <HTMLElement>shadowRoot.querySelector(query);
//   }
//   protected root$All(query: string): NodeListOf<Element> {
//     const shadowRoot = this.shadowRoot != null ? this.shadowRoot : this;
//     return <any>shadowRoot.querySelectorAll(query);
//   }
//   private static get hasShadowDom_lxpv(): boolean {
//     //return false;
//     return this.hasShadowDom;
//   }
//   protected static get hasShadowDom(): boolean {
//     return true;
//   }
//   protected static getName(): string {
//     throw new Error('unimplemented getName');
//   }
//   protected getCEClass(): string {
//     return '';
//   }

//   public focusFirstFocusableElement(_widgetRef?: string) {
//     _widgetRef;
//     const focusableElements = this.root$All(
//       '[tabindex="0"], a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])'
//     );
//     if (focusableElements) {
//       const focusableElementsList = Array.prototype.slice.call(focusableElements);
//       const firstFocusableElement = focusableElementsList[0];
//       firstFocusableElement.focus();
//       firstFocusableElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
//     }
//   }

//   private lastKnownAvailableWidth_lxpv = 0;
//   private lastKnownMaxCardsPossible_lxpv = 0;
//   //This will be called in only one case - when this is the root element
//   //For other cases, layout will take care of it
//   public onResize(force?: boolean): Dimensions {
//     //widget.layoutAttributes.isRoot --> will be set to true
//     if (!this.isWidget_lxpv) return <any>null;

//     const innerWidth = GetPrimeWindow().innerWidth;
//     const availableWidth = innerWidth - 2 * LEFT_RIGHT_PADDING;

//     if (this.lastKnownAvailableWidth_lxpv == availableWidth && !force) {
//       return {
//         width:
//           this.lastKnownMaxCardsPossible_lxpv * TEMP_CARD_WIDTH_INCLUDING_PADDING +
//           2 * LEFT_RIGHT_PADDING,
//       }; //nothing to do
//     }

//     const isFlexyWidth = IsFlexibleWidth();
//     const customEl = GetCustomElement(this.widget.widgetRef);
//     const minCards = customEl.minCards();
//     const maxCards = customEl.maxCards() == -1 ? DEFAULT_MAX_CARDS : customEl.maxCards();

//     let maxCardsPossiblePerRow = Math.floor(availableWidth / TEMP_CARD_WIDTH_INCLUDING_PADDING);
//     if (maxCardsPossiblePerRow > maxCards) {
//       maxCardsPossiblePerRow = maxCards;
//     } else if (maxCardsPossiblePerRow < minCards) {
//       maxCardsPossiblePerRow = minCards;
//     }

//     const widgetWidth = maxCardsPossiblePerRow * TEMP_CARD_WIDTH_INCLUDING_PADDING;
//     const leftPadding = LEFT_RIGHT_PADDING;
//     //layout attributes
//     this.widget.attributes!.numCards = maxCardsPossiblePerRow; //always responsive
//     this.widget.layoutAttributes!.width = widgetWidth;
//     this.widget.layoutAttributes!.isFullRow = true;
//     this.widget.layoutAttributes!.flexibleWidth = customEl.isFullRow();

//     this.style.paddingLeft = `${leftPadding}px`;
//     this.style.paddingRight = `${leftPadding}px`;
//     this.style.display = 'inline-block';

//     this.lastKnownAvailableWidth_lxpv = availableWidth;
//     this.lastKnownMaxCardsPossible_lxpv = maxCardsPossiblePerRow;
//     this.propertyUpdated();

//     if (!isFlexyWidth) {
//       document.body.style.overflowX = 'hidden';
//     }

//     return {
//       width:
//         this.lastKnownMaxCardsPossible_lxpv * TEMP_CARD_WIDTH_INCLUDING_PADDING +
//         2 * LEFT_RIGHT_PADDING,
//     };
//   }
// }
export { }