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
import {DEFAULT_USER_AVATAR_SVG} from '../../../utils/inline_svg';
import {GetAllBoardsPageLink, GetPostsLink, SendLinkEvent} from '../../../utils/widgets/base/EventHandlingBase';
import {CARD_HEIGHT_UPDATED, CARD_WIDTH_EXCLUDING_PADDING, CARD_WIDTH_UPDATED, WIDGET_HEIGHT, Widget} from '../../../utils/widgets/common';
import {
  GetTranslation,
  GetTranslationReplaced,
  GetTranslationsReplaced,
} from '../../../utils/translationService';
import {GetFormattedDate} from '../../../utils/widgets/utils';

import { useSocialLearning } from "../../../hooks/widgets/socialLearning/useSocialLearning";
import { useIntl } from "react-intl";


// navya - remove later
import compliance_empty_state from '../../../assets/images/compliance_empty_state.svg';
import { getWidgetConfig } from "../../../utils/global";

// navya - need to check 
// export class SocialLearningCEHelper extends WidgetCEHelperBase {
//   public getHTML(widget: Widget): TemplateResult {
//     return html`<social-learning
//       id=${widget.layoutAttributes!.id}
//       data-automationid=${widget.layoutAttributes!.id}
//       .widget=${widget}
//     ></social-learning>`;
//   }
//   public canInit(): boolean {
//     return GetPrimeAccount().enableSocialLearning;
//   }
//   public maxCards(): number {
//     return 1;
//   }
//   public getTranslatedSkipLinkMsg() {
//     return GetTranslation(this._skipLinkMsg, true);
//   }
// }

// RegisterCustomElement(
//   WIDGET_REF,
//   new SocialLearningCEHelper(
//     SOCIAL_LEARNING,
//     WidgetType.SOCIAL,
//     GetFixedDimensionRequirements(CARD_WIDTH_INCLUDING_PADDING, CARD_HEIGHT_INCLUDING_PADDING),
//     'text.skipToSocial'
//   )
// );

// @customElement(SOCIAL_LEARNING)

const secondsInSevenDays = 604800;

const ALMSocialLearning: React.FC<{
  widget: Widget
}> = ({ widget}) => {

  const {
    posts_lxpv,
    showExploreBox,
    emptyView
    } = useSocialLearning();

  const { locale } = useIntl();  
  const hideExploreButton = emptyView || showExploreBox;
  

  function isSocialLinkDisabled_lxpv() {
    const config = getWidgetConfig();
    return config?.disableLinks || config?.disableSocialWidgetLink;
  }


  function onExploreClick_lxpv() {
    if (!isSocialLinkDisabled_lxpv()) {
      SendLinkEvent(`${GetAllBoardsPageLink()}#social/all-boards`);
    }
  }
 
  // navya - need to check
  // function getWidgetType_lxpv(): WidgetType {
  //   if(!widget){
  //     return [] as any;
  //   }
  //   return GetCustomElement(widget.widgetRef).widgetType();
  // }

  function getTimeAgoString_lxpv(_postUpdatedDate: string) {
    const seconds = (new Date().getTime() - new Date(_postUpdatedDate).getTime()) / 1000;
    if (seconds > secondsInSevenDays) {
      return GetTranslation('social.week.ago');
    } else {
      return GetFormattedDate(_postUpdatedDate, locale);
    }
  }

  function renderEmptyCard_lxpv() {
    return <figure className="primelxp-social-empty-body" 
    >
            <img data-automationid="primelxp-social-empty-img" src={compliance_empty_state} alt={GetTranslation('social.empty', true)}></img>
            <div className="primelxp-social-empty-content">
            <p className="primelxp-social-emptyCard-message1">{GetTranslation(`social.explore.message1`)}</p>
            <button onClick={onExploreClick_lxpv}
            className="primelxp-social-emptyCard-message2" data-automationid={`primelxp-social-explore-button`}>{GetTranslation(`social.explore.message2`)}</button>
            </div>
        </figure>
        ;
  }
  

  return (
  <div className='primelxp-social-learning-widget'
       style={{width:`${CARD_WIDTH_EXCLUDING_PADDING}px`, height:`${WIDGET_HEIGHT}px`}}
       data-automationid="socialContainer">
    <h2
      id="primelxp-socialHeader"
      data-automationid="primelxp-socialHeader"
      title={GetTranslation('socialFeed', true)}
      className={`primelxp-socialHeader ${emptyView ? ' primelxp-socialHeader-center' : ''}`}
      role="heading"
    >
      {GetTranslation('socialFeed', true)}
    </h2>
  <section
    id="socialContainer"
    style={{height:`${CARD_HEIGHT_UPDATED}px`}}
    role="complementary"
    aria-labelledby="primelxp-socialHeader"
    data-automationid="primelxp-socialCard"
    tabIndex={0}>
    {!emptyView
      ? <section className="primelxp-posts">
            <div className="primelxp-posts-list" data-automationid="primelxp-social-posts-list"
            >{posts_lxpv.map((post, index) => {
              let postText = post.text;
              if (!postText) {
                postText = GetTranslation('sharedAFile');
              }
              const avatarUrl = post.createdBy.avatarUrl;
              let showDefaultImg = false;
              if (!avatarUrl || avatarUrl.includes('default_user_avatar.svg')) {
                showDefaultImg = true;
              }
              const dateUpdatedStr = getTimeAgoString_lxpv(post.dateUpdated);
              const createdBy =
                post.createdBy.state != 'DELETED'
                  ? post.createdBy.name
                  : GetTranslation('user.name.anonymous');
              return <a
                href="#"
                className="primelxp-postContainer" 
                key={index}
                id={index.toString()}
                data-automationid={`primelxp-social-post ${index.toString()}`}
                style={{ pointerEvents: isSocialLinkDisabled_lxpv() ? 'none' : 'auto' }}
                data-reflink={`${GetPostsLink()}?boardId=${post.parent.id}&postId=${post.id}`}
                aria-label={GetTranslationsReplaced('text.viewPost', {
                  postNum: index + 1,
                  postedBy: createdBy,
                })}
              >
              <div className="primelxp-post">
                  <div className="primelxp-social-metadata">
                    <div className="primelxp-social-profile">
                      {showDefaultImg || post.createdBy.state == 'DELETED'
                        ? DEFAULT_USER_AVATAR_SVG(GetTranslation('profilePic'))
                        : <img
                            className="primelxp-social-profileImage"
                            alt={GetTranslation('profilePic')}
                            src={avatarUrl}
                          />}
                    </div>

                  <div className="primelxp-social-userInfo">
                    <div className="primelxp-sr-only">
                      {GetTranslationReplaced('text.postedBy', createdBy)}
                    </div>
                    <div
                        aria-hidden="true"
                        data-automationid={`primelxp-userName-${createdBy}`}
                        className="primelxp-social-userName"
                      >
                      {createdBy}
                    </div>
                    <div className="primelxp-sr-only">
                      {GetTranslationReplaced('text.posted', dateUpdatedStr)}
                    </div>
                    <div aria-hidden="true" className="primelxp-datePosted">{dateUpdatedStr}</div>
                  </div>
                </div>


                <div
                    aria-hidden="true"
                    data-automationid={`primelxp-text-${createdBy}`}
                    className="primelxp-text"
                  >
                    {postText}
                </div>
                <div className="primelxp-sr-only">{postText}</div>

              </div>
            </a>
            })}
            {showExploreBox && <div className="primelxp-social-explore" data-automationid={`primelxp-social-explore`}>
              <p 
                className="primelxp-social-explore-message1">{GetTranslation(`social.explore.message1`)}</p>
              <button onClick={onExploreClick_lxpv}
                  className="primelxp-social-explore-message2" data-automationid={`primelxp-social-explore-button`}>{GetTranslation(`social.explore.message2`)}</button>
              </div>}
            </div>
        </section>
    : renderEmptyCard_lxpv()}
    </section>
    {isSocialLinkDisabled_lxpv()
      ? ''
      : !hideExploreButton && (
          <button className="primelxp-social-actionText" onClick={onExploreClick_lxpv} data-automationid={`primelxp-social-explore-button`}>
            {GetTranslation('alm.text.explore')}
          </button>
        )}
        </div>);
  };
  
  export default ALMSocialLearning;


  // navya - need to check
  // things pending

  // add empty state png
  // hardcoded colors
  // add automation ids
  // getTranslatedSkipLinkMsg, skip links
  // all accessibility things - images included
  // data-reflink={`${GetPostsLink()}?boardId=${post.parent.id}&postId=${post.id}`}