import { useEffect, useState, useMemo } from 'react';
import { useAccount } from '../account';
import { RestAdapter } from '../../utils/restAdapter';
import { injectCss } from '../../utils/widgets/utils';
// @ts-ignore
import DOMPurify from 'dompurify';

export const useFooter = () => {
  const { account } = useAccount();
  const [isFooterStylingEnabled, setIsFooterStylingEnabled] = useState(false);
  const [html, setHtml] = useState('');
  const [cssUrl, setCssUrl] = useState('');

  useEffect(() => {
    const setupFooter = async () => {
      if (account.templatesConfig) {
        try {
          const templatesConfig = JSON.parse(account.templatesConfig);
          const footerStyling = templatesConfig.footerStyling;
          const footerContent = templatesConfig.footerContent;
          setIsFooterStylingEnabled(footerStyling);

          if (footerStyling && footerContent) {
            const cssUrl = footerContent.cssContentUrl;
            const htmlUrl = footerContent.htmlContentUrl;

            // Inject CSS
            if (cssUrl) {
              setCssUrl(cssUrl);
              injectCss(cssUrl);
            }

            // Fetch HTML using RestAdapter
            if (htmlUrl) {
              const url = new URL(htmlUrl);
              url.searchParams.set('returnOrigin', 'true');
              const response = (await RestAdapter.get({
                url: url.toString(),
              })) as string;
              setHtml(response);
            }
          }
        } catch (err) {
          console.error('Error setting up footer:', err);
          setHtml('');
        }
      }
    };

    setupFooter();
  }, [account]);

  const sanitizedHtml = useMemo(() => DOMPurify.sanitize(html), [html]);

  return {
    isFooterStylingEnabled,
    html: sanitizedHtml,
  };
};
