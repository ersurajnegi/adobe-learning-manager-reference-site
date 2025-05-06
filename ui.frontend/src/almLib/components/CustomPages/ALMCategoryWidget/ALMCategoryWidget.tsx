import { useCallback, useEffect } from "react";
import { CARD_WIDTH, WidgetType, CARD_WIDTH_EXCLUDING_PADDING, ZERO } from "../../../utils/widgets/common";
import { CategorySource, CategoryWidgetAttributes, CustomWidget, PrimeAccount } from "../../../models";
import { getALMConfig } from "../../../utils/global";
import styles from "./ALMCategoryWidget.module.css";
import { GetTranslation } from "../../../utils/translationService";
import { useUserContext } from "../../../contextProviders/userContextProvider";
import { useALMCategoryWidget } from "../../../hooks/customPages/useALMCategoryWidget";
import { ALMCategoryCard } from "../ALMCategoryCard";
import StripHeader from "./StripHeader";
import { useStripScroll } from "../../../hooks/customPages/useStripScroll";
import ALMLearningObjectWidget from "../ALMLearningObjectWidget/ALMLearningObjectWidget";

const nameId = "cb-name";
const cardContainerId = "cb-cardHolder";

const ALMCategoryWidget: React.FC<{
  widget: CustomWidget;
  disableLinks?: boolean;
}> = ({ widget, disableLinks }) => {
  const { user } = useUserContext() || {};
  const account = user.account as PrimeAccount;
  
  const {
    fetchingData,
    items,
    fetchMore,
    firstFetchDone,
    containerHeight,
    itemsPerPage,
    searchString,
    hideList,
    updateState,
  } = useALMCategoryWidget(widget as any, account);

  const homePageLayoutConfig = getALMConfig();
  const cardWidth = CARD_WIDTH;
  const heading = GetTranslation(`${widget.id}.title`);
  const widgetDescription = GetTranslation(`${widget.id}.description`);
  const config = homePageLayoutConfig as any;
  
  const {
    rollContainer,
    onScroll,
    rollAPage,
    isLeftNavIconDisabled,
    isRightNavIconDisabled,
  } = useStripScroll({
    itemsPerPage,
    cardWidth,
    items,
    fetchingData,
    fetchMore,
    searchString,
  });

  const categoryWidgetWidth = rollContainer.current?.clientWidth;
  useEffect(() => {
    fetchMore(searchString);
  }, []);

  useEffect(() => {
    if (
      firstFetchDone &&
      items.length === 0
    ) {
      updateState({ hideList: true });
    }
  }, [firstFetchDone, items.length]);

  // const getLoadingCards = useCallback(() => {
  //   const arr = [0,0,0,0];
  //   return <div
  //         className={styles.stripCardContainerPage}
  //         style={{
  //           height: containerHeight,
  //         }}
  //       >
  //           <div
  //               className={styles.stripCardContainerPageRow}
  //               style={{ paddingTop: `${0}px` }}
  //             >
  //               <ul className={styles.cardRow}>
  //                 {arr.map((element, idx) => {
  //                   return (
  //                     <li
  //                       key={idx}
  //                       data-index={idx}
  //                     >
  //                       <div className={styles.loadingCard}>
  //                         {getALMConfig()._cardProperties.cardLoadingImage}
  //                       </div>
  //                     </li>
  //                   );
  //                 })}
  //               </ul>
  //             </div>
  //       </div>
  // }, [itemsPerPage]);

  const rowTemplate = useCallback((items: any) => {
    return (
      <div className={styles.stripCardContainerRow}>
        <ul className={styles.cardRow}>
          {items.map((item: any, idx: number) => {
            return (
              <li
                key={`${item.id}_${widget.widgetRef}`}
                data-index={idx}
              >
                <div className={`${styles.loCard} ${styles.catalogCard}`}>
                  {getItemTemplate(item, idx)}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }, []);

  const getItemTemplate = (item: any, index: number) => {
    const attributes = widget.attributes as CategoryWidgetAttributes;
    const hideImage = !(attributes?.showImage);
    const hideDescription = !(attributes?.showDescription);
    
    return (
      <ALMCategoryCard 
        item={item}
        index={index}
        source={attributes?.source as CategorySource}
        hideDescription={hideDescription} 
        hideImage={hideImage} 
        disableLinks={disableLinks}
      />
    );
  };

  useEffect(() => {
    const noCardsWithGap = categoryWidgetWidth ? Math.floor((categoryWidgetWidth) / CARD_WIDTH) : ZERO;
    const cardWithoutGap = categoryWidgetWidth ? Math.floor((categoryWidgetWidth - noCardsWithGap*CARD_WIDTH) / CARD_WIDTH_EXCLUDING_PADDING) : ZERO;
    updateState({ itemsPerPage: categoryWidgetWidth ? noCardsWithGap+cardWithoutGap : ZERO });
  }, [categoryWidgetWidth]);


  return (
    <section
      aria-labelledby={nameId}
      id={widget.id}
    >
      <StripHeader 
        heading={heading}
        widgetId={widget.id}
        widgetDescription={widgetDescription}
        isLeftNavIconDisabled={isLeftNavIconDisabled()}
        isRightNavIconDisabled={isRightNavIconDisabled()}
        rollAPage={rollAPage}
      />
      <div
        id={cardContainerId}
        data-automationid={cardContainerId}
        className={styles.stripCardContainer}
        tabIndex={-1}
        ref={rollContainer}
        onScroll={onScroll}
        style={{
          height: containerHeight,
        }}
      >
        {rowTemplate(items)}
        {/* {fetchingData && getLoadingCards()} */}
      </div>
    </section>
  );
};

export default ALMCategoryWidget; 