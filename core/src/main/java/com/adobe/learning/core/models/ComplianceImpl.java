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
    adapters = {Compliance.class},
    resourceType = {ComplianceImpl.RESOURCE_TYPE},
    defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL)
public class ComplianceImpl implements Compliance {

  protected static final String RESOURCE_TYPE = "learning/components/compliance";

  @ValueMapValue String showComplianceLabel;

  @Override
  public String getShowComplianceLabel() {
    return showComplianceLabel;
  }

  @ValueMapValue String complianceLabelDefaultValueId;

  @Override
  public String getComplianceLabelDefaultValueId() {
    return complianceLabelDefaultValueId;
  }

  @ValueMapValue String numCards;

  @Override
  public String getNumCards() {
    return numCards;
  }

  @ValueMapValue String showDeadlines;

  @Override
  public String getShowDeadlines() {
    return showDeadlines;
  }

  @ValueMapValue String showDonutChart;

  @Override
  public String getShowDonutChart() {
    return showDonutChart;
  }

  @ValueMapValue String showSessionsList;

  @Override
  public String getShowSessionsList() {
    return showSessionsList;
  }

  @ValueMapValue String maxEnrollments;

  @Override
  public String getMaxEnrollments() {
    return maxEnrollments;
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
