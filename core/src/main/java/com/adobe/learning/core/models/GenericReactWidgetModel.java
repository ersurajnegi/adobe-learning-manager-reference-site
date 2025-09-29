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

import com.adobe.learning.core.entity.ReactWidgetConfig;
import com.adobe.learning.core.entity.ReactWidgetProperty;
import com.adobe.learning.core.services.GlobalConfigurationService;
import com.adobe.learning.core.services.ReactWidgetConfigService;
import com.adobe.learning.core.utils.Constants;
import com.adobe.learning.core.utils.GlobalConfigurationUtils;
import com.day.cq.wcm.api.Page;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonObject;
import org.apache.commons.lang3.StringUtils;
import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.api.resource.ValueMap;
import org.apache.sling.models.annotations.Model;
import org.apache.sling.models.annotations.injectorspecific.OSGiService;
import org.apache.sling.models.annotations.injectorspecific.ScriptVariable;
import org.apache.sling.models.annotations.injectorspecific.Self;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.annotation.PostConstruct;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Map.Entry;

@Model(adaptables = {SlingHttpServletRequest.class, Resource.class})
public class GenericReactWidgetModel {

    @OSGiService private transient GlobalConfigurationService configService;
    @OSGiService private transient ReactWidgetConfigService reactWidgetConfigService;

    @ScriptVariable private Page currentPage;
    @Self private SlingHttpServletRequest request;

    private static final Logger LOGGER = LoggerFactory.getLogger(GenericReactWidgetModel.class);

    private Resource resource;
    private String widgetType = "";
    private String widgetConfig = "";
    private String widgetProps = "";
    private String widgetSrcUrl = "";
    private String widgetComponentPath = "";
    private String containerClass = "";
    private ValueMap properties;

    public GenericReactWidgetModel(final SlingHttpServletRequest request) {}

    @PostConstruct
    public void init() {
        resource = request.getResource();
        properties = resource.getValueMap();
        
        JsonObject adminConfigsObj = configService.getAdminConfigs(currentPage);
        String hostName = adminConfigsObj.get(Constants.Config.ALM_BASE_URL).getAsString();

        LOGGER.debug(
            "GenericReactWidgetModel Init:: currentPage {} hostName {}",
            currentPage.getPath(),
            hostName);

        ValueMap map = resource.getValueMap();
        if (map != null) {
            // Get widget type from component properties
            widgetType = map.get("widgetType", "catalog").toString();
            
            // Set container class based on widget type
            containerClass = getContainerClass(widgetType);
            
            // Get widget configuration from ReactWidgetConfigService
            ReactWidgetConfig reactConfig = reactWidgetConfigService.getWidgetConfig(widgetType);
            if (reactConfig != null) {
                widgetComponentPath = reactConfig.getComponentPath();
                widgetSrcUrl = buildWidgetSrcUrl(hostName, reactConfig);
            }

            // Build generic widget configuration
            widgetConfig = buildWidgetConfig(map, adminConfigsObj);
            widgetProps = buildWidgetProps(map);
        }

        GlobalConfigurationUtils.filterAdminConfigs(adminConfigsObj);
    }

    private String buildWidgetConfig(Map<String, Object> valueMap, JsonObject adminConfigsObj) {
        Gson gson = new GsonBuilder().disableHtmlEscaping().create();
        Map<String, Object> widgetObject = new HashMap<>();
        
        // Filter out AEM-specific properties
        List<String> aemNodePrefixes = Constants.Config.AEM_NODE_PROP_PREFIXES;
        
        for (Entry<String, Object> e : valueMap.entrySet()) {
            String key = e.getKey();
            if (!StringUtils.startsWithAny(
                key, aemNodePrefixes.toArray(new CharSequence[aemNodePrefixes.size()]))) {
                Object value = e.getValue();
                if (value instanceof String) {
                    widgetObject.put(key, value.toString());
                } else if (value instanceof Integer) {
                    widgetObject.put(key, (Integer) value);
                } else if (value instanceof Boolean) {
                    widgetObject.put(key, (Boolean) value);
                } else {
                    widgetObject.put(key, gson.toJson(value));
                }
            }
        }

        // Add common configuration
        widgetObject.put("widgetType", widgetType);
        widgetObject.put("componentPath", widgetComponentPath);
        widgetObject.put("type", "reactWidgetConfig");
        widgetObject.put("commonConfig.captivateHostName", 
            adminConfigsObj.get(Constants.Config.ALM_BASE_URL).getAsString());
        widgetObject.put("commonConfig.emitPageLinkEvents", true);
        widgetObject.put("commonConfig.emitPlayerLaunchEvent", true);
        widgetObject.put("commonConfig.disableLinks", false);

        // Add admin configurations
        if (adminConfigsObj.has(Constants.Config.ALM_BASE_URL)) {
            widgetObject.put("almBaseUrl", adminConfigsObj.get(Constants.Config.ALM_BASE_URL).getAsString());
        }

        return gson.toJson(widgetObject);
    }

    private String buildWidgetProps(Map<String, Object> valueMap) {
        Gson gson = new Gson();
        Map<String, Object> propsObject = new HashMap<>();
        
        // Read namespaced properties from ./props/<widgetType>/*
        Map<String, Object> typeProps = getTypeSpecificProps(valueMap, widgetType);
        propsObject.putAll(typeProps);
        
        // Always include widgetType
        propsObject.put("widgetType", widgetType);
        
        // Debug logging (remove in production)
        System.out.println("Widget Type: " + widgetType + ", Type Props: " + typeProps + ", Final Props: " + propsObject);
        
        return gson.toJson(propsObject);
    }
    
    /**
     * Extract type-specific properties from the namespaced structure
     * Looks for properties under ./props/<widgetType>/* and flattens them
     */
    private Map<String, Object> getTypeSpecificProps(Map<String, Object> valueMap, String widgetType) {
        Map<String, Object> typeProps = new HashMap<>();
        
        if (widgetType == null || widgetType.isEmpty()) {
            return typeProps;
        }
        
        // Debug: Print all keys in valueMap
        System.out.println("=== All valueMap keys for widgetType: " + widgetType + " ===");
        for (String key : valueMap.keySet()) {
            System.out.println("Key: " + key + ", Value: " + valueMap.get(key) + " (Type: " + (valueMap.get(key) != null ? valueMap.get(key).getClass().getSimpleName() : "null") + ")");
        }
        System.out.println("========================");
        
        // Debug: Check specifically for catalog props
        if ("catalog".equals(widgetType)) {
            System.out.println("=== CATALOG DEBUG ===");
            System.out.println("Looking for keys starting with './props/catalog/'");
            for (String key : valueMap.keySet()) {
                if (key.startsWith("./props/catalog/")) {
                    System.out.println("FOUND CATALOG PROP: " + key + " = " + valueMap.get(key));
                }
            }
            System.out.println("====================");
        }
        
        // Look for props/<widgetType> in the valueMap (nested structure)
        String propsKey = "props/" + widgetType;
        Object propsValue = valueMap.get(propsKey);
        
        if (propsValue instanceof Map) {
            @SuppressWarnings("unchecked")
            Map<String, Object> propsMap = (Map<String, Object>) propsValue;
            typeProps.putAll(propsMap);
            System.out.println("Found props map for " + widgetType + ": " + propsMap);
        }
        
        // Check for individual prop keys with ./props/<widgetType>/ prefix
        // This is the main pattern used by the dialog
        for (Entry<String, Object> entry : valueMap.entrySet()) {
            String key = entry.getKey();
            if (key.startsWith("./props/" + widgetType + "/")) {
                String propName = key.substring(("./props/" + widgetType + "/").length());
                Object value = entry.getValue();
                
                // Convert string "true"/"false" to boolean
                if (value instanceof String) {
                    String strValue = (String) value;
                    if ("true".equalsIgnoreCase(strValue)) {
                        value = true;
                    } else if ("false".equalsIgnoreCase(strValue)) {
                        value = false;
                    }
                }
                
                typeProps.put(propName, value);
                System.out.println("Found ./props/ prop: " + propName + " = " + value + " (Type: " + value.getClass().getSimpleName() + ")");
            }
        }
        
        // Also check for props/<widgetType>/ prefix (without ./)
        for (Entry<String, Object> entry : valueMap.entrySet()) {
            String key = entry.getKey();
            if (key.startsWith("props/" + widgetType + "/")) {
                String propName = key.substring(("props/" + widgetType + "/").length());
                Object value = entry.getValue();
                
                // Convert string "true"/"false" to boolean
                if (value instanceof String) {
                    String strValue = (String) value;
                    if ("true".equalsIgnoreCase(strValue)) {
                        value = true;
                    } else if ("false".equalsIgnoreCase(strValue)) {
                        value = false;
                    }
                }
                
                typeProps.put(propName, value);
                System.out.println("Found props/ prop: " + propName + " = " + value + " (Type: " + value.getClass().getSimpleName() + ")");
            }
        }
        
        // Filter out AEM system properties - only include widget-specific properties
        List<String> aemSystemProps = Arrays.asList(
            "jcr:primaryType", "jcr:created", "jcr:createdBy", "jcr:lastModified", 
            "jcr:lastModifiedBy", "sling:resourceType", "cq:lastModified", "cq:lastModifiedBy"
        );
        
        // Remove any AEM system properties that might have been added
        for (String systemProp : aemSystemProps) {
            typeProps.remove(systemProp);
        }
        
        // If no type-specific props found, try alternative patterns
        if (typeProps.isEmpty()) {
            System.out.println("No type-specific props found, trying alternative patterns...");
            
            // Try direct property names without namespace
            for (Entry<String, Object> entry : valueMap.entrySet()) {
                String key = entry.getKey();
                Object value = entry.getValue();
                
                // Check if this looks like a widget property (not AEM system property)
                if (!aemSystemProps.contains(key) && 
                    !key.startsWith("jcr:") && 
                    !key.startsWith("cq:") && 
                    !key.startsWith("sling:") &&
                    !key.equals("widgetType")) {
                    
                    // Convert string "true"/"false" to boolean
                    if (value instanceof String) {
                        String strValue = (String) value;
                        if ("true".equalsIgnoreCase(strValue)) {
                            value = true;
                        } else if ("false".equalsIgnoreCase(strValue)) {
                            value = false;
                        }
                    }
                    
                    typeProps.put(key, value);
                    System.out.println("Added fallback prop: " + key + " = " + value);
                }
            }
        }
        
        System.out.println("Final typeProps (filtered): " + typeProps);
        return typeProps;
    }
    
    private Object getDefaultValue(ReactWidgetProperty prop) {
        String defaultValue = prop.getDefaultValue();
        String type = prop.getType();
        
        if (defaultValue == null || defaultValue.isEmpty()) {
            return null;
        }
        
        switch (type) {
            case "boolean":
                return Boolean.parseBoolean(defaultValue);
            case "number":
                try {
                    return Integer.parseInt(defaultValue);
                } catch (NumberFormatException e) {
                    try {
                        return Double.parseDouble(defaultValue);
                    } catch (NumberFormatException e2) {
                        return defaultValue;
                    }
                }
            default:
                return defaultValue;
        }
    }
    
    
    private String getContainerClass(String widgetType) {
        // Get container class from configuration or use default mapping
        ReactWidgetConfig reactConfig = reactWidgetConfigService.getWidgetConfig(widgetType);
        if (reactConfig != null && reactConfig.getContainerClass() != null) {
            return reactConfig.getContainerClass();
        }
        
        // Default mapping for known widget types
        switch (widgetType) {
            case "social": return "social_learning_container";
            case "calendar": return "calendar_widget_container";
            case "compliance": return "compliance__widget__container";
            case "catalog": return "catalog__container";
            case "mylearning": return "mylearning__container";
            case "recommendations": return "recommendations__container";
            case "leaderboard": return "leaderboard__container";
            default: return widgetType + "_container";
        }
    }

    private String buildWidgetSrcUrl(String hostName, ReactWidgetConfig reactConfig) {
        // Use clientlib resources path (recommended approach)
        return "/etc.clientlibs/learning/components/generic-react-widget/clientlibs/resources/widgets/" + widgetType + ".js";
    }

    // Getters
    public String getWidgetType() {
        return widgetType;
    }

    public String getWidgetConfig() {
        return widgetConfig;
    }

    public String getWidgetProps() {
        return widgetProps;
    }

    public String getWidgetSrcUrl() {
        return widgetSrcUrl;
    }

    public String getWidgetComponentPath() {
        return widgetComponentPath;
    }
    
    public String getContainerClass() {
        return containerClass;
    }

    // Generic method to get any property value
    public Object getPropertyValue(String propertyName) {
        return properties.get(propertyName);
    }
    
    // Generic method to get property value with default
    public Object getPropertyValue(String propertyName, Object defaultValue) {
        return properties.get(propertyName, defaultValue);
    }
    
    // Get all data attributes as a map for HTL template
    public Map<String, Object> getDataAttributes() {
        Map<String, Object> dataAttrs = new HashMap<>();
        
        // Get widget configuration to determine which properties to include
        ReactWidgetConfig reactConfig = reactWidgetConfigService.getWidgetConfig(widgetType);
        
        if (reactConfig != null && reactConfig.getProperties() != null) {
            // Use props from configuration
            for (ReactWidgetProperty prop : reactConfig.getProperties()) {
                String propName = prop.getName();
                Object propValue = getPropertyValue(propName);
                
                // If no value from component, use default from config
                if (propValue == null) {
                    propValue = getDefaultValue(prop);
                }
                
                // Only add non-null values
                if (propValue != null) {
                    dataAttrs.put("data-" + propName, propValue);
                }
            }
        }
        
        return dataAttrs;
    }

    public String getProperties() {
        return new Gson().toJson(properties);
    }
}
