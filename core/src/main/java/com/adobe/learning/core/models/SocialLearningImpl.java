/*
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/

package com.adobe.learning.core.models;

import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.models.annotations.DefaultInjectionStrategy;
import org.apache.sling.models.annotations.Model;
import org.apache.sling.models.annotations.injectorspecific.ValueMapValue;

@Model(
    adaptables = {Resource.class, SlingHttpServletRequest.class},
    adapters = {SocialLearning.class},
    resourceType = {SocialLearningImpl.RESOURCE_TYPE},
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL)
public class SocialLearningImpl implements SocialLearning {

  protected static final String RESOURCE_TYPE = "learning/components/socialLearning";

  @ValueMapValue String enableSocialLearning;

  @Override
  public String getEnableSocialLearning() {
    return enableSocialLearning;
  }

  @ValueMapValue String showExploreButton;

  @Override
  public String getShowExploreButton() {
    return showExploreButton;
  }

  @ValueMapValue String maxPosts;

  @Override
  public String getMaxPosts() {
    return maxPosts;
  }

  @ValueMapValue String showUserMentions;

  @Override
  public String getShowUserMentions() {
    return showUserMentions;
  }

  @ValueMapValue String showPostTimestamps;

  @Override
  public String getShowPostTimestamps() {
    return showPostTimestamps;
  }

  @ValueMapValue String enablePostNavigation;

  @Override
  public String getEnablePostNavigation() {
    return enablePostNavigation;
  }

  @ValueMapValue String heading;

  @Override
  public String getHeading() {
    return heading;
  }

  @ValueMapValue String disableLinks;

  @Override
  public String getDisableLinks() {
    return disableLinks;
  }
}
