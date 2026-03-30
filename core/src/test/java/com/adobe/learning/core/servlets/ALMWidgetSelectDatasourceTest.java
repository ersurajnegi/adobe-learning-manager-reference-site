package com.adobe.learning.core.servlets;

import static org.junit.jupiter.api.Assertions.*;

import com.adobe.granite.ui.components.ds.DataSource;
import com.adobe.granite.ui.components.ds.SimpleDataSource;
import com.adobe.learning.core.services.AccountService;
import io.wcm.testing.mock.aem.junit5.AemContext;
import io.wcm.testing.mock.aem.junit5.AemContextExtension;
import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.api.resource.ValueMap;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith({AemContextExtension.class, MockitoExtension.class})
public class ALMWidgetSelectDatasourceTest {

  private final AemContext ctx = new AemContext();

  private ALMWidgetSelectDatasource dsServlet;

  @Mock private AccountService accountService;

  @BeforeEach
  public void setUp() throws Exception {
    dsServlet = new ALMWidgetSelectDatasource();

    Field accountServiceField =
        ALMWidgetSelectDatasource.class.getDeclaredField("accountService");
    accountServiceField.setAccessible(true);
    accountServiceField.set(dsServlet, accountService);

    // Load widget config at the expected path for ALMWidgetUtils
    ctx.load()
        .binaryFile(
            "/files/testReactWidgetsConfig.json",
            "/apps/learning/react-widgets-config.json");

    // Create a page and set it as current resource
    ctx.create().page("/content/mypage");
    ctx.currentResource("/content/mypage");

    // Load JCR content at the suffix path (separate from page)
    ctx.load().json("/files/almWidgetDatasourceRsrc.json", "/widget/page");
  }

  @Test
  public void testDoGet_NullSuffix() {
    // No suffix → empty DataSource
    dsServlet.doGet(ctx.request(), ctx.response());

    SimpleDataSource sds =
        (SimpleDataSource) ctx.request().getAttribute(DataSource.class.getName());
    assertNotNull(sds);
    assertFalse(sds.iterator().hasNext());
  }

  @Test
  public void testDoGet_AllWidgets() {
    ctx.requestPathInfo().setSuffix("/widget/page/jcr:content");

    dsServlet.doGet(ctx.request(), ctx.response());

    SimpleDataSource sds =
        (SimpleDataSource) ctx.request().getAttribute(DataSource.class.getName());
    assertNotNull(sds);

    // Collect select options
    List<String> values = new ArrayList<>();
    List<String> texts = new ArrayList<>();
    Iterator<Resource> rsrcs = sds.iterator();
    while (rsrcs.hasNext()) {
      Resource rsc = rsrcs.next();
      ValueMap map = rsc.getValueMap();
      if (map.get("value") != null) {
        values.add(map.get("value").toString());
      }
      if (map.get("text") != null) {
        texts.add(map.get("text").toString());
      }
    }

    // Should contain only "widget" type entries (2 of the 3 in testReactWidgetsConfig.json)
    assertEquals(2, values.size());
    assertTrue(values.contains("com.adobe.learning.mylearning"));
    assertTrue(values.contains("com.adobe.learning.catalog"));
    assertTrue(texts.contains("My Learning Widget"));
    assertTrue(texts.contains("Catalog Widget"));
  }

  @Test
  public void testDoGet_ResourceNull() {
    // Suffix points to non-existent resource → empty DataSource
    ctx.requestPathInfo().setSuffix("/content/nonexistent/path");

    dsServlet.doGet(ctx.request(), ctx.response());

    SimpleDataSource sds =
        (SimpleDataSource) ctx.request().getAttribute(DataSource.class.getName());
    assertNotNull(sds);
    assertFalse(sds.iterator().hasNext());
  }
}
