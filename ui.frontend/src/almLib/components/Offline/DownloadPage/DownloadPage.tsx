import { getALMConfig, getQueryParamsFromUrl } from "../../../utils/global";
import { ALMBackButton } from "../../Common/ALMBackButton";
import { ALMErrorBoundary } from "../../Common/ALMErrorBoundary";
import { Button, lightTheme, Provider } from "@adobe/react-spectrum";
import styles from "./DownloadPage.module.css";
import { sendEventsToApp } from "../../../utils/mobileAppUtils/appEventsUtils";
import { NetworkStatus, NATIVEAPPEVENTS } from "../../../utils/mobileAppUtils/appConstants";
import store from "../../../../store/APIStore";
import { PrimeTrainingList } from "../../Catalog/PrimeTrainingList";
import {
  showEffectivenessIndex,
  showRating,
} from "../../Widgets/ALMPrimeStrip/ALMPrimeStrip.helper";
import { useSelector } from "react-redux";
import { State } from "../../../store/state";

const DownloadPage = () => {
  const listvals = useSelector((state: State) => state.catalog.offlineTrainings);
  const account = useSelector((state: State) => state.account);

  const getListViewHtml = (trainings: any[]) => {
    return (
      <ul className={styles.primeTrainingsList} data-automationid={"trainingsList"}>
        {trainings?.map(training => {
          return (
            <PrimeTrainingList
              training={training}
              key={`${training.id}-list`}
              guest={false}
              account={account}
              showRating={showRating(training, account)}
              showEffectivenessIndex={showEffectivenessIndex(training, account)}
            ></PrimeTrainingList>
          );
        })}
      </ul>
    );
  };

  return (
    <ALMErrorBoundary>
      <Provider theme={lightTheme} colorScheme={"light"}>
        <div className={styles.backgroundPage}>
          {!getALMConfig().hideBackButton && <ALMBackButton />}
          <section className={styles.pageContainer}>
            <div>
              <h2>Downloads Page</h2>
              {listvals && listvals.length
                ? getListViewHtml(listvals)
                : `No downloads are available
                currently`}
            </div>
          </section>
        </div>
      </Provider>
    </ALMErrorBoundary>
  );
};

export default DownloadPage;
