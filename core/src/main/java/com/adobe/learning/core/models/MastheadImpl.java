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
import com.adobe.cq.export.json.ExporterConstants;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.models.annotations.Default;
import org.apache.sling.models.annotations.Exporter;
import org.apache.sling.models.annotations.Model;
import org.apache.sling.models.annotations.injectorspecific.SlingObject;
import org.apache.sling.models.annotations.injectorspecific.ValueMapValue;

import javax.annotation.PostConstruct;

/**
 * Sling Model Implementation for Masthead Widget
 */
@Model(
    adaptables = {SlingHttpServletRequest.class, Resource.class},
    adapters = {Masthead.class, ComponentExporter.class},
    resourceType = MastheadImpl.RESOURCE_TYPE
)
@Exporter(
    name = ExporterConstants.SLING_MODEL_EXPORTER_NAME,
    extensions = ExporterConstants.SLING_MODEL_EXTENSION
)
public class MastheadImpl implements Masthead {

    protected static final String RESOURCE_TYPE = "learning/components/masthead";

    @SlingObject
    private SlingHttpServletRequest request;

    @SlingObject
    private Resource resource;

    @ValueMapValue
    @Default(values = "Learning Platform")
    private String heading;

    @ValueMapValue
    @Default(values = "false")
    private String disableLinks;

    @ValueMapValue
    @Default(values = "true")
    private String showSearch;

    @ValueMapValue
    @Default(values = "true")
    private String showNotifications;

    @ValueMapValue
    @Default(values = "true")
    private String showUserMenu;

    @ValueMapValue
    @Default(values = "")
    private String logoUrl;

    @ValueMapValue
    @Default(values = "#ffffff")
    private String backgroundColor;

    @PostConstruct
    protected void init() {
        // Initialize any required logic here
    }

    @Override
    public String getHeading() {
        return heading;
    }

    @Override
    public String getDisableLinks() {
        return disableLinks;
    }

    @Override
    public String getShowSearch() {
        return showSearch;
    }

    @Override
    public String getShowNotifications() {
        return showNotifications;
    }

    @Override
    public String getShowUserMenu() {
        return showUserMenu;
    }

    @Override
    public String getLogoUrl() {
        return logoUrl;
    }

    @Override
    public String getBackgroundColor() {
        return backgroundColor;
    }

    @Override
    @JsonProperty(ExporterConstants.SLING_MODEL_EXPORTER_NAME)
    public String getExportedType() {
        return MastheadImpl.RESOURCE_TYPE;
    }
}
