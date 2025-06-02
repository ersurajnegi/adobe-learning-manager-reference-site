/* eslint-disable jsx-a11y/iframe-has-title */
import { useUserContext } from "../../../contextProviders/userContextProvider";
import {
  CustomWidget,
  IframeWidgetAttributes,
  PrimeAccount,
} from "../../../models";
import { getALMConfig, getTokenForNativeExtensions } from "../../../utils/global";
import styles from "./ALMIframeWidget.module.css";
import { useMemo } from "react";

interface ALMIframeWidgetProps {
  widget: CustomWidget;
  disableLinks?: boolean;
}

const ALMIframeWidget: React.FC<ALMIframeWidgetProps> = ({ widget, disableLinks = false }) => {
  const {user} = useUserContext() || {};
  const account = user.account as PrimeAccount;
  const { attributes } = widget;
  const {
    url,
    height
  } = attributes as IframeWidgetAttributes;
  const config = getALMConfig();
  const iframeUrl = useMemo(() => {
    if (!url) {
      return '';
    }
    try {const urlWithParams = new URL(url);
      urlWithParams.searchParams.append('userId', user.id || '');
      urlWithParams.searchParams.append('accountId', account.id || '');
      urlWithParams.searchParams.append('authToken', getTokenForNativeExtensions() || '');
      urlWithParams.searchParams.append('locale', config.locale || '');
      return urlWithParams.toString();
      
    } catch (error) {
      
    }
  }, [url]);

  return (
    <section
      id={widget.id}
      className={styles.container}
      style={{ height: `${height}px`}}
    >
      <iframe src={iframeUrl} className={styles.iframe}/>
    </section>
  );
};

export default ALMIframeWidget;
