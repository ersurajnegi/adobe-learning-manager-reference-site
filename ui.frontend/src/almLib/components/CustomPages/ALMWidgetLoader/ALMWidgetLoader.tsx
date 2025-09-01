import styles from './ALMWidgetLoader.module.css';

const ALMWidgetLoader = ({ isHomePage = false }: { isHomePage?: boolean }) => {
  return (
    <div
      className={`${styles.loaderSection} ${isHomePage ? styles.homePageLoader : styles.widgetLoader}`}
    >
      <div className={styles.loadingContainer}></div>
    </div>
  );
};

export default ALMWidgetLoader;
