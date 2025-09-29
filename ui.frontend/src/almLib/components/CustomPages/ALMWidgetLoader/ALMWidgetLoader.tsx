import styles from './ALMWidgetLoader.module.css';

const ALMWidgetLoader = () => {
  return (
    <div className={styles.loaderSection}>
      <div className={styles.loadingContainer}></div>
    </div>
  );
};

export default ALMWidgetLoader;
