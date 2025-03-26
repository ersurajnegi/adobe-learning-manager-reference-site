



export interface BaseWidgetAttributes {
    title?: string;
    //common Attributes can come Here
    //widgetRef:string; //com.adobe.captivateprime.html
}


export enum CategorySource {
    CATALOGS = "CATALOGS",
    PRODUCTS = "PRODUCTS",
    ROLES = "ROLES"
}

export interface CategoryWidgetAttributes extends BaseWidgetAttributes {
    showImage?: boolean;
    showDescription?: boolean;
    source?: CategorySource;
    fetchAll?: boolean; 
    sourceIds?: string[] | undefined; // If fetchAll is true, ignore this
}


export enum CoursesAndPathSource {
    CATALOGS = "CATALOGS",
    PRODUCTS = "PRODUCTS",
    ROLES = "ROLES",
}

export enum CoursesAndPathSourceType {
    CUSTOM = "CUSTOM",
    ALM_DEFINED = "ALM_DEFINED"
}

export interface CoursesAndPathWidgetAttributes extends BaseWidgetAttributes {
    sourceType?: CoursesAndPathSourceType;
    source?: CoursesAndPathSource; //If sourceType is ALM_DEFINED, then this is mandatory
    sourceIds?: string[]; //If sourceType is ALM_DEFINED, then this is mandatory
    loIds?: string[]; //If sourceType is Manual, then this is mandatory
    //need to handle PAPI id format here.
}

export enum TextAlignmentValues {
    LEFT = "LEFT",
    RIGHT = "RIGHT",
    CENTER = "CENTER"
}

export interface CustomContentBoxWidgetAttributes extends BaseWidgetAttributes {
    pageUrl?: string;
    alignment?: TextAlignmentValues;
    showGradient?: boolean;
    height?: string;
    bgImage?: string;
    bgColor?: string;
}


export interface HTMLWidgetAttributes extends BaseWidgetAttributes {
    html?: string;
    css?: string;
    javascript?: string;
}
export type WidgetLayoutAttributes = HTMLWidgetAttributes |
    CategoryWidgetAttributes |
    CoursesAndPathWidgetAttributes |
    CustomContentBoxWidgetAttributes;




interface AssetValue {
    sourceUrl?: string;
    contentUrl: string;
}

interface Assets {
    [widgetId: string]: {
        [key: string]: AssetValue;
    };
}

export interface WidgetMap {
    [widgetId: string]: {
        id: string;
        widgetRef: string;
        attributes: WidgetLayoutAttributes;
    };
}

interface Translation {
    [key: string]: string; 
}

interface Translations {
    [key: string]: Record<string, Translation>;
}
export interface Row {
    id: string;
    fullWidth?: boolean;
    columns: Column[];
}

export interface Column {
    id: string;
    colSpan: number;
    rows?: Row[];
    componentToLoad?: string;
}
export interface CustomPage{
    pageId: number;
    assets?: Assets;
    translations?: Translations;
    desktop?: Row[];
    mobile?: Row[];
    widgets?: WidgetMap;
}