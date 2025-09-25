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
 * Sling Model for Leaderboard Widget
 */
public interface Leaderboard extends ComponentExporter {

    /**
     * @return the heading for the leaderboard widget
     */
    String getHeading();

    /**
     * @return the disable links setting
     */
    String getDisableLinks();

    /**
     * @return the number of items to display
     */
    String getNumItems();

    /**
     * @return the time period for leaderboard
     */
    String getTimePeriod();

    /**
     * @return the show badges setting
     */
    String getShowBadges();

    /**
     * @return the show points setting
     */
    String getShowPoints();

    /**
     * @return the show rank setting
     */
    String getShowRank();

    @Override
    default String getExportedType() {
        return "learning/components/leaderboard";
    }
}
