import { PrimeAccount, PrimeRecommendations } from "../../models/PrimeModels";
import { ADVANCED, PrimeEvent } from "../../utils/widgets/common";
import "../../components/PrlPreferenceSection/PrlChips/index";
import "../../components/PrlPreferenceSection/PrlLevelSelector/index";
import { GetPrimeEmitEventLinks, getALMAccount, getALMUser } from "../../utils/global";
import { SendMessageToParent } from "../../utils/widgets/base/EventHandlingBase";
import { GetTranslation, GetTranslationReplaced } from "../../utils/translationService";
import { PRL_WIZARD_ERROR_SVG, PRL_WIZARD_SVG, PRL_WIZARD_SVG_SMALL } from "../../utils/inline_svg";
import { useEffect, useState } from "react";
import styles from "./PrlWizard.module.css";
import { PrlChips } from "../../components/PrlPreferenceSection/PrlChips/index";
import { PrlLevelSelector } from "../../components/PrlPreferenceSection/PrlLevelSelector/index";
import PrlBg from "../../assets/images/prl_bg.jpg";
import LoadingButton from "../../assets/images/LoadingButton.gif";
import { useRecommendations } from "../../hooks/profile/useRecommendations";
import { RECOMMENDATION_PRODUCTS, RECOMMENDATION_ROLES } from "../../utils/constants";

enum WIZARD_STEP {
  PRODUCTS = "PRODUCTS",
  ROLES = "ROLES",
  LEVELS = "LEVELS",
}

enum POPUP_VIEW {
  START = "Start",
  WIZARD = "Wizard",
  ERROR = "Error",
  LOADING = "Loading",
}

interface ParallelFetchAPIType {
  networkCall?: Promise<void>;
  steps?: Array<string>;
}

const PrlWizard = () => {
  const {
    items,
    products,
    roles,
    levels,
    getUserRecommendationPreferences,
    getRecommendationsForType,
    getRecommendationLevels,
    saveUserRecommedations,
  } = useRecommendations();
  const [wizardSteps, setWizardSteps] = useState([] as Array<string>);
  const [currentStep, setCurrentStep] = useState("");
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [numberOfSteps, setNumberOfSteps] = useState(0);
  const [selectedProducts, setSelectedProducts] = useState([] as Array<PrimeRecommendations>);
  const [selectedRoles, setSelectedRoles] = useState([] as Array<PrimeRecommendations>);
  const [currentView, setCurrentView] = useState(POPUP_VIEW.START);
  const [isSubmitInProgress, setIsSubmitInProgress] = useState(false);
  const [account, setAccount] = useState({} as PrimeAccount);

  useEffect(() => {
    const init = async () => {
      const account = await getALMAccount();
      const userResponse = await getALMUser();
      const userId = userResponse?.user["id"] || "";
      setAccount(account);
      setCurrentView(POPUP_VIEW.LOADING);
      if (account.prlCriteria?.enabled) {
        getData(userId, account);
        return;
      }
      setCurrentView(POPUP_VIEW.ERROR);
      SendMessageToParent({ type: PrimeEvent.PRL_DIALOG_CLOSED }, GetPrimeEmitEventLinks());
    };
    init();
    SendMessageToParent({ type: PrimeEvent.ALM_HIDE_FOOTER }, GetPrimeEmitEventLinks());
    document.addEventListener(PrimeEvent.ALM_RELOAD_PRL_FRAME, init);
    return () => {
      document.removeEventListener(PrimeEvent.ALM_RELOAD_PRL_FRAME, init);
    };
  }, []);

  const getData = async (userId: string, account: PrimeAccount) => {
    try {
      await getUserRecommendationPreferences();
      const wizard_steps = [];
      const promises = [];
      const productsData = getProductsData(account);
      promises.push(productsData.networkCall);
      wizard_steps.push(...productsData.steps!);
      const rolesData = getRolesData(account);
      promises.push(rolesData.networkCall);
      wizard_steps.push(...rolesData.steps!);
      const levelsData = getLevelsData(account);
      promises.push(levelsData.networkCall);
      await Promise.all(promises);
      setWizardSteps(wizard_steps);
      setSelectedProducts(items?.products || []);
      setSelectedRoles(items?.roles || []);

      if (checkIfWeCanShowPRLWizard()) {
        SendMessageToParent({ type: PrimeEvent.PRL_DIALOG_LAUNCHED }, GetPrimeEmitEventLinks());
        setCurrentView(POPUP_VIEW.START);
        focusOnWizardStep("#start-header");
      } else {
        SendMessageToParent({ type: PrimeEvent.PRL_DIALOG_CLOSED }, GetPrimeEmitEventLinks());
        setCurrentView(POPUP_VIEW.ERROR);
      }
    } catch (error) {
      setCurrentView(POPUP_VIEW.ERROR);
    }
  };

  const getElement = (ele: string) => {
    return document.getElementById(ele);
  };

  const focusOnWizardStep = (query: string) => {
    setTimeout(() => {
      const elementToFocus = getElement(query);
      if (elementToFocus) {
        (elementToFocus as HTMLElement).focus();
      }
    }, 0);
  };

  const checkIfWeCanShowPRLWizard = () => {
    //If Products/roles are enabled and Product/Roles options are not available, then skip PRL
    if (
      (getIsRolesEnabled(account) && roles.length === 0) ||
      (getIsProductsEnabled(account) && products.length === 0)
    ) {
      return false;
    }
    return true;
  };

  const getProductsData = (account: PrimeAccount) => {
    const returnObject: ParallelFetchAPIType = {};
    if (getIsProductsEnabled(account)) {
      returnObject.networkCall = getRecommendationsForType(RECOMMENDATION_PRODUCTS);
      returnObject.steps = account.prlCriteria?.products?.levelsEnabled
        ? [WIZARD_STEP.PRODUCTS, WIZARD_STEP.LEVELS]
        : [WIZARD_STEP.PRODUCTS];
    } else {
      returnObject.networkCall = Promise.resolve(undefined);
      returnObject.steps = [];
    }
    return returnObject;
  };

  const getRolesData = (account: PrimeAccount) => {
    const returnObject: ParallelFetchAPIType = {};
    if (getIsRolesEnabled(account)) {
      returnObject.networkCall = getRecommendationsForType(RECOMMENDATION_ROLES);
      returnObject.steps = account.prlCriteria?.roles?.levelsEnabled
        ? [WIZARD_STEP.ROLES, WIZARD_STEP.LEVELS]
        : [WIZARD_STEP.ROLES];
    } else {
      returnObject.networkCall = Promise.resolve(undefined);
      returnObject.steps = [];
    }
    return returnObject;
  };

  const getLevelsData = (account: PrimeAccount) => {
    const returnObject: ParallelFetchAPIType = {};
    const prlCriteria = account.prlCriteria || {};
    if (prlCriteria.roles?.levelsEnabled || prlCriteria.products?.levelsEnabled) {
      returnObject.networkCall = getRecommendationLevels();
    } else {
      returnObject.networkCall = Promise.resolve(undefined);
    }
    return returnObject;
  };

  const getIsRolesEnabled = (account: PrimeAccount) => {
    return account.prlCriteria?.roles?.enabled;
  };

  const getIsProductsEnabled = (account: PrimeAccount) => {
    return account.prlCriteria?.products?.enabled;
  };

  const proceedToNextStep = () => {
    const index = wizardSteps.findIndex(item => item === currentStep);
    if (index > -1 && index <= numberOfSteps) {
      setCurrentStepIndex(index + 1);
      setCurrentStep(wizardSteps[index + 1]);
      focusOnWizardStep(`#${index + 1}`);
    }
  };

  const proceedBack = () => {
    const index = wizardSteps.findIndex(item => item === currentStep);
    if (index > 0) {
      setCurrentStepIndex(index - 1);
      setCurrentStep(wizardSteps[index - 1]);
    }
    focusOnWizardStep(`#${index - 1}`);
  };

  const addSelectedProducts = (event: any) => {
    setSelectedProducts([
      ...selectedProducts,
      {
        id: event.id,
        name: event.name,
        levels: account.prlCriteria?.products?.levelsEnabled ? [ADVANCED] : undefined,
      },
    ]);
  };

  const removeSelectedProducts = (event: any) => {
    setSelectedProducts(selectedProducts.filter(item => item.id !== event.id));
  };

  const addSelectedRoles = (event: any) => {
    setSelectedRoles([
      ...selectedRoles,
      {
        id: event.id,
        name: event.name,
        levels: account.prlCriteria?.roles?.levelsEnabled ? [ADVANCED] : undefined,
      },
    ]);
  };

  const removeSelectedRoles = (event: any) => {
    setSelectedRoles(selectedRoles.filter(item => item.id !== event.id));
  };

  const isNextButtonEnable = () => {
    if (currentStep === WIZARD_STEP.PRODUCTS) {
      return selectedProducts?.length > 0;
    }
    if (currentStep === WIZARD_STEP.ROLES) {
      return selectedRoles?.length > 0;
    }
    return true;
  };

  const startWizard = () => {
    setCurrentStep(wizardSteps[0]);
    setCurrentStepIndex(0);
    setNumberOfSteps(wizardSteps.length);
    setCurrentView(POPUP_VIEW.WIZARD);
    focusOnWizardStep(`#${currentStep}`);
  };

  const submitRecommendations = async () => {
    setIsSubmitInProgress(true);
    const requestObj = {
      id: items?.id,
      type: items?.type,
      attributes: {
        products: selectedProducts,
        roles: selectedRoles,
      },
    };
    try {
      await saveUserRecommedations(requestObj);
      SendMessageToParent({ type: PrimeEvent.PRL_DIALOG_CLOSED }, GetPrimeEmitEventLinks());
    } catch (error) {
      console.error(error);
      setCurrentView(POPUP_VIEW.ERROR);
    } finally {
      setIsSubmitInProgress(false);
    }
  };

  const updateLevel = (event: CustomEvent) => {
    const item = event.detail?.item;
    if (!item?.id) {
      console.error("NO data in custom event : ", JSON.stringify(event.detail));
      return;
    }
    const prlCriteria = account.prlCriteria || {};
    if (getIsProductsEnabled(account) && prlCriteria.products?.levelsEnabled) {
      const index = selectedProducts.findIndex(role => role.id === item.id);
      if (index > -1) {
        selectedProducts[index] = item;
        setSelectedProducts([...selectedProducts]);
      }
    } else if (getIsRolesEnabled(account) && prlCriteria.roles?.levelsEnabled) {
      const index = selectedRoles.findIndex(role => role.id === item.id);
      if (index > -1) {
        selectedRoles[index] = item;
        setSelectedRoles([...selectedRoles]);
      }
    }
  };

  const getSelectedItemsHtml = (items: Array<PrimeRecommendations>) => {
    return items && items.length ? `${items.map(item => item.name).join(", ")}` : ``;
  };

  const getChipsSelectorHtml = () => {
    if (currentStep === WIZARD_STEP.PRODUCTS) {
      return (
        <PrlChips
          options={products}
          selectedOptions={selectedProducts}
          radioGroupAriaLabel={GetTranslation("prl.wizard.select.products.text", true)}
          onAdd={addSelectedProducts}
          onRemove={removeSelectedProducts}
        ></PrlChips>
      );
    }
    if (currentStep === WIZARD_STEP.ROLES) {
      return (
        <PrlChips
          options={roles}
          selectedOptions={selectedRoles}
          radioGroupAriaLabel={GetTranslation("prl.wizard.select.roles.text", true)}
          onAdd={addSelectedRoles}
          onRemove={removeSelectedRoles}
        ></PrlChips>
      );
    }
    return ``;
  };

  const getLevelSelectorHtml = () => {
    const index = wizardSteps.findIndex(item => item === currentStep);
    if (index > 0) {
      let options = selectedRoles;
      let headerText = GetTranslationReplaced(
        "prl-lever-selector-header-text",
        GetTranslation("prl.roles.text", true)
      );
      if (wizardSteps[index - 1] === WIZARD_STEP.PRODUCTS) {
        options = selectedProducts;
        headerText = headerText = GetTranslationReplaced(
          "prl-lever-selector-header-text",
          GetTranslation("prl.products.text", true)
        );
      }
      return (
        <PrlLevelSelector
          className={styles.primeLevelSelector}
          options={options}
          levels={levels}
          onChangeHandler={updateLevel}
          headerText={headerText}
        ></PrlLevelSelector>
      );
    }
    return ``;
  };

  const getStepHeadingHtml = (key: string) => {
    return (
      <div className={styles.primePrlStepHeading}>
        <h3>{GetTranslation(key, true)}</h3>
        <p>{GetTranslation("prl.wizard.recommendations.text")}</p>
      </div>
    );
  };

  const getSelectedOptionsHtml = (key: string, options: Array<PrimeRecommendations>) => {
    return (
      <div className={styles.primePrlSelectedItemsContainer}>
        <h3>{GetTranslation(key, true)}</h3>
        <p>{getSelectedItemsHtml(options)}</p>
      </div>
    );
  };

  const getLeftContainerStepHtml = () => {
    const isRolesEnabled = getIsRolesEnabled(account);
    const isProductsEnabled = getIsProductsEnabled(account);
    if (currentStep === WIZARD_STEP.PRODUCTS) {
      return getStepHeadingHtml("prl.wizard.select.products.text");
    }
    if (currentStep === WIZARD_STEP.ROLES) {
      return (
        <>
          {isProductsEnabled
            ? getSelectedOptionsHtml("prl.wizard.selected.products.text", selectedProducts)
            : ``}
          {isRolesEnabled ? getStepHeadingHtml("prl.wizard.select.roles.text") : ``}
        </>
      );
    }
    if (currentStep === WIZARD_STEP.LEVELS) {
      return (
        <>
          {isProductsEnabled
            ? getSelectedOptionsHtml("prl.wizard.selected.products.text", selectedProducts)
            : ``}
          {isRolesEnabled
            ? getSelectedOptionsHtml("prl.wizard.selected.roles.text", selectedRoles)
            : ``}
        </>
      );
    }
    return ``;
  };

  const getStartView = () => {
    return (
      <>
        <section className={styles.primePrlStartContainer}>
          <div className={styles.primePrlStartImage}>
            {PRL_WIZARD_SVG(GetTranslation("prl.header.image.text"))}
          </div>
          <div className={styles.primePrlStartLabel}>
            <h1 id="start-header">{GetTranslation("prl.start.heading")}</h1>
            <p>{GetTranslation("prl.start.heading.extra")}</p>
            <button className={styles.primePrlDoneButton} onClick={startWizard}>
              {GetTranslation("prl.start.configure.button.text")}
            </button>
          </div>
        </section>
      </>
    );
  };

  const getWizardView = () => {
    const isNextEnabled = isNextButtonEnable();
    const isRolesEnabled = getIsRolesEnabled(account);
    const isProductsEnabled = getIsProductsEnabled(account);
    let selecteAtleastOneStringType = "prl.roles.text.singular";
    if (currentStep === WIZARD_STEP.PRODUCTS) {
      selecteAtleastOneStringType = "prl.products.text.singular";
    }

    const selectAtLeatOneHTML = !isNextEnabled
      ? GetTranslationReplaced(
          "prl-lever-select-at-least-one",
          GetTranslation(selecteAtleastOneStringType, true)
        )
      : ``;

    const levelSelectorHtml = currentStep === WIZARD_STEP.LEVELS ? getLevelSelectorHtml() : ``;

    const backButtonHtml =
      currentStepIndex > 0 && numberOfSteps > 1 ? (
        <button
          onClick={proceedBack}
          className={`${styles.primePrlDoneButton} ${styles.primePrlSecondaryButton}`}
          disabled={isSubmitInProgress}
        >
          {GetTranslation("back")}
        </button>
      ) : (
        ``
      );

    const nextOrFinishButtonHtml =
      currentStepIndex === numberOfSteps - 1 ? (
        <button
          className={styles.primePrlDoneButton}
          disabled={!isNextEnabled || isSubmitInProgress}
          onClick={submitRecommendations}
        >
          {isSubmitInProgress ? (
            <span
              id="loader"
              data-automationid="loader"
              className={styles.primePrlSubmitLoader}
            ></span>
          ) : (
            GetTranslation("prl.finish.text")
          )}
        </button>
      ) : (
        <button
          className={styles.primePrlDoneButton}
          onClick={proceedToNextStep}
          disabled={!isNextEnabled}
        >
          {GetTranslation("prl.next.text")}
        </button>
      );

    const arrowHtml =
      isRolesEnabled && isProductsEnabled ? (
        <span className={styles.primePrlArrowRight}></span>
      ) : (
        ``
      );

    const svgTemplate = (
      <div className={styles.primePrlSvg}>
        {PRL_WIZARD_SVG_SMALL()}
        <div></div>
      </div>
    );
    const currentStepLeftContainerHtml = getLeftContainerStepHtml();
    const chipsHtml = getChipsSelectorHtml();
    const isChooseProductEnabled =
      currentStep === WIZARD_STEP.PRODUCTS ||
      (currentStep === WIZARD_STEP.LEVELS && !isRolesEnabled);
    const isChooseRoleEnabled =
      currentStep === WIZARD_STEP.ROLES || (currentStep === WIZARD_STEP.LEVELS && isRolesEnabled);
    return (
      <div className={styles.primePrlBody}>
        <div className={`${styles.primePrlChild} ${styles.primePrlLeft}`}>
          <div className={styles.primePrlStepContainer}>
            {isProductsEnabled ? (
              <span
                className={`${styles.primePrlStep} ${isChooseProductEnabled && styles.primePrlStepCurrent}`}
                id={WIZARD_STEP.PRODUCTS}
                tabIndex={0}
                aria-current={isChooseProductEnabled ? "step" : "false"}
              >
                {GetTranslation("prl.wizard.choose.products", true)}
              </span>
            ) : (
              ``
            )}
            {arrowHtml}
            {isRolesEnabled ? (
              <span
                className={`${styles.primePrlStep} ${isChooseRoleEnabled && styles.primePrlStepCurrent}`}
                id={WIZARD_STEP.ROLES}
                tabIndex={0}
                aria-current={isChooseRoleEnabled ? "step" : "false"}
              >
                {GetTranslation("prl.wizard.choose.roles", true)}
              </span>
            ) : (
              ``
            )}
          </div>
          <div className={styles.primePrlStepSeparator}>{currentStepLeftContainerHtml}</div>
          {svgTemplate}
        </div>
        <div className={`${styles.primePrlChild} ${styles.primePrlRight}`}>
          <div className={styles.primePrlRightContent}>
            {chipsHtml} {levelSelectorHtml}
          </div>
          <div className={styles.primeButtonsContainer}>
            <div className={styles.primeButtonsLabel}>{selectAtLeatOneHTML}</div>
            <div className={styles.primeButtonsChild}>
              {backButtonHtml} {nextOrFinishButtonHtml}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const getErrorView = () => {
    return (
      <section className={styles.primePrlErrorContainer}>
        <div className={styles.primePrlErrorMessageContainer}>
          {PRL_WIZARD_ERROR_SVG()}
          <h2>{GetTranslation("prl.error.text")}</h2>
          <p>{GetTranslation("prl.error.info")}</p>
        </div>
      </section>
    );
  };

  const getLoadingView = () => {
    return (
      <section className={styles.primePrlErrorContainer}>
        <div
          className={styles.primePrlModalLoader}
          style={{ backgroundImage: `url(${LoadingButton})` } as React.CSSProperties}
        ></div>
      </section>
    );
  };

  const getCurrentViewHtml = () => {
    if (currentView === POPUP_VIEW.WIZARD) {
      return getWizardView();
    }
    if (currentView === POPUP_VIEW.ERROR) {
      return getErrorView();
    }
    if (currentView === POPUP_VIEW.LOADING) {
      return getLoadingView();
    }
    return getStartView();
  };

  return (
    <>
      <div
        tabIndex={-1}
        className={styles.primePrlOverlay}
        style={{ backgroundImage: `url(${PrlBg})` } as React.CSSProperties}
      >
        <div className={styles.primePrlDialog} role="dialog" aria-modal="true">
          {getCurrentViewHtml()}
        </div>
      </div>
    </>
  );
};

export default PrlWizard;
