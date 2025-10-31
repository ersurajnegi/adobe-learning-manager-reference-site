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

/**
 * ALM Autocomplete Data Sources
 * 
 * Register custom data sources for autocomplete fields.
 * This file contains example implementations that you can customize
 * based on your actual API endpoints and requirements.
 */
(function (document, window, $) {
    'use strict';

    /**
     * Wait for ALM.Autocomplete to be available
     */
    $(document).ready(function() {
        if (!window.ALM || !window.ALM.Autocomplete) {
            console.warn('ALM.Autocomplete not available. Make sure alm-autocomplete.js is loaded first.');
            return;
        }

        /**
         * Example 1: Static Data Source
         * Use this pattern for predefined options that don't require API calls
         */
        window.ALM.Autocomplete.registerDataSource('catalog', function(query, callback) {
            const widgetTypes = [
                { value: 'test1', text: 'test1' },
                { value: 'test2', text: 'test2' }
            ];

            // Filter based on user input
            const filtered = widgetTypes.filter(function(type) {
                return type.text.toLowerCase().includes(query.toLowerCase());
            });

            callback(filtered);
        });

        console.log('ALM Autocomplete data sources registered successfully');
    });

})(document, window, jQuery);

