import { useEffect } from "react";
import { GetPrimeEmitEventLinks } from "../../../utils/global";
import {
  PrimeDispatchEvent,
  SendMessageToParent,
} from "../../../utils/widgets/base/EventHandlingBase";
import { PrimeEvent } from "../../../utils/widgets/common";
import styles from "./AlmModalDialog.module.css";
import { GetTranslation } from "../../../utils/translationService";
import { CROSS_ICON } from "../../../utils/inline_svg";

const dispatchEvent = (event: PrimeEvent) => {
  PrimeDispatchEvent(document, event, false);
};
const AlmModalDialog: React.FC<{
  title: string;
  showCrossButton: boolean;
  showCloseButton: boolean;
  body: string;
}> = (props) => {
  const { title, showCloseButton, showCrossButton, body } = props;
  const connectedCallback = () => {
    SendMessageToParent(
      { type: PrimeEvent.MODAL_DIALOG_LAUNCHED },
      GetPrimeEmitEventLinks()
    );
  };
  useEffect(() => {
    connectedCallback();
  }, []);
  const closeDialog = () => {
    const primeModalDialogContainer = document.getElementById(
      "primeModalDialogContainer"
    );
    if (primeModalDialogContainer) {
      primeModalDialogContainer.style.display = "none";
      primeModalDialogContainer.remove();
      document.body.style.overflow = "";
      document.body.style.overflowX = "hidden";
      dispatchEvent(PrimeEvent.MODAL_DIALOG_CLOSED);
    }
  };
  return (
    <div
      className={`${styles.modalDialogOverlay} ${styles.modalFadeIn}`}
      tabIndex={-1}
      style={{ display: "block" }}
    >
      <div className={styles.modalDialog}>
        <div className={styles.modalDialogContent}>
          <div className={styles.modalDialogHeader}>
            {showCrossButton && (
              <div className={styles.modalDialogCloseButton}>
                <button
                  className={styles.modalCloseButton}
                  onClick={closeDialog}
                >
                  {CROSS_ICON()}
                </button>
              </div>
            )}
            <div style={{ fontSize: "20px" }}>{title}</div>
          </div>
          <div className={styles.modalBody}>
            <div className={styles.modalBootstrapDialogBody}>{body}</div>
          </div>
          <div className={styles.modalFooter}>
            {showCloseButton && (
              <div className={styles.modalBootstrapDialogBody}>
                <div>
                  <button
                    className={styles.modalPrimaryButton}
                    id="close"
                    data-automationid="close"
                    onClick={closeDialog}
                  >
                    <div>{GetTranslation("text.close")}</div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlmModalDialog;
