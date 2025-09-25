/**
 * Copyright 2021 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
package com.adobe.learning.core.models;

import com.adobe.cq.export.json.ComponentExporter;

/**
 * Sling Model for Recommendations Widget
 */
public interface Recommendations extends ComponentExporter {

    /**
     * @return the heading for the recommendations widget
     */
    String getHeading();

    /**
     * @return the disable links setting
     */
    String getDisableLinks();

    /**
     * @return the number of recommendations to show
     */
    String getNumRecommendations();

    /**
     * @return the recommendation type
     */
    String getRecommendationType();

    /**
     * @return the show reasons setting
     */
    String getShowReasons();

    /**
     * @return the show skills setting
     */
    String getShowSkills();

    /**
     * @return the show ratings setting
     */
    String getShowRatings();

    @Override
    default String getExportedType() {
        return "learning/components/recommendations";
    }
}
