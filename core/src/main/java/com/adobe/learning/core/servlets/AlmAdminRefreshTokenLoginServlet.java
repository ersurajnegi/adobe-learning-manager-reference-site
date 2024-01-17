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
import com.adobe.learning.core.services.GlobalConfigurationService;
import com.adobe.learning.core.utils.Constants;
import com.google.gson.JsonObject;
import javax.servlet.Servlet;

import javax.servlet.http.Cookie;
import javax.servlet.http.HttpServletResponse;
import org.apache.sling.api.SlingHttpServletRequest;
import org.apache.sling.api.SlingHttpServletResponse;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.api.servlets.SlingAllMethodsServlet;
import org.osgi.service.component.annotations.Component;
import org.osgi.service.component.annotations.Reference;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.day.cq.wcm.api.Page;

@Component(
        service = Servlet.class,
        property = {
                "sling.servlet.methods=POST",
                "sling.servlet.resourceTypes=" + com.adobe.learning.core.servlets.AlmAdminRefreshTokenLoginServlet.RESOURCE_TYPE,
                "sling.servlet.selectors=" + "adminRefreshToken",
                "sling.servlet.extensions=html"
        })
public class AlmAdminRefreshTokenLoginServlet extends SlingAllMethodsServlet {

    private static final long serialVersionUID = 492465267362222327L;

    static final String RESOURCE_TYPE = "sling/servlet/default";

    private static final Logger LOGGER =
            LoggerFactory.getLogger(com.adobe.learning.core.servlets.AlmAdminRefreshTokenLoginServlet.class);

    @Reference
    private transient GlobalConfigurationService configService;
    @Override
    protected  void doPost(SlingHttpServletRequest request, SlingHttpServletResponse response) {
        try {

            String pagePath = request.getParameter("pagePath");
            Page currentPage = getCurrentPage(request, pagePath);
            String locationHref = request.getParameter("currentUrl");
            if (currentPage == null) {
                LOGGER.error("CPPrime::AlmAdminRefreshTokenLoginServlet:: Unable to get current page");
                response.sendError(
                        HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Unable to get current page");
                return;
            }
            JsonObject jsonConfigs = configService.getAdminConfigs(currentPage);
            String almURL = jsonConfigs.get(Constants.Config.ALM_BASE_URL).getAsString();
            String accountId = jsonConfigs.get(Constants.Config.ACCOUNT_ID).getAsString();
            String  CP_OAUTH_STATE = "cpState";
            String clientId = jsonConfigs.get(Constants.Config.CLIENT_ID).getAsString();
            String primeLoginRedirectUrl = almURL + "/oauth/o/authorize?account=" +accountId+"&client_id="+clientId+"&redirect_uri="+locationHref+"&state="+CP_OAUTH_STATE+"&scope=learner:read,learner:write&response_type=CODE&client_identifier=aemsite&logoutAfterAuthorize=true";
            JsonObject responseObject  = new JsonObject();
            responseObject.addProperty("isALMLoginImplementation",true);
            responseObject.addProperty("loginUrl",primeLoginRedirectUrl);
            response.getWriter().write(responseObject.toString());
            response.setStatus(HttpServletResponse.SC_OK);
        }
        catch (Exception e) {
                LOGGER.error(
                        "CPPrime::AlmAdminRefreshTokenLoginServlet Exception on redirecting to ALM Login page", e);
            }
    }

    private Page getCurrentPage(SlingHttpServletRequest request, String pagePath) {
        Resource pageRsc = request.getResourceResolver().resolve(pagePath);
        Page page = null;
        if (pageRsc != null) {
            page = pageRsc.adaptTo(Page.class);
        }
        return page;
    }
}
