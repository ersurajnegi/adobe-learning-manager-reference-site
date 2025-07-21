/***
 *
 * Please Do not use this Component.
 */
import styles from './BadgeList.module.css';
import { BadgeElement } from '../BadgeElement';
import { useState } from 'react';
import { GetTranslation, GetTranslationReplaced, GetTranslationsReplaced } from '../../../utils/translationService';
import { useUserContext } from '../../../contextProviders/userContextProvider';
import { RestAdapter } from '../../../utils/restAdapter';
import { getALMConfig } from '../../../utils/global';

const BadgeList = (props: any) => {
  const { badges, handleDownloadPdfClick, handleDownloadImgClick } = props;
  const [downloadNum, setDownloadNum] = useState(0);
  const { user } = useUserContext() || {};
  const accountId = user.account?.id;
  const userId = user?.userId;
  const HOST_URL = getALMConfig().almBaseURL;

  const handleUpdateBadge = async () => {
    console.log('update badge clicked');
    // const body = {
    // }
    // const response = await RestAdapter.post({
    //   url: `${HOST_URL}/api/bl/v1/account/${accountId}/user/${userId}/updateBadges`,
    //   body: body.toString(),
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json;charset=UTF-8',
    //   },
    // });
    // console.log(response);
  }
  return (
    <>
      <div className={styles.rightaligned}>

        <div className={styles.downloadicons}>
          {!downloadNum
            ? GetTranslation('alm.text.downloadAll')
            : GetTranslation('alm.text.download')
          }
          <div className={styles.downloadoptions}>
            <div className={styles.downloadlink}>
              <a
                href={`${HOST_URL}/downloadapi/bl/v1/account/${accountId}/user/${userId}/downloadbadgerecords`}
                target="_blank"
                className={styles.alignRight}
                tabIndex={0}
                aria-label={
                  downloadNum
                    ? GetTranslationsReplaced('alm.badge.downloadNumPdf', { downloadNum })
                    : GetTranslation('alm.badge.downloadAllPdf', true)
                }
              >
                {downloadNum
                  ? GetTranslationsReplaced('alm.text.pdfNum', { num: downloadNum })
                  : GetTranslation('alm.text.pdf', true)}
              </a>
            </div>
            <div className={styles.downloadlink}>
              <span>| </span>
              <a
                href={`${HOST_URL}/bl/v1/account/${accountId}/user/${userId}/downloadbadges`}
                target="_blank"
                className={styles.alignRight}
                tabIndex={0}
                aria-label={
                  downloadNum
                    ? GetTranslationsReplaced('alm.badge.downloadNumImg', { downloadNum })
                    : GetTranslation('alm.badge.downloadAllImg', true)
                }
              >
                {downloadNum
                  ? GetTranslationsReplaced('alm.text.badgeNum', { num: downloadNum })
                  : GetTranslation('alm.text.badge', true)}
              </a>
            </div>
            {downloadNum > 0 && (
              <a
                className={styles.alignRight}
                tabIndex={0}
                aria-label={GetTranslation('alm.badge.update', true)}
                onClick={handleUpdateBadge}
              >
                {GetTranslation('alm.text.update', true)}
              </a>
            )}
          </div>
        </div>
      </div>
      <div className={styles.badgelist}>
        <ul className={styles.list}>
          {badges?.map((el: any) => (
            <li key={el.id}>
              <BadgeElement
                id={el.id}
                badge={el.badge}
                dateAchieved={el.dateAchieved}
                loModel={el.model}
                num={downloadNum}
                setNum={setDownloadNum}
                handleDownloadPdfClick={handleDownloadPdfClick}
                handleDownloadImgClick={handleDownloadImgClick}
              />
            </li>
          ))}
          <li><div className={styles.new}></div></li>
        </ul>
      </div>
    </>
  );
};

export default BadgeList;
