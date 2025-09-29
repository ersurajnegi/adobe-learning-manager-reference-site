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

package com.adobe.learning.core.services;

import com.adobe.learning.core.entity.ReactWidgetConfig;
import com.adobe.learning.core.entity.ReactWidgetProperty;
import com.adobe.learning.core.entity.SelectOption;
import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonPrimitive;
import org.apache.http.osgi.services.HttpClientBuilderFactory;
import org.osgi.service.component.annotations.Component;
import org.osgi.service.component.annotations.Reference;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component(service = ReactWidgetConfigService.class, immediate = true)
public class ReactWidgetConfigService {

    private static final Logger LOGGER = LoggerFactory.getLogger(ReactWidgetConfigService.class);

    @Reference
    private HttpClientBuilderFactory clientBuilderFactory;

    private static final String CONFIG_URL = "/apps/learning/react-widgets-config.json";
    private static final long CACHE_DURATION = 3600000; // 1 hour
    private static long lastUpdated = 0;
    private static Map<String, ReactWidgetConfig> widgetConfigs = new HashMap<>();

    public ReactWidgetConfig getWidgetConfig(String widgetType) {
        long currentTime = System.currentTimeMillis();
        
        if (currentTime > lastUpdated + CACHE_DURATION || widgetConfigs.isEmpty()) {
            loadWidgetConfigs();
        }
        
        return widgetConfigs.get(widgetType);
    }

    public List<ReactWidgetConfig> getAllWidgetConfigs() {
        long currentTime = System.currentTimeMillis();
        
        if (currentTime > lastUpdated + CACHE_DURATION || widgetConfigs.isEmpty()) {
            loadWidgetConfigs();
        }
        
        return new ArrayList<>(widgetConfigs.values());
    }

    private void loadWidgetConfigs() {
        try {
            // Try to load from the JSON file
            String configResponse = loadConfigFromFile();
            if (configResponse != null && !configResponse.trim().isEmpty()) {
                parseWidgetConfigs(configResponse);
                lastUpdated = System.currentTimeMillis();
                LOGGER.info("Successfully loaded React widget configurations from file");
            } else {
                LOGGER.warn("Configuration file is empty or null");
            }
        } catch (Exception e) {
            LOGGER.error("Failed to load React widget configurations from file: {}", e.getMessage(), e);
        }
    }
    
    private String loadConfigFromFile() {
        try (InputStreamReader reader = new InputStreamReader(
                getClass().getResourceAsStream(CONFIG_URL))) {
            StringBuilder content = new StringBuilder();
            char[] buffer = new char[1024];
            int length;
            while ((length = reader.read(buffer)) != -1) {
                content.append(buffer, 0, length);
            }
            return content.toString();
        } catch (Exception e) {
            LOGGER.warn("Could not load config file from classpath: {}", e.getMessage());
            return null;
        }
    }

    private void parseWidgetConfigs(String configJson) {
        try {
            Gson gson = new Gson();
            JsonObject config = gson.fromJson(configJson, JsonObject.class);
            JsonArray widgets = config.getAsJsonArray("widgets");
            
            widgetConfigs.clear();
            
            for (JsonElement widgetElement : widgets) {
                JsonObject widget = widgetElement.getAsJsonObject();
                ReactWidgetConfig configObj = parseWidgetConfig(widget);
                widgetConfigs.put(configObj.getType(), configObj);
            }
            
            LOGGER.debug("Loaded {} React widget configurations", widgetConfigs.size());
        } catch (Exception e) {
            LOGGER.error("Error parsing React widget configurations", e);
        }
    }

    private ReactWidgetConfig parseWidgetConfig(JsonObject widget) {
        ReactWidgetConfig config = new ReactWidgetConfig();
        
        config.setName(widget.get("name").getAsString());
        config.setType(widget.get("type").getAsString());
        config.setComponentPath(widget.get("componentPath").getAsString());
        config.setDescription(widget.get("description").getAsString());
        
        // Parse properties
        if (widget.has("properties")) {
            JsonArray properties = widget.getAsJsonArray("properties");
            List<ReactWidgetProperty> props = new ArrayList<>();
            
            for (JsonElement propElement : properties) {
                JsonObject prop = propElement.getAsJsonObject();
                ReactWidgetProperty property = new ReactWidgetProperty();
                
                property.setName(prop.get("name").getAsString());
                property.setType(prop.get("type").getAsString());
                property.setDescription(prop.get("description").getAsString());
                
                if (prop.has("default")) {
                    property.setDefaultValue(prop.get("default").getAsString());
                }
                
                if (prop.has("mandatory")) {
                    property.setMandatory(prop.get("mandatory").getAsBoolean());
                }
                
                if (prop.has("hidden")) {
                    property.setHidden(prop.get("hidden").getAsBoolean());
                }
                
                if (prop.has("uiType")) {
                    property.setUiType(prop.get("uiType").getAsString());
                }
                
                if (prop.has("group")) {
                    property.setGroup(prop.get("group").getAsString());
                }
                
                if (prop.has("selectOptions")) {
                    List<SelectOption> options = new ArrayList<>();
                    JsonArray optionsArray = prop.getAsJsonArray("selectOptions");
                    for (JsonElement optionElement : optionsArray) {
                        JsonObject option = optionElement.getAsJsonObject();
                        SelectOption selectOption = new SelectOption();
                        selectOption.setValue(option.get("value").getAsString());
                        selectOption.setText(option.get("text").getAsString());
                        if (option.has("description")) {
                            selectOption.setDescription(option.get("description").getAsString());
                        }
                        options.add(selectOption);
                    }
                    property.setSelectOptions(options);
                }
                
                if (prop.has("validation")) {
                    Map<String, Object> validation = new HashMap<>();
                    JsonObject validationObj = prop.getAsJsonObject("validation");
                    for (Map.Entry<String, JsonElement> entry : validationObj.entrySet()) {
                        JsonElement value = entry.getValue();
                        if (value.isJsonPrimitive()) {
                            JsonPrimitive primitive = value.getAsJsonPrimitive();
                            if (primitive.isString()) {
                                validation.put(entry.getKey(), primitive.getAsString());
                            } else if (primitive.isNumber()) {
                                validation.put(entry.getKey(), primitive.getAsNumber());
                            } else if (primitive.isBoolean()) {
                                validation.put(entry.getKey(), primitive.getAsBoolean());
                            }
                        }
                    }
                    property.setValidation(validation);
                }
                
                if (prop.has("dependsOn")) {
                    List<String> dependsOn = new ArrayList<>();
                    JsonArray dependsOnArray = prop.getAsJsonArray("dependsOn");
                    for (JsonElement depElement : dependsOnArray) {
                        dependsOn.add(depElement.getAsString());
                    }
                    property.setDependsOn(dependsOn);
                }
                
                props.add(property);
            }
            
            config.setProperties(props);
        }
        
        return config;
    }


}
