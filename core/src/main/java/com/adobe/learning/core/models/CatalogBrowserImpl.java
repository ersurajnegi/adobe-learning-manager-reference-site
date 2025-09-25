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
 * Sling Model Implementation for Catalog Browser Widget
 */
@Model(
    adaptables = {SlingHttpServletRequest.class, Resource.class},
    adapters = {CatalogBrowser.class, ComponentExporter.class},
    resourceType = CatalogBrowserImpl.RESOURCE_TYPE
)
@Exporter(
    name = ExporterConstants.SLING_MODEL_EXPORTER_NAME,
    extensions = ExporterConstants.SLING_MODEL_EXTENSION
)
public class CatalogBrowserImpl implements CatalogBrowser {

    protected static final String RESOURCE_TYPE = "learning/components/catalogBrowser";

    @SlingObject
    private SlingHttpServletRequest request;

    @SlingObject
    private Resource resource;

    @ValueMapValue
    @Default(values = "Browse Catalog")
    private String heading;

    @ValueMapValue
    @Default(values = "false")
    private String disableLinks;

    @ValueMapValue
    @Default(values = "12")
    private String numItems;

    @ValueMapValue
    @Default(values = "true")
    private String showFilters;

    @ValueMapValue
    @Default(values = "true")
    private String showCategories;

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
    public String getNumItems() {
        return numItems;
    }

    @Override
    public String getShowFilters() {
        return showFilters;
    }

    @Override
    public String getShowCategories() {
        return showCategories;
    }

    @Override
    @JsonProperty(ExporterConstants.SLING_MODEL_EXPORTER_NAME)
    public String getExportedType() {
        return CatalogBrowserImpl.RESOURCE_TYPE;
    }
}
