import {
  GetThemePrimaryColor,
  GetThemeSecondaryColor,
  GetThemeNeutralColor0,
  GetThemeNeutralColor1,
  GetThemeNeutralColor2,
  GetThemeNeutralColor3,
  GetThemeNeutralColor4,
  GetFont1,
} from '../themes';
// import {CSSResult, css} from 'lit-element';

function setCssVariable(element: HTMLElement, key: string, val: string) {
  element.style.setProperty(key, val);
}

let CSS_PROPS_APPLIED = false;
export function InitRootCssProps(element: HTMLElement, useExistingCssProps = true) {
  //TODO:r css variables can be declared outside shadow dom and only once
  //no need to redefine them again and again
  CSS_PROPS_APPLIED = CSS_PROPS_APPLIED && useExistingCssProps;

  if (!CSS_PROPS_APPLIED) {
    setCssVariable(element, '--lxp-ff', GetFont1());
    setCssVariable(element, '--lxp-pc', GetThemePrimaryColor());
    setCssVariable(element, '--lxp-sc', GetThemeSecondaryColor());
    setCssVariable(element, '--lxp-nc0', GetThemeNeutralColor0());
    setCssVariable(element, '--lxp-nc1', GetThemeNeutralColor1());
    setCssVariable(element, '--lxp-nc2', GetThemeNeutralColor2());
    setCssVariable(element, '--lxp-nc3', GetThemeNeutralColor3());
    setCssVariable(element, '--lxp-nc4', GetThemeNeutralColor4());
    // AddStyleToHead(GetRootCommonComponentCSS().cssText, 'root');
    CSS_PROPS_APPLIED = true;
  }
}

// export function GetRootCommonComponentCSS(): CSSResult {
//   return css`
//     * {
//       font-family: var(--lxp-ff) !important;
//     }

//     .primelxp-sr-only {
//       position: absolute;
//       width: 1px;
//       height: 1px;
//       padding: 0;
//       margin: -1px;
//       overflow: hidden;
//       clip: rect(0, 0, 0, 0);
//       border: 0;
//     }
//   `;
// }

export function AddStyleToHead(styleContent: string | undefined, styleId: string) {
  if (styleContent) {
    const styleEl = document.createElement('style');
    styleEl.textContent = styleContent;
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }
}
