import { Widget, Attributes, IThemeData, ExternalConfig } from '../common';
import { RestAdapter } from '../../restAdapter';
import { IsAnyUrl } from '../utils';

export function ApplyWidgetOverrides(widget: Widget, widgetOverride: Attributes | undefined) {
  widget.attributes = widget.attributes || {};
  if (widgetOverride) {
    for (const key in widgetOverride) {
      const widgetAttributes: any = widget.attributes!;
      widgetAttributes[key] = (<any>widgetOverride)[key];
    }
  }
}

export async function ApplyInjectables(
  injectablesUrl: string,
  currentThemeData: IThemeData
): Promise<IThemeData> {
  currentThemeData = currentThemeData || {};
  const customization = currentThemeData.customization;
  if (customization) {
    try {
      const customizationJson = JSON.parse(currentThemeData.customization);
      currentThemeData = { ...currentThemeData, ...customizationJson };
    } catch (e) {
      console.log(`Error occured while parsing the customization object:: ${e}`);
    }
  }

  if (IsAnyUrl(injectablesUrl)) {
    try {
      const response: string = <string>await RestAdapter.get({
        url: injectablesUrl,
      });
      if (response) {
        const parsedInjectables: ExternalConfig = JSON.parse(response);
        if (parsedInjectables) {
          const themeData: IThemeData = parsedInjectables.theme;
          if (themeData) {
            //for now shallow merge is good enough
            return { ...currentThemeData, ...themeData };
            // currentThemeData.tileColors = themeData.tileColors;
            // currentThemeData.globalCssText = themeData.globalCssText;
            // currentThemeData.componentCssText = themeData.componentCssText;
            // currentThemeData.fontNames = themeData.fontNames;
          }
        }
      }
    } catch (ex) {
      console.log('injectablesUrl:', ex);
    }
  }
  return Promise.resolve(currentThemeData);
}
