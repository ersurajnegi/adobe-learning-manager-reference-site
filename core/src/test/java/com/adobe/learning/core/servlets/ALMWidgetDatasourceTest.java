package com.adobe.learning.core.servlets;

import static org.junit.jupiter.api.Assertions.*;

import com.adobe.granite.ui.components.ds.DataSource;
import com.adobe.granite.ui.components.ds.SimpleDataSource;
import com.adobe.learning.core.entity.ALMWidgetConfig;
import com.adobe.learning.core.services.AccountService;
import io.wcm.testing.mock.aem.junit5.AemContext;
import io.wcm.testing.mock.aem.junit5.AemContextExtension;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.api.resource.ValueMap;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith({AemContextExtension.class, MockitoExtension.class})
public class ALMWidgetDatasourceTest {

  private final AemContext ctx = new AemContext();

  private ALMWidgetDatasource dsServlet;

  @Mock private AccountService accountService;

  @BeforeEach
  public void setUp() throws Exception {
    dsServlet = new ALMWidgetDatasource();

    Field accountServiceField = ALMWidgetDatasource.class.getDeclaredField("accountService");
    accountServiceField.setAccessible(true);
    accountServiceField.set(dsServlet, accountService);

    // Load widget config at the expected path for ALMWidgetUtils
    ctx.load()
        .binaryFile(
            "/files/testReactWidgetsConfig.json",
            "/apps/learning/react-widgets-config.json");

    // Create a page and set it as current resource (for request.getResource())
    ctx.create().page("/content/mypage");
    ctx.currentResource("/content/mypage");

    // Load JCR content at the suffix path (separate from page)
    ctx.load().json("/files/almWidgetDatasourceRsrc.json", "/widget/page");
  }

  @Test
  public void testDoGet_NullSuffix() {
    // No suffix set → DataSource set but empty
    dsServlet.doGet(ctx.request(), ctx.response());

    SimpleDataSource sds =
        (SimpleDataSource) ctx.request().getAttribute(DataSource.class.getName());
    assertNotNull(sds);
    assertFalse(sds.iterator().hasNext());
  }

  @Test
  public void testDoGet_AllWidgetsShown() {
    // Set suffix to a valid resource path
    ctx.requestPathInfo().setSuffix("/widget/page/jcr:content");

    dsServlet.doGet(ctx.request(), ctx.response());

    SimpleDataSource sds =
        (SimpleDataSource) ctx.request().getAttribute(DataSource.class.getName());
    assertNotNull(sds);

    // Collect all resource names from the datasource
    List<String> resourceNames = new ArrayList<>();
    Iterator<Resource> rsrcs = sds.iterator();
    while (rsrcs.hasNext()) {
      Resource rsc = rsrcs.next();
      ValueMap map = rsc.getValueMap();
      Object name = map.get("name");
      if (name != null && !name.toString().isEmpty()) {
        resourceNames.add(name.toString());
      }
    }

    // Should have resources from the widget options (My Learning Widget has "Title" option)
    assertTrue(resourceNames.contains("./widgetConfig.attributes.title"));
  }

  // --- filterWidgetsByAccountType tests (via reflection) ---

  @Test
  @SuppressWarnings("unchecked")
  public void testFilterWidgetsByAccountType() throws Exception {
    Method method =
        ALMWidgetDatasource.class.getDeclaredMethod(
            "filterWidgetsByAccountType", List.class, String.class);
    method.setAccessible(true);

    ALMWidgetConfig widgetCPE = createWidgetConfig("Widget CPE", "ref1", Arrays.asList("CPE"));
    ALMWidgetConfig widgetAll = createWidgetConfig("Widget All", "ref2", null);
    ALMWidgetConfig widgetEmpty =
        createWidgetConfig("Widget Empty", "ref3", Collections.emptyList());
    ALMWidgetConfig widgetLMS = createWidgetConfig("Widget LMS", "ref4", Arrays.asList("LMS"));
    List<ALMWidgetConfig> allWidgets = Arrays.asList(widgetCPE, widgetAll, widgetEmpty, widgetLMS);

    // null type → all widgets returned (fail-open)
    List<ALMWidgetConfig> result =
        (List<ALMWidgetConfig>) method.invoke(dsServlet, allWidgets, null);
    assertEquals(4, result.size());

    // "CPE" → includes matching + null/empty allowedAccountTypes
    result = (List<ALMWidgetConfig>) method.invoke(dsServlet, allWidgets, "CPE");
    assertEquals(3, result.size());
    assertTrue(result.stream().anyMatch(w -> "ref1".equals(w.getRef())));
    assertTrue(result.stream().anyMatch(w -> "ref2".equals(w.getRef())));
    assertTrue(result.stream().anyMatch(w -> "ref3".equals(w.getRef())));
    assertFalse(result.stream().anyMatch(w -> "ref4".equals(w.getRef())));
  }

  // --- replaceNomenclatureKeys tests (via reflection) ---

  @Test
  public void testReplaceNomenclatureKeys() throws Exception {
    Method method =
        ALMWidgetDatasource.class.getDeclaredMethod(
            "replaceNomenclatureKeys", String.class, Map.class);
    method.setAccessible(true);

    Map<String, String> nomenclatureMap = new HashMap<>();
    nomenclatureMap.put("nomenclature.course.singular", "Course");
    nomenclatureMap.put("nomenclature.course.plural", "Courses");

    // null text → null
    assertNull(method.invoke(dsServlet, null, nomenclatureMap));

    // empty map → original text
    assertEquals(
        "Browse nomenclature.course.plural",
        method.invoke(dsServlet, "Browse nomenclature.course.plural", Collections.emptyMap()));

    // matching key → replaced
    assertEquals(
        "Browse Courses",
        method.invoke(dsServlet, "Browse nomenclature.course.plural", nomenclatureMap));

    // no match → unchanged
    assertEquals(
        "No keys here", method.invoke(dsServlet, "No keys here", nomenclatureMap));
  }

  // --- Helper ---

  private ALMWidgetConfig createWidgetConfig(
      String name, String ref, List<String> allowedAccountTypes) {
    ALMWidgetConfig config = new ALMWidgetConfig();
    config.setName(name);
    config.setRef(ref);
    config.setType("widget");
    config.setOptions(Collections.emptyList());
    config.setAllowedAccountTypes(allowedAccountTypes);
    return config;
  }
}
