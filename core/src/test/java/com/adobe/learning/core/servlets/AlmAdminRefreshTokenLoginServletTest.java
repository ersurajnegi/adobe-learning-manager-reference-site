package com.adobe.learning.core.servlets;

import com.adobe.learning.core.services.GlobalConfigurationService;
import com.day.cq.wcm.api.Page;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import io.wcm.testing.mock.aem.junit5.AemContext;
import io.wcm.testing.mock.aem.junit5.AemContextExtension;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;

@ExtendWith({AemContextExtension.class, MockitoExtension.class})
public class AlmAdminRefreshTokenLoginServletTest {
    private final AemContext ctx = new AemContext();

    private AlmAdminRefreshTokenLoginServlet adminRefreshTokenLoginServlet;

    @Mock
    private GlobalConfigurationService configService;

    @BeforeEach
    public void setUp()
            throws IllegalArgumentException, IllegalAccessException, NoSuchFieldException,
            SecurityException {
        adminRefreshTokenLoginServlet = new AlmAdminRefreshTokenLoginServlet();
        ctx.create().page("/content/mypage");
        ctx.create().page("/content/mypage/widgetSelect");
        ctx.currentResource("/content/mypage");
        ctx.load().json("/files/AdminConfigRsrc.json", "/widget/page");
    }

    @Test
    public void testDoPostPublishMode()
            throws IllegalArgumentException, IllegalAccessException, NoSuchFieldException,
            SecurityException {
        JsonObject adminConfigs = getAdminConfigs();
        setUpConfigService(adminConfigs);
        ctx.request().addRequestParameter("pagePath", "/content/mypage");
        ctx.request().addRequestParameter("code", "xxxxx");
        adminRefreshTokenLoginServlet.doPost(ctx.request(), ctx.response());
        JsonObject jsonObject = JsonParser.parseString(ctx.response().getOutputAsString()).getAsJsonObject();
        assertTrue(jsonObject.get("isALMLoginImplementation").getAsBoolean());
    }

    private JsonObject getAdminConfigs() {
        JsonObject adminConfigs = new JsonObject();
        adminConfigs.addProperty("almBaseURL", "https://learningmanagerstage1.adobe.com");
        adminConfigs.addProperty("clientSecret", "xxxxx");
        adminConfigs.addProperty("clientId", "xxxxx");
        adminConfigs.addProperty("refreshToken", "xxxxx");
        adminConfigs.addProperty("commerceURL", "https://learningmanagerstage1.adobe.com");
        adminConfigs.addProperty("customerTokenLifetime", "3600");
        adminConfigs.addProperty("authorRefreshToken", "xxxxxx");
        adminConfigs.addProperty("adminRefreshToken", "xxxxxx");
        adminConfigs.addProperty("useAdminRefreshToken", "false");
        adminConfigs.addProperty("accountId", "xxxx");
        return adminConfigs;
    }

    private void setUpConfigService(JsonObject adminConfigs)
            throws NoSuchFieldException, SecurityException, IllegalArgumentException,
            IllegalAccessException {
        lenient().when(configService.getAdminConfigs(any(Page.class))).thenReturn(adminConfigs);
        Field configField = AlmAdminRefreshTokenLoginServlet.class.getDeclaredField("configService");
        configField.setAccessible(true);
        configField.set(adminRefreshTokenLoginServlet, configService);
        ctx.registerService(
                GlobalConfigurationService.class,
                configService,
                org.osgi.framework.Constants.SERVICE_RANKING,
                Integer.MAX_VALUE);
    }
}
