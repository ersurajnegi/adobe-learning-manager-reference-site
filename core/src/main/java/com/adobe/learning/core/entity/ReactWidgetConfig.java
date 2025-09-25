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

package com.adobe.learning.core.entity;

import java.util.Collections;
import java.util.List;

public class ReactWidgetConfig {

    private String name;
    private String type;
    private String componentPath;
    private String containerClass;
    private String description;
    private List<ReactWidgetProperty> properties;

    public ReactWidgetConfig() {}

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getComponentPath() {
        return componentPath;
    }

    public void setComponentPath(String componentPath) {
        this.componentPath = componentPath;
    }

    public String getContainerClass() {
        return containerClass;
    }

    public void setContainerClass(String containerClass) {
        this.containerClass = containerClass;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<ReactWidgetProperty> getProperties() {
        return properties != null ? Collections.unmodifiableList(properties) : Collections.emptyList();
    }

    public void setProperties(List<ReactWidgetProperty> properties) {
        this.properties = properties != null ? properties : Collections.emptyList();
    }
}
