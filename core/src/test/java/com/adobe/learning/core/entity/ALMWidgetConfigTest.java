package com.adobe.learning.core.entity;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

public class ALMWidgetConfigTest {

  @Test
  public void testOptionsImmutability() {
    ALMWidgetConfig config = new ALMWidgetConfig();

    // Set options with a mutable list
    List<ALMWidgetOptions> options = new ArrayList<>();
    ALMWidgetOptions opt = new ALMWidgetOptions();
    opt.setName("testOption");
    opt.setType("string");
    options.add(opt);
    config.setOptions(options);

    // getOptions returns correct data
    assertEquals(1, config.getOptions().size());
    assertEquals("testOption", config.getOptions().get(0).getName());

    // getOptions returns unmodifiable list
    assertThrows(
        UnsupportedOperationException.class,
        () -> config.getOptions().add(new ALMWidgetOptions()));

    // allowedAccountTypes returns null when unset (no defensive wrapping)
    assertNull(config.getAllowedAccountTypes());
  }
}
