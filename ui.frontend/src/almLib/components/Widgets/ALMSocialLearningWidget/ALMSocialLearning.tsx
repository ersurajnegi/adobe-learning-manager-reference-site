/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/

import styles from "./ALMSocialLearning.module.css";
//navya - need to update
import {SOCIAL_EMPTY_STATE, DEFAULT_USER_AVATAR_SVG} from '../../../utils/inline_svg';
import {GetAllBoardsPageLink, GetPostsLink, SendLinkEvent} from '../../../utils/widgets/base/EventHandlingBase';
import {CARD_HEIGHT_UPDATED, CARD_WIDTH_EXCLUDING_PADDING, CARD_WIDTH_UPDATED, WIDGET_HEIGHT, Widget} from '../../../utils/widgets/common';
import {
  GetTranslation,
  GetTranslationReplaced,
  GetTranslationsReplaced,
} from '../../../utils/translationService';
import {GetFormattedDate, handleLinkClick} from '../../../utils/widgets/utils';

import { useSocialLearning } from "../../../hooks/widgets/socialLearning/useSocialLearning";
import { useIntl } from "react-intl";
import { getWidgetConfig } from "../../../utils/global";

const secondsInSevenDays = 604800;

const ALMSocialLearning: React.FC<{
  widget: Widget
}> = ({widget}) => {

  const {
    posts,
    showExploreBox,
    emptyView
    } = useSocialLearning();

  const { locale } = useIntl();  
  const hideExploreButton = emptyView || showExploreBox;
  
  function isSocialLinkDisabled() {
    const config = getWidgetConfig();
    return config?.disableLinks || config?.disableSocialWidgetLink;
  }


  function onExploreClick() {
    if (!isSocialLinkDisabled()) {
      SendLinkEvent(`${GetAllBoardsPageLink()}#social/all-boards`);
    }
  }

  function getTimeAgoString(_postUpdatedDate: string) {
    const seconds = (new Date().getTime() - new Date(_postUpdatedDate).getTime()) / 1000;
    if (seconds > secondsInSevenDays) {
      return GetTranslation('social.week.ago');
    } else {
      return GetFormattedDate(_postUpdatedDate, locale);
    }
  }

  function renderEmptyCard() {
    return (
    <figure className={styles.social_empty_body}>
          {SOCIAL_EMPTY_STATE()}
          <div className={styles.social_empty_content}>
            <p className={styles.social_emptyCard_connectPeers}>{GetTranslation(`social.explore.message1`)}</p>
            <button onClick={onExploreClick}
                className={styles.social_emptyCard_explore} data-automationid={`social_explore-button`}>{GetTranslation(`social.explore.message2`,true)}</button>
          </div>
        </figure>
        );
  }
  

  return (
  <div className={styles.social_learning_widget}
       style={{width:`${CARD_WIDTH_EXCLUDING_PADDING}px`, height:`${WIDGET_HEIGHT}px`}}
       data-automationid="socialContainer">
    <h2
      id="socialHeader"
      data-automationid="socialHeader"
      title={GetTranslation('socialFeed', true)}
      className={`${styles.socialHeader} ${emptyView ? styles.socialHeader_center : ''}`}
      role="heading"
    >
      {GetTranslation('socialFeed', true)}
    </h2>
  <section
    id="socialContainer"
    style={{height:`${CARD_HEIGHT_UPDATED}px`}}
    role="complementary"
    aria-labelledby="socialHeader"
    data-automationid="socialCard"
    tabIndex={0}>
    {!emptyView
      ? <section className={styles.posts} data-automationid="posts_section">
            <div className={styles.posts_list} data-automationid="social_posts-list"
            >{posts.map((post, index) => {
              let postText = post.text;
              if (!postText) {
                postText = GetTranslation('sharedAFile');
              }
              const avatarUrl = post.createdBy.avatarUrl;
              let showDefaultImg = false;
              if (!avatarUrl || avatarUrl.includes('default_user_avatar.svg')) {
                showDefaultImg = true;
              }
              const dateUpdatedStr = getTimeAgoString(post.dateUpdated);
              const createdBy =
                post.createdBy.state != 'DELETED'
                  ? post.createdBy.name
                  : GetTranslation('user.name.anonymous');
              return <a
                href="javascript:void(0)"
                className={styles.postContainer}
                key={index}
                id={index.toString()}
                data-automationid={`social_post ${index.toString()}`}
                style={{ pointerEvents: isSocialLinkDisabled() ? 'none' : 'auto' }}
                onClick={(event) => handleLinkClick(event, `${GetPostsLink()}?boardId=${post.parent.id}&postId=${post.id}`)}
                aria-label={GetTranslationsReplaced('text.viewPost', {
                  postNum: index + 1,
                  postedBy: createdBy,
                })}
              >
              <div className={styles.post}>
                  <div className={styles.social_metadata}>
                    <div className={styles.social_profile} data-automationid="user_profile">
                      {showDefaultImg || post.createdBy.state == 'DELETED'
                        ? DEFAULT_USER_AVATAR_SVG(GetTranslation('profilePic'))
                        : <img
                            className={styles.social_profileImage}
                            alt={GetTranslation('profilePic')}
                            src={avatarUrl}
                          />}
                    </div>

                  <div className={styles.social_userInfo}>
                    <div className={styles.sr_only}>
                      {GetTranslationReplaced('text.postedBy', createdBy)}
                    </div>
                    <div
                        aria-hidden="true"
                        data-automationid={`userName-${createdBy}`}
                        className={styles.social_userName}
                      >
                      {createdBy}
                    </div>
                    <div className={styles.sr_only}>
                      {GetTranslationReplaced('text.posted', dateUpdatedStr)}
                    </div>
                    <div aria-hidden="true" className={styles.datePosted} data-automationid={`updatedOn-${dateUpdatedStr}`}>{dateUpdatedStr}</div>
                  </div>
                </div>

                <div
                    aria-hidden="true"
                    data-automationid={`text-${createdBy}`}
                    className={styles.text_box}
                  >
                    {postText}
                </div>
                <div className={styles.sr_only}>{postText}</div>
              </div>
            </a>
            })}
            {showExploreBox && <div className={styles.social_explore} data-automationid={`social_explore`}>
              <p 
                className={styles.social_exploreBox_connectPeers}
                data-automationid="social_explore_message">
                  {GetTranslation(`social.explore.message1`)}</p>
              <button onClick={onExploreClick}
                  className={styles.social_exploreBlox_explore} 
                  data-automationid="social_explore-button">
                    {GetTranslation(`social.explore.message2`,true)}</button>
              </div>}
            </div>
        </section>
    : renderEmptyCard()}
    </section>
    {isSocialLinkDisabled()
      ? ''
      : !hideExploreButton && (
          <button className={styles.social_actionText} onClick={onExploreClick} data-automationid={`social_explore-button`}>
            {GetTranslation('alm.text.explore')}
          </button>
        )}
        </div>);
  };
  
  export default ALMSocialLearning;
