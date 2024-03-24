import { GetPrimeObj, GetPrimeContentsHostName, GetPrimeAccount } from './windowWrapper';
import { IThemeData, CustomCardLayout, CardProperties } from './common';
// import { AddStyleToHead } from '../base/PrimeBaseUtils';
// import { CSSResult, unsafeCSS } from 'lit-element';
import { AddToArrIfDefined, GetTrimmedValues } from './utils';
import { AddStyleToHead } from './base/PrimeBaseUtils';
import { CARD_LOADING_SVG, CUSTOM_CARD_LOADING_SVG } from '../inline_svg';
import { getALMAccount, getALMConfig } from "../global";

interface PrimeThemeData {
  id: string;
  name: string;
  url: string;
  className: string;
  brandColor: string;
  sidebarIconColor: string;
  sidebarColor: string;
  widgetPrimaryColor: string;
}

interface PrimeTheme {
  tileColors_lxpv: Array<string>;
  primaryColor_lxpv: string;
  secondaryColor_lxpv: string;
  neutralColors_lxpv: Array<string>;
  themeOverrides_lxpv: IThemeData;
  primeThemeColors_lxpv: PrimeThemeColors;
  isVividTheme_lxpv: boolean;
}

interface PrimeThemeColors {
  backgroundColor: string;
  color: string;
  subtleText: string;
  textAreaBorder: string;
  textAreaBackground: string;
}

export function GetFont1(): string {
  return theme.themeOverrides_lxpv.fontNames;
}
export function GetThemePrimaryColor(): string {
  return theme.primaryColor_lxpv;
}
export function GetThemeSecondaryColor(): string {
  return theme.secondaryColor_lxpv;
}
export function GetThemeTileColors(): string[] {
  return theme.tileColors_lxpv;
}
export function GetThemeNeutralColors(): string[] {
  return theme.neutralColors_lxpv;
}
export function GetThemeNeutralColor0(): string {
  return theme.neutralColors_lxpv[0];
}
export function GetThemeNeutralColor1(): string {
  return theme.neutralColors_lxpv[1];
}
export function GetThemeNeutralColor2(): string {
  return theme.neutralColors_lxpv[2];
}
export function GetThemeNeutralColor3(): string {
  return theme.neutralColors_lxpv[3];
}
export function GetThemeNeutralColor4(): string {
  return theme.neutralColors_lxpv[4];
}
async function GetDefaultTileImage(idx: number): Promise<string> {
  const acc = await getALMAccount();
  if (acc) {
    return acc.enableCardIcons
      ? GetPrimeContentsHostName() +
          `/public/images/default_card_icons/${idx}.svg`
      : "";
  }
  return "";
}
export function GetPrimeThemeColors(): PrimeThemeColors {
  return theme.primeThemeColors_lxpv;
}

export function isVividTheme(): boolean {
  return theme.isVividTheme_lxpv;
}

const themesMap: { [key: string]: Array<string> } = {
  Autumn: [
    '#cc7a7a',
        '#e8c367',
        '#e0a168',
        '#f29b5f',
        '#cca691',
        '#e2b788',
        '#da9084',
        '#dd756b',
        '#d89b8f',
        '#f2ab6a',
        '#e6bfbf',
        '#a58499',
  ],
  Carnival: [
    '#19277c',
        '#2d9bd8',
        '#2ccddd',
        '#6fce98',
        '#e55c5c',
        '#756dbf',
        '#f29e57',
        '#a8548c',
        '#66aa9d',
        '#9c65b8',
        '#57caf2',
        '#f9c94f',
  ],
  'Prime Default': [
    '#455d88',
        '#bdb4b4',
        '#4d728f',
        '#787c80',
        '#859072',
        '#84767e',
        '#6aa0aa',
        '#a2988f',
        '#7390a5',
        '#65747b',
        '#487789',
        '#bfa47a',
  ],
  Pebbles: [
    '#626b99',
        '#7aabcc',
        '#8fc6cc',
        '#beccb6',
        '#d88a82',
        '#827daf',
        '#ccaf8f',
        '#af82a2',
        '#79b5aa',
        '#af7d7d',
        '#6b99b2',
        '#ddc587',
  ],
  'Winter Sky': [
    '#6b99b2',
        '#439bba',
        '#7aabcc',
        '#61c1db',
        '#8fc6cc',
        '#bcccaa',
        '#beccb6',
        '#c9c6af',
        '#bfc4b8',
        '#a5beb9',
        '#7fabaf',
        '#649ea7',
  ],
  Vivid: [
    '#075a20',
        '#008099',
        '#0a852f',
        '#9f52cb',
        '#4568f2',
        '#ad5700',
        '#C74E1F',
        '#474747',
        '#d23b00',
        '#737373',
        '#007ab8',
        '#99157a',
  ],
};

let theme: PrimeTheme;
const primeThemesMap: { [key: string]: PrimeThemeColors } = {
  Autumn: {
    backgroundColor: '#454545',
    color: '#c7c7c7',
    subtleText: '#8f8f8f',
    textAreaBorder: '#787878',
    textAreaBackground: '#161616',
  },
  Carnival: {
    backgroundColor: '#f5f5f5',
    color: '#4a4a4a',
    subtleText: '#939393',
    textAreaBorder: '#bcbcbc',
    textAreaBackground: '#fff',
  },
  'Prime Default': {
    backgroundColor: '#292929',
    color: '#bfbfbf',
    subtleText: '#7f7f7f',
    textAreaBorder: '#565656',
    textAreaBackground: '#161616',
  },
  Pebbles: {
    backgroundColor: '#454545',
    color: '#c7c7c7',
    subtleText: '#8f8f8f',
    textAreaBorder: '#787878',
    textAreaBackground: '#161616',
  },
  'Winter Sky': {
    backgroundColor: '#f5f5f5',
    color: '#4A4A4A',
    subtleText: '#939393',
    textAreaBorder: '#bcbcbc',
    textAreaBackground: '#fff',
  },
  Vivid: {
    backgroundColor: '#232323',
    color: '#ECECEC',
    subtleText: '#ECECEC',
    textAreaBorder: '#707070',
    textAreaBackground: '#161616',
  },
};

export function InitThemeData(themeDataStr: string, themeDataOverrides: IThemeData): void {
  themeDataOverrides = themeDataOverrides || {};
  const themeData: PrimeThemeData = JSON.parse(themeDataStr);
  const tileColors =
    themeDataOverrides.tileColors || themesMap[themeData.name] || themesMap['Prime Default'];
  const primeThemeColors = primeThemesMap[themeData.name] || primeThemesMap['Prime Default'];
  let isVivid = false;
  if (themeData && themeData.name === 'Vivid') {
    isVivid = true;
  }
  const primaryColor = themeDataOverrides.primaryColor || themeData.widgetPrimaryColor || '#2676ff';
  const secondaryColor =
    themeDataOverrides.secondaryColor || themeData.sidebarIconColor || '#0091ff';
  let neutralColors =
    themeData && themeData.name == 'Vivid'
      ? ['#2a2b2c', '#757575', '#757575', '#ededed', '#ffffff']
      : ['#2e2f30', '#858585', '#d6d6d6', '#ededed', '#ffffff'];
  let backgroundColor = '#efefef';
  const darkMode = themeDataOverrides.darkMode || false;
  if (darkMode) {
    neutralColors = ['#ffffff', '#e9e9e9', '#c9c9c9', '#8e8e8e', '#2e2f30'];
    backgroundColor = '#000000';
  }
  if (themeDataOverrides.background) {
    document.body.style.background = themeDataOverrides.background;
  } else {
    document.body.style.backgroundColor = backgroundColor;
  }
  theme = {
    tileColors_lxpv: tileColors,
    primaryColor_lxpv: primaryColor,
    secondaryColor_lxpv: secondaryColor,
    neutralColors_lxpv: neutralColors,
    themeOverrides_lxpv: themeDataOverrides,
    primeThemeColors_lxpv: primeThemeColors,
    isVividTheme_lxpv: isVivid,
  };
  GetPrimeObj()._cardProperties = GetCardProperties();
  GetPrimeObj()._dummyThemes = theme; //used only for debugging purposes
  InitFromPrimeTheme();
}

function GetCardProperties(this: any): CardProperties {
  if (theme && theme.themeOverrides_lxpv.cardLayout) {
    const cardLayout = theme.themeOverrides_lxpv.cardLayout;
    if (cardLayout.cardLayoutName == 'compact') {
      return <CardProperties>{
        height: 110,
        showActionElement: false,
        cardLoadingImage: CUSTOM_CARD_LOADING_SVG(),
        ...cardLayout,
      };
    }
  }
  return <CardProperties>{
    height: 320,
    showActionElement: true,
    cardLoadingImage: CARD_LOADING_SVG(),
  };
}

//required for skills extrnal iframe
export function InitFromPrimeTheme() {
  theme = GetPrimeObj()._dummyThemes;
  if (theme.themeOverrides_lxpv.globalCssText) {
    AddStyleToHead(theme.themeOverrides_lxpv.globalCssText, 'global');
  }
  let fontNames = theme.themeOverrides_lxpv.fontNames;
  if (fontNames) {
    if (!Array.isArray(fontNames)) {
      fontNames = GetTrimmedValues(fontNames);
    } else {
      fontNames = fontNames[0];
    }
  }
  theme.themeOverrides_lxpv.fontNames = fontNames || 'source-sans-pro';
  theme.themeOverrides_lxpv.componentCssText = theme.themeOverrides_lxpv.componentCssText || {};
}

export function GetComponentOverideCssText(componentName: string): string[] {
  const retval: string[] = [];
  AddToArrIfDefined(retval, theme.themeOverrides_lxpv.componentCssText[componentName]);
  //Dont include * as this needs to be applied only once and not per component
  //As its not part of shadowDom
  // AddToArrIfDefined(retval, theme.themeOverrides_lxpv.componentCssText["*"]);
  return retval;
}
// export function GetComponentOverideCssResult(componentName: string): CSSResult[] {
//     const retval: CSSResult[] = [];
//     AddToArrIfDefined(retval, theme.themeOverrides_lxpv.componentCssText[componentName], unsafeCSS);
//     AddToArrIfDefined(retval, theme.themeOverrides_lxpv.componentCssText['*'], unsafeCSS);
//     return retval;
// }

const getId = (id: string) => {
  const ids = id.match(/\d+/g);
  id = ids ? ids[0] : '0';
  return Number.parseInt(id) % 12;
};

export function GetCustomCardLayout() {
  return theme && theme.themeOverrides_lxpv.cardLayout
    ? theme.themeOverrides_lxpv.cardLayout
    : <CustomCardLayout>{};
}

export function GetTileColor(idToUseWithNumber: string): string {

    // navya - need to check
    
    // const cardLayout = GetCustomCardLayout();
    // if (cardLayout && cardLayout.cardPrimaryColor) {
    //     return cardLayout.cardPrimaryColor;
    // }
    // return theme.tileColors_lxpv[getId(idToUseWithNumber)];
    
    const theme = getALMConfig().themeData;
    const themeColors = theme
      ? themesMap[theme.name]
      : themesMap["Prime Default"];
    return themeColors[getId(idToUseWithNumber)]
}

// navya - need to check
// export function GetDefaultTileImageFromString(idToUseWithNumber: string): Promise<string>  {
//   return GetDefaultTileImage(getId(idToUseWithNumber));
// }

export function GetDefaultTileImageFromString(idToUseWithNumber: string): string  {
  // return GetDefaultTileImage(getId(idToUseWithNumber));
  return `https://cpcontents.adobe.com/public/images/default_card_icons/${getId(idToUseWithNumber)}.svg`;
}
export function GetTileColorUsingIdx(position: number, reverse?: boolean): string {
  const idx = position % 12;
  if (reverse) {
    return theme.tileColors_lxpv[12 - 1 - idx];
  }
  return theme.tileColors_lxpv[idx];
}
