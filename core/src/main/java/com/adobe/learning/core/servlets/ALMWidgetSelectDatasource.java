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

package com.adobe.learning.core.servlets;

import com.adobe.granite.ui.components.ds.DataSource;
import com.adobe.granite.ui.components.ds.SimpleDataSource;
import com.adobe.granite.ui.components.ds.ValueMapResource;
import com.adobe.learning.core.entity.ALMWidgetConfig;
import com.adobe.learning.core.utils.ALMWidgetUtils;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.stream.Collectors;
import javax.servlet.Servlet;
import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.SlingHttpServletResponse;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.api.resource.ResourceResolver;
import org.apache.sling.api.resource.ValueMap;
import org.apache.sling.api.servlets.SlingAllMethodsServlet;
import org.apache.sling.api.wrappers.ValueMapDecorator;
import org.osgi.service.component.annotations.Component;

@Component(
    service = Servlet.class,
    property = {
      "sling.servlet.methods=GET",
      "sling.servlet.resourceTypes=" + ALMWidgetSelectDatasource.RESOURCE_TYPE
    })
public class ALMWidgetSelectDatasource extends SlingAllMethodsServlet {

  private static final long serialVersionUID = 6208632688001248037L;

  static final String RESOURCE_TYPE = "learning/components/ALMWidget/selectdatasource";

  @Override
  protected void doGet(SlingHttpServletRequest request, SlingHttpServletResponse response) {

    String requestSuffix = "";
    List<Resource> resourceList = new ArrayList<>();

    if (null != request.getRequestPathInfo().getSuffix()) {
      requestSuffix = request.getRequestPathInfo().getSuffix();
      Resource resource = request.getResourceResolver().getResource(requestSuffix);

      if (resource != null) {
        ResourceResolver resolver = request.getResourceResolver();
        List<ALMWidgetConfig> widgets = ALMWidgetUtils.getALMWidgetsConfig(resolver);
        List<ALMWidgetConfig> availableWidgetsList = getAvailableWidgets(widgets);

        for (ALMWidgetConfig widgetConfig : availableWidgetsList) {
          ValueMap vm = new ValueMapDecorator(new HashMap<String, Object>());
          String value = widgetConfig.getRef();
          vm.put("value", value);
          vm.put("text", widgetConfig.getName());
          resourceList.add(new ValueMapResource(request.getResourceResolver(), "", "", vm));
        }
      }
    }

    request.setAttribute(DataSource.class.getName(), new SimpleDataSource(resourceList.iterator()));
  }

  private List<ALMWidgetConfig> getAvailableWidgets(List<ALMWidgetConfig> widgets) {
    return widgets
        .stream()
        .filter(widget -> "widget".equals(widget.getType()))
        .collect(Collectors.toList());
  }
}
