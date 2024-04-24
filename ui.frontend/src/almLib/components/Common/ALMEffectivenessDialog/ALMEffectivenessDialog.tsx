import {
  ActionButton,
  Heading,
  Divider,
  Content,
  Provider,
  darkTheme,
  lightTheme,
} from "@adobe/react-spectrum";
import { DialogContainer, Dialog } from "@react-spectrum/dialog";
import styles from "./ALMEffectivenessDialog.module.css";
import ChevronDown from "@spectrum-icons/workflow/ChevronDown";
import ChevronUp from "@spectrum-icons/workflow/ChevronUp";
import { useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { PrimeLearningObject } from "../../../models";
import {
  GetTranslation,
  getPreferredLocalizedMetadata,
} from "../../../utils/translationService";
import effectivenessImage from "../../../assets/images/effectiveness.png";

const ALMEffectivenessDialog: React.FC<{
  onClose: Function;
  training: PrimeLearningObject;
}> = ({ onClose, training }) => {
  const showDialog = useRef(false);
  const { locale } = useIntl();
  const [isExpanded, setIsExpanded] = useState(false);
  useEffect(() => {
    if (!showDialog.current) {
      const launchDialog = document.getElementById("showAlert") as HTMLElement;
      launchDialog.click();
      showDialog.current = true;
    }
  }, [showDialog]);

  const hideDialog = () => {
    showDialog.current = false;
    setTimeout(() => {
      typeof onClose === "function" && onClose();
    }, 0);
  };
  const loType = training.loType;
  const headingKey = `effectiveness.heading.${loType}`;
  const { name } = getPreferredLocalizedMetadata(
    training.localizedMetadata,
    locale
  );

  const effectiveCalculationKey = `effectiveness.calculation.${loType}`;
  const isEffectivenessCalculated = training.effectivenessIndex ? true : false;
  const effectivenessDescriptionKey = `effectiveness.desc.${loType}`;
  const effectivenessHelperTextKey = isEffectivenessCalculated
    ? `effectiveness.helperText.${loType}`
    : `effectiveness.missing.expl.${loType}`;

  return (
    <Provider theme={lightTheme} colorScheme={"light"}>
      <>
        <ActionButton
          id="showAlert"
          UNSAFE_className={styles.primeAlertDialogButton}
        ></ActionButton>
        <DialogContainer onDismiss={hideDialog} isDismissable={true}>
          <Dialog UNSAFE_className={styles.effectivenessDialog}>
            <Heading>{GetTranslation(headingKey, true)}</Heading>
            <Divider />
            <Content>
              <p className={styles.effectivenessDetails}>
                {name} | {GetTranslation(headingKey, true)}:{" "}
                {isEffectivenessCalculated
                  ? training.effectivenessIndex
                  : GetTranslation("text.notRated")}
              </p>
              <p className={styles.effectivenessHelpText}>
                {GetTranslation(effectivenessHelperTextKey, true)}
              </p>
              <div className={styles.flex}>
                <a
                  className={styles.effectivenessCalculationText}
                  onClick={() => setIsExpanded((value) => !value)}
                  tabIndex={1}
                  href="javascript:void(0)"
                >
                  {GetTranslation(effectiveCalculationKey, true)}
                  {isExpanded ? <ChevronUp /> : <ChevronDown />}
                </a>
              </div>
              {isExpanded && (
                <>
                  <div className={styles.effectivenessDescription}>
                    <p>{GetTranslation(effectivenessDescriptionKey, true)}</p>
                  </div>
                  <div className={styles.pieChartContainer}>
                    <img
                      className={styles.pieChart}
                      alt={GetTranslation("alm.effectiveness.image.chart")}
                      src={effectivenessImage}
                    />
                    <div className={styles.pieChartHelper}>
                      <p className={styles.pieChartHelpText}>
                        {GetTranslation("effectiveness.type.L1", true)}
                      </p>
                      <p className={styles.pieChartHelpText}>
                        {GetTranslation("effectiveness.type.L2")}
                      </p>
                      <p className={styles.pieChartHelpText}>
                        {GetTranslation("effectiveness.type.L3")}
                      </p>
                    </div>
                  </div>
                  <p className={styles.effectivenessHelpText}>
                    {GetTranslation("effectiveness.AllTypes", true)}
                  </p>
                </>
              )}
            </Content>
          </Dialog>
        </DialogContainer>
      </>
    </Provider>
  );
};

export default ALMEffectivenessDialog;
