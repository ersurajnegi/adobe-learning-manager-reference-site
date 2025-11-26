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

package com.adobe.learning.core.entity;

import java.util.Collections;
import java.util.List;

/**
 * Entity class representing the account API response from ALM.
 */
public class AccountResponse {

  private String id;
  private String type;
  private String locale;
  private List<AccountTerminology> accountTerminologies;

  public AccountResponse() {}

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getType() {
    return type;
  }

  public void setType(String type) {
    this.type = type;
  }

  public String getLocale() {
    return locale;
  }

  public void setLocale(String locale) {
    this.locale = locale;
  }

  public List<AccountTerminology> getAccountTerminologies() {
    return accountTerminologies != null
        ? Collections.unmodifiableList(accountTerminologies)
        : Collections.emptyList();
  }

  public void setAccountTerminologies(List<AccountTerminology> accountTerminologies) {
    this.accountTerminologies =
        accountTerminologies != null
            ? Collections.unmodifiableList(accountTerminologies)
            : Collections.emptyList();
  }
}

