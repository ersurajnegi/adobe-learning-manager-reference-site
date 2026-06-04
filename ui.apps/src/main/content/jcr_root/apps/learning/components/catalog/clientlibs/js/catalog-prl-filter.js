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

(function (document, window, $) {
    'use strict';

    var PRODUCTS_FILTER_REL = '.alm-catalog-dialog-products-filter';
    var ROLES_FILTER_REL    = '.alm-catalog-dialog-roles-filter';

    function findALMWindow() {
        var candidates = [window, window.parent, window.top];

        // In AEM author mode the page React app runs inside the content iframe,
        // accessible via Granite.author.ContentFrame rather than any ancestor frame.
        try {
            var contentFrame = window.top &&
                               window.top.Granite &&
                               window.top.Granite.author &&
                               window.top.Granite.author.ContentFrame;
            if (contentFrame && contentFrame.contentWindow) {
                candidates.push(contentFrame.contentWindow);
            }
        } catch (e) { /* cross-origin guard */ }

        for (var i = 0; i < candidates.length; i++) {
            try {
                var w = candidates[i];
                if (w && w.ALM && w.ALM.getALMConfig && w.ALM.getAccessToken) {
                    return w;
                }
            } catch (e) {}
        }
        return null;
    }

    function applyPrlFilterVisibility() {
        var almWindow = findALMWindow();
        if (!almWindow) {
            return;
        }

        var config, token;
        try {
            config = almWindow.ALM.getALMConfig();
            token  = almWindow.ALM.getAccessToken();
        } catch (e) {
            return;
        }

        if (!config || !config.primeApiURL || !token) {
            return;
        }

        $.ajax({
            url: config.primeApiURL + 'account',
            method: 'GET',
            headers: { 'Authorization': 'oauth ' + token },
            success: function (response) {
                var attributes = response && response.data && response.data.attributes;
                var prlCriteria = attributes && attributes.prlCriteria;

                if (!prlCriteria || !prlCriteria.enabled) {
                    return;
                }

                if (prlCriteria.products && prlCriteria.products.enabled) {
                    $(PRODUCTS_FILTER_REL).addClass('alm-prl-visible');
                }
                if (prlCriteria.roles && prlCriteria.roles.enabled) {
                    $(ROLES_FILTER_REL).addClass('alm-prl-visible');
                }
            },
            error: function () { /* checkboxes stay hidden on API failure */ }
        });
    }

    $(document).on('foundation-contentloaded', applyPrlFilterVisibility);

})(document, window, jQuery);
