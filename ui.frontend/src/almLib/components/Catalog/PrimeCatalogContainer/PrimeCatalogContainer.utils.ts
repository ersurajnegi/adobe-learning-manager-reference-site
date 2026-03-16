import { SendMessageToParent } from '../../../utils/widgets/base/EventHandlingBase';
import { GetPrimeEmitEventLinks } from '../../../utils/global';
import { PrimeEvent } from '../../../utils/widgets/common';
import { GetTranslation } from '../../../utils/translationService';

export const CATALOG_MAIN_CONTENT_WIDGET_REF = 'com.adobe.captivateprime.catalog';

export const sendCatalogSkipLinks = () => {
  const skipLinks: Array<{ elementId: string; label: string; widgetRef: string }> = [
    {
      elementId: CATALOG_MAIN_CONTENT_WIDGET_REF,
      label: GetTranslation('alm.catalog.header', true),
      widgetRef: CATALOG_MAIN_CONTENT_WIDGET_REF,
    },
  ];

  SendMessageToParent(
    { type: PrimeEvent.ALM_SKIP_LINKS, widgets: skipLinks },
    GetPrimeEmitEventLinks()
  );
};
