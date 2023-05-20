package com.adobe.learning.core.utils;

import org.apache.http.client.config.RequestConfig;

public final class RequestUtils {

  private static final int TIMEOUT = 10000;

  private static final RequestConfig REQUEST_CONFIG =
      RequestConfig.custom()
          .setConnectTimeout(TIMEOUT)
          .setConnectionRequestTimeout(TIMEOUT)
          .setSocketTimeout(TIMEOUT)
          .build();

  public static RequestConfig getRequestConfig() {
    return REQUEST_CONFIG;
  }
}
