package com.adobe.learning.core.entity;

import static org.junit.jupiter.api.Assertions.*;

import com.google.gson.Gson;
import org.junit.jupiter.api.Test;

public class ALMWidgetOptionsTest {

  @Test
  public void testGsonDeserialization() {
    Gson gson = new Gson();

    // @SerializedName("default") maps JSON "default" to getDefaultValue()
    String json =
        "{"
            + "\"name\": \"Show Filters\","
            + "\"ref\": \"widgetConfig.attributes.showFilters\","
            + "\"type\": \"boolean\","
            + "\"default\": \"true\","
            + "\"description\": \"Toggle filter visibility\","
            + "\"mandatory\": true,"
            + "\"hidden\": false,"
            + "\"multiSelect\": true,"
            + "\"emptyText\": \"Select a value\","
            + "\"dataSource\": \"/api/data\","
            + "\"options\": [{\"label\": \"Yes\", \"value\": \"true\"}]"
            + "}";

    ALMWidgetOptions options = gson.fromJson(json, ALMWidgetOptions.class);

    assertEquals("Show Filters", options.getName());
    assertEquals("widgetConfig.attributes.showFilters", options.getRef());
    assertEquals("boolean", options.getType());
    assertEquals("true", options.getDefaultValue());
    assertEquals("Toggle filter visibility", options.getDescription());
    assertTrue(options.getMandatory());
    assertFalse(options.getHidden());
    assertTrue(options.getMultiSelect());
    assertEquals("Select a value", options.getEmptyText());
    assertEquals("/api/data", options.getDataSource());
    assertNotNull(options.getOptions());
    assertEquals(1, options.getOptions().size());
    assertEquals("Yes", options.getOptions().get(0).get("label"));
    assertEquals("true", options.getOptions().get(0).get("value"));
  }
}
