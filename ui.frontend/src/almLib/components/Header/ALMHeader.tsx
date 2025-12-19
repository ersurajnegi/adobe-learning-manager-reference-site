import { useState } from 'react';
import { useIntl } from 'react-intl';
import styles from './ALMHeader.module.css';
import SearchIcon from '../../assets/images/search.svg';
import { getALMObject } from '../../utils/global';

export interface ALMHeaderProps {
  accountJson: string;
  className?: string;
}

interface AccountData {
  data?: {
    attributes?: {
      logoUrl?: string;
      name?: string;
      logoStyling?: string;
    };
    registrationProfile?: {
      signUpURL?: string;
      signInURL?: string;
    };
  };
}

const ALMHeader = ({ accountJson, className = '' }: ALMHeaderProps) => {
  const { formatMessage } = useIntl();
  const [searchText, setSearchText] = useState('');

  const parsedData: AccountData = JSON.parse(accountJson);
  const attributes = parsedData.data?.attributes || {};
  const registrationProfile = parsedData.data?.registrationProfile || {};

  const companyLogo = attributes.logoUrl || '';
  const companyName = attributes.name || '';
  const logoStyling = attributes.logoStyling || 'LOGO_NAME';
  const showLogo = logoStyling.includes('LOGO');
  const showName = logoStyling.includes('NAME');
  const signUpURL = registrationProfile.signUpURL || '';

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
  };

  const navigateToCatalog = () => {
    const almObject = getALMObject();
    if (almObject?.navigateToCatalogPage) {
      almObject.navigateToCatalogPage({ searchText });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateToCatalog();
  };

  const renderLogoSection = () => (
    <div className={styles.logoSection}>
      {showLogo && companyLogo && (
        <img
          src={companyLogo}
          alt={
            companyName ||
            formatMessage({ id: 'alm.header.companyLogo', defaultMessage: 'Company logo' })
          }
          className={styles.companyLogo}
        />
      )}
      {showName && companyName && <span className={styles.companyName}>{companyName}</span>}
    </div>
  );

  const renderSearchBar = () => {
    return (
      <form className={styles.searchContainer} onSubmit={handleSearchSubmit}>
        <div className={styles.searchInputWrapper}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search"
            value={searchText}
            onChange={handleSearchChange}
            aria-label={formatMessage({ id: 'alm.header.search' })}
          />
          <button
            type="submit"
            className={styles.searchButton}
            aria-label={formatMessage({ id: 'alm.header.search' })}
          >
            <img src={SearchIcon} alt="" className={styles.searchIcon} />
          </button>
        </div>
      </form>
    );
  };

  const renderSignUpButton = () => {
    if (!signUpURL) return null;

    return (
      <a
        href={signUpURL}
        className={styles.signUpButton}
        aria-label={formatMessage({ id: 'alm.header.signUp' })}
      >
        {formatMessage({ id: 'alm.header.signUp' })}
      </a>
    );
  };

  return (
    <header className={`${styles.headerContainer} ${className}`}>
      <div className={styles.headerContent}>
        {renderLogoSection()}
        <div className={styles.actionsSection}>
          {renderSearchBar()}
          {renderSignUpButton()}
        </div>
      </div>
    </header>
  );
};

export default ALMHeader;
