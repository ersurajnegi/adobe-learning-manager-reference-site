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
     * ALM Configuration Helper
     * Provides reusable methods for accessing ALM configuration and authentication
     */
    var ALMConfigHelper = (function() {
        var cachedWindow = null;

        /**
         * Check if a window has ALM configuration
         */
        function hasALMConfig(win) {
            try {
                return win && win.ALM && win.ALM.getALMConfig && win.ALM.getAccessToken;
            } catch (e) {
                return false;
            }
        }

        /**
         * Recursively search frames in a window
         */
        function searchFrames(win) {
            if (!win) return null;

            try {
                for (var i = 0; i < win.frames.length; i++) {
                    try {
                        var frame = win.frames[i];
                        if (hasALMConfig(frame)) {
                            return frame;
                        }
                        var result = searchFrames(frame);
                        if (result) return result;
                    } catch (e) {
                        // Skip inaccessible frames
                    }
                }
            } catch (e) {
                // Skip if frames are inaccessible
            }
            return null;
        }

        /**
         * Find the window object containing ALM configuration
         * Searches current window, parent, top, and all frames recursively
         */
        function findALMWindow() {
            // Return cached window if available
            if (cachedWindow && hasALMConfig(cachedWindow)) {
                return cachedWindow;
            }

            // Check in order: current -> parent -> top -> frames
            var windowsToCheck = [
                window,
                window.parent !== window ? window.parent : null,
                window.top !== window ? window.top : null
            ];

            // Check direct windows first
            for (var i = 0; i < windowsToCheck.length; i++) {
                if (hasALMConfig(windowsToCheck[i])) {
                    cachedWindow = windowsToCheck[i];
                    return cachedWindow;
                }
            }

            // Search frames in parent and top
            var result = searchFrames(window.parent);
            if (result) {
                cachedWindow = result;
                return cachedWindow;
            }

            result = searchFrames(window.top);
            if (result) {
                cachedWindow = result;
                return cachedWindow;
            }

            return null;
        }

        /**
         * Get ALM configuration object
         * @returns {Object|null} ALM configuration or null if not found
         */
        function getConfig() {
            var almWindow = findALMWindow();
            if (!almWindow) {
                console.error('ALM configuration not found in any window');
                return null;
            }

            try {
                var config = almWindow.ALM.getALMConfig();
                if (!config || !config.primeApiURL) {
                    console.error('ALM configuration or primeApiURL not available');
                    return null;
                }
                return config;
            } catch (e) {
                console.error('Error getting ALM configuration:', e);
                return null;
            }
        }

        /**
         * Get ALM access token
         * @returns {string|null} Access token or null if not found
         */
        function getToken() {
            var almWindow = findALMWindow();
            if (!almWindow) {
                console.error('ALM configuration not found in any window');
                return null;
            }

            try {
                var token = almWindow.ALM.getAccessToken();
                if (!token) {
                    console.error('ALM access token not available');
                    return null;
                }
                return token;
            } catch (e) {
                console.error('Error getting ALM access token:', e);
                return null;
            }
        }

        /**
         * Get both config and token
         * @returns {Object|null} Object with config and token, or null if either is missing
         */
        function getConfigAndToken() {
            var config = getConfig();
            var token = getToken();

            if (!config || !token) {
                return null;
            }

            return {
                config: config,
                token: token
            };
        }

        /**
         * Make an authenticated API call to ALM
         * @param {string} endpoint - API endpoint (relative to primeApiURL)
         * @param {Object} options - jQuery AJAX options (method, data, etc.)
         * @param {Function} callback - Callback function(data, error)
         */
        function makeApiCall(endpoint, options, callback) {
            var configAndToken = getConfigAndToken();
            if (!configAndToken) {
                callback(null, 'ALM configuration or token not available');
                return;
            }

            var apiUrl = configAndToken.config.primeApiURL + endpoint;
            var ajaxOptions = $.extend({}, options, {
                url: apiUrl,
                headers: $.extend({}, options.headers || {}, {
                    'Authorization': 'oauth ' + configAndToken.token,
                    'Content-Type': 'application/json'
                }),
                success: function(response) {
                    callback(response, null);
                },
                error: function(xhr, status, error) {
                    console.error('ALM API call failed:', error);
                    console.error('Status:', status);
                    console.error('Response:', xhr.responseText);
                    callback(null, error);
                }
            });

            $.ajax(ajaxOptions);
        }

        // Public API
        return {
            getConfig: getConfig,
            getToken: getToken,
            getConfigAndToken: getConfigAndToken,
            makeApiCall: makeApiCall
        };
    })();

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
        window.ALM.Autocomplete.registerDataSource('test', function(query, callback) {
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

        /**
         * Catalog Data Source
         * Fetches catalog data from ALM API with search query support
         */
        window.ALM.Autocomplete.registerDataSource('catalog', function(query, callback) {
            // Build request body
            var requestBody = {
                'filter.loTypes': ['catalog'],
                'query': query || '', // Use empty string if no query
                'sort': 'relevance',
                'pageLimit': 10
            };

            // Make API call using helper
            ALMConfigHelper.makeApiCall('/search/query', {
                method: 'POST',
                data: JSON.stringify(requestBody),
                dataType: 'json'
            }, function(response, error) {
                if (error) {
                    callback([]);
                    return;
                }

                // Parse response and extract catalog data
                var catalogs = [];
                if (response && response.data && Array.isArray(response.data)) {
                    catalogs = response.data.map(function(item) {
                        return {
                            value: item.id,
                            text: item.attributes.name
                        };
                    });
                }

                callback(catalogs);
            });
        });

        console.log('ALM Autocomplete data sources registered successfully');
    });

})(document, window, jQuery);

