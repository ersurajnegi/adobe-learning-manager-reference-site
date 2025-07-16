import { useEffect, useState, useMemo } from 'react';
import { useAccount } from '../account';
import { RestAdapter } from '../../utils/restAdapter';
import { injectCss } from '../../utils/widgets/utils';
// @ts-ignore
import DOMPurify from 'dompurify';

type footerConfig = {
  htmlCode?: string;
  cssCode?: string;
};

type FooterData = {
  html: string;
  cssUrl: string;
};

// Function to inject CSS string directly into DOM
const injectCssString = (cssString: string) => {
  // Check if this CSS has already been injected
  const existingStyle = document.querySelector('style[data-footer-custom-css]');
  if (existingStyle) {
    existingStyle.remove();
  }

  const style = document.createElement('style');
  style.setAttribute('data-footer-custom-css', 'true');
  style.textContent = cssString;
  document.head.appendChild(style);
};

export const useFooter = (footerConfig?: footerConfig) => {
  const { account } = useAccount();
  const [isFooterStylingEnabled, setIsFooterStylingEnabled] = useState(false);
  const [footerData, setFooterData] = useState<FooterData>({ html: '', cssUrl: '' });
  const [cssInjected, setCssInjected] = useState(false);

  const { htmlCode: propsHtml, cssCode: propsCss } = footerConfig || {};

  const isPropsBasedStyling = !!(propsHtml && propsCss);

  useEffect(() => {
    const setupFooter = async () => {
      if (isPropsBasedStyling) {
        // Inject CSS once
        if (propsCss && !cssInjected) {
          // Check if propsCss is a URL or CSS content
          if (propsCss.startsWith('http') || propsCss.startsWith('/')) {
            // It's a URL, use the existing injectCss function
            injectCss(propsCss);
          } else {
            // It's CSS content, inject it directly
            injectCssString(propsCss);
          }
          setCssInjected(true);
        }

        setIsFooterStylingEnabled(true);
        setFooterData({ html: propsHtml || '', cssUrl: propsCss || '' });
        return;
      }
      if (account.templatesConfig) {
        try {
          const templatesConfig = JSON.parse(account.templatesConfig);
          const footerStyling = templatesConfig.footerStyling;
          const footerContent = templatesConfig.footerContent;
          setIsFooterStylingEnabled(footerStyling);

          if (footerStyling && footerContent) {
            const cssUrl = footerContent.cssContentUrl;
            const htmlUrl = footerContent.htmlContentUrl;

            if (cssUrl) {
              injectCss(cssUrl);
            }

            let html = '';
            if (htmlUrl) {
              const url = new URL(htmlUrl);
              url.searchParams.set('returnOrigin', 'true');
              html = (await RestAdapter.get({ url: url.toString() })) as string;
            }

            setFooterData({ html, cssUrl });
          }
        } catch (err) {
          console.error('Error setting up footer:', err);
          setFooterData({ html: '', cssUrl: '' });
        }
      }
    };

    setupFooter();
  }, [account, propsHtml, propsCss, isPropsBasedStyling, cssInjected]);

  const sanitizedHtml = useMemo(() => DOMPurify.sanitize(footerData.html), [footerData.html]);

  return {
    isFooterStylingEnabled,
    html: sanitizedHtml,
    cssUrl: footerData.cssUrl,
  };
};
