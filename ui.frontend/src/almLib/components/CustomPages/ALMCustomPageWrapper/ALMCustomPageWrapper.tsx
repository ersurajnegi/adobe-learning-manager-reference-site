import { useEffect, useState } from "react";
import { CustomPageConfig, ElementAlignmentValues, PrimePage } from "../../../models";
import styles from './ALMCustomPageWrapper.module.css';
import ALMCustomPage from "../ALMCustomPage/ALMCustomPage";
import { ALMLoader } from "../../Common/ALMLoader";
import { setupCustomPageTranslations } from "../../../utils/translationService";

interface ALMCustomPageWrapperProps {
  pageData?: PrimePage;
}
//this is the main component that will get the layout configuration and render the layout
const ALMCustomPageWrapper: React.FC<ALMCustomPageWrapperProps> = ({ pageData}) => {
  const [pageConfig, setPageConfig] = useState<CustomPageConfig | null>(null);
  useEffect(() => {
    setTimeout(() => {
      //Negi TODO: Need a useffect which will download pageConfigUrl json and pass it to AlmCustomPage
      //pageData.contentUrl
      //setUpTranslations
      // setupCustomPageTranslations(
      //   pageData!,
      //   test
      // );
      // setPageConfig(test);
    }, 1000);
  }, []);

  if (!pageConfig) {
    return (
      <div className={styles.almLoaderContainer}>
        <ALMLoader />
      </div>
    );
  }
  return (
    <>
      <ALMCustomPage config={{} as CustomPageConfig} />
    </>
  );
};

export default ALMCustomPageWrapper;
