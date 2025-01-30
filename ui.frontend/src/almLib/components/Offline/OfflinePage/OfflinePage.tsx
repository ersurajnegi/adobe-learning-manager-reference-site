import { getALMConfig, getALMObject, getQueryParamsFromUrl } from "../../../utils/global";
import { ALMBackButton } from "../../Common/ALMBackButton";
import { ALMErrorBoundary } from "../../Common/ALMErrorBoundary";
import { Button, lightTheme, Provider } from "@adobe/react-spectrum";
import styles from "./OfflinePage.module.css";
import { sendEventsToApp } from "../../../utils/appBridge/appEventsUtils";
import { NetworkStatus, NATIVEAPPEVENTS } from "../../../utils/appBridge/appConstants";
import { GetTranslation } from "../../../utils/translationService";
import OfflineIcon from "../../../assets/images/offline.svg";

const OfflinePage = () => {
  const handleDownloadClick = (): void => {
    // event.stopPropagation();
    const { networkStatus } = getQueryParamsFromUrl();
    if (networkStatus === NetworkStatus.OFFLINE) {
      getALMObject().navigateToDownloadsPage?.();
    } else {
      getALMObject().navigateToDownloadsPage?.();
      sendEventsToApp(NATIVEAPPEVENTS.RELOAD_IMMERSIVE, {
        loadDownloadsPage: true,
        networkStatus: NetworkStatus.OFFLINE,
      });
    }
  };

  const handleRetryClick = (): void => {
    // event.stopPropagation();
    sendEventsToApp(NATIVEAPPEVENTS.RETRY_NETWORK_CONNECTION, {});
  };

  return (
    <ALMErrorBoundary>
      <Provider theme={lightTheme} colorScheme={"light"}>
        <div className={styles.backgroundPage}>
          {!getALMConfig().hideBackButton && <ALMBackButton />}
          <section className={styles.pageContainer}>
            <img alt={GetTranslation("app.offlineText")} src={OfflineIcon} />
            <h2>{GetTranslation("app.offlineText")}</h2>
            <p>{GetTranslation("app.offlinePageText")}</p>
            <Button variant="cta" type="button" onPress={handleDownloadClick}>
              <span>{GetTranslation("app.goToDownloads")}</span>
            </Button>
            <Button variant="secondary" onPress={handleRetryClick}>
              {GetTranslation("app.retry")}
            </Button>
          </section>
        </div>
      </Provider>
    </ALMErrorBoundary>
  );
};

export default OfflinePage;
