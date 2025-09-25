package com.adobe.learning.core.servlets;

import com.adobe.learning.core.services.ReactWidgetConfigService;
import com.adobe.learning.core.entity.ReactWidgetConfig;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.SlingHttpServletResponse;
import org.apache.sling.api.servlets.SlingSafeMethodsServlet;
import org.apache.sling.servlets.annotations.SlingServletResourceTypes;
import org.osgi.service.component.annotations.Component;
import org.osgi.service.component.annotations.Reference;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.servlet.Servlet;
import java.io.IOException;
import java.util.List;

@Component(service = Servlet.class)
@SlingServletResourceTypes(
    resourceTypes = "learning/components/generic-react-widget",
    selectors = "config",
    extensions = "json"
)
public class ReactWidgetConfigServlet extends SlingSafeMethodsServlet {

    private static final Logger LOGGER = LoggerFactory.getLogger(ReactWidgetConfigServlet.class);

    @Reference
    private ReactWidgetConfigService reactWidgetConfigService;

    @Override
    protected void doGet(SlingHttpServletRequest request, SlingHttpServletResponse response) throws IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        try {
            String widgetType = request.getParameter("widgetType");
            
            if (widgetType != null && !widgetType.isEmpty()) {
                // Return specific widget configuration
                ReactWidgetConfig config = reactWidgetConfigService.getWidgetConfig(widgetType);
                if (config != null) {
                    Gson gson = new GsonBuilder().setPrettyPrinting().create();
                    response.getWriter().write(gson.toJson(config));
                } else {
                    response.setStatus(404);
                    response.getWriter().write("{\"error\": \"Widget type not found: " + widgetType + "\"}");
                }
            } else {
                // Return all widget configurations
                List<ReactWidgetConfig> allConfigs = reactWidgetConfigService.getAllWidgetConfigs();
                Gson gson = new GsonBuilder().setPrettyPrinting().create();
                response.getWriter().write(gson.toJson(allConfigs));
            }
        } catch (Exception e) {
            LOGGER.error("Error serving React widget configuration", e);
            response.setStatus(500);
            response.getWriter().write("{\"error\": \"Internal server error\"}");
        }
    }
}
