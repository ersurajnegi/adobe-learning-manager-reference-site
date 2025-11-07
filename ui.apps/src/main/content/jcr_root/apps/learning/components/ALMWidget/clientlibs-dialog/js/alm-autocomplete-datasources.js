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
     * Cache for roles and products data
     * Stores fetched data to avoid redundant API calls since filtering is done client-side
     * Using object wrappers to allow pass-by-reference
     */
    var rolesCacheWrapper = { value: null };
    var productsCacheWrapper = { value: null };

    /**
     * Value transformation strategies
     * Defines how to transform API response data for different use cases
     */
    var TRANSFORM_STRATEGIES = {
        // Use ID as value, name as text (for category widget)
        ID_AS_VALUE: 'id_as_value',
        // Use name as both value and text (for coursesandpaths widget roles/products)
        NAME_AS_VALUE: 'name_as_value'
    };

    /**
     * Helper function to extract numeric ID from full ID string by removing type prefix
     * Handles IDs in format "type:numericId" and extracts only the numeric portion
     * @param {string} fullId - Full ID string (e.g., "recommendationRole:539")
     * @param {string} type - Type prefix to remove (e.g., "recommendationRole")
     * @returns {string} Extracted numeric ID (e.g., "539") or original ID if prefix not found
     */
    function extractNumericId(fullId, type) {
        if (!fullId || typeof fullId !== 'string') {
            return fullId || '';
        }
        
        // If type is provided, remove the "type:" prefix
        if (type && fullId.startsWith(type + ':')) {
            return fullId.substring(type.length + 1);
        }
        
        // Fallback: return original ID if no type match
        return fullId;
    }

    /**
     * Helper function to filter items based on query
     * @param {Array} items - Array of items to filter
     * @param {string} query - Search query string
     * @returns {Array} Filtered items
     */
    function filterItems(items, query) {
        if (!query || query.trim().length === 0) {
            return items;
        }
        var lowerQuery = query.toLowerCase();
        return items.filter(function(item) {
            return item.text.toLowerCase().includes(lowerQuery);
        });
    }

    /**
     * Transform data based on strategy
     * @param {Array} data - Array of {value, text} objects
     * @param {string} strategy - Transformation strategy
     * @returns {Array} Transformed data
     */
    function transformData(data, strategy) {
        if (strategy === TRANSFORM_STRATEGIES.NAME_AS_VALUE) {
            return data.map(function(item) {
                return {
                    value: item.text,  // Use name as value
                    text: item.text
                };
            });
        }
        // Default: ID_AS_VALUE - return as is
        return data;
    }

    /**
     * Generic function to fetch cached resources (roles or products)
     * @param {string} endpoint - API endpoint
     * @param {Object} cache - Cache object reference {get, set}
     * @param {string} typePrefix - Type prefix for ID extraction
     * @param {string} query - Search query
     * @param {string} transformStrategy - Value transformation strategy
     * @param {Function} callback - Callback function
     */
    function fetchCachedResource(endpoint, cache, typePrefix, query, transformStrategy, callback) {
        // If data is already cached, transform, filter and return immediately
        if (cache.value !== null) {
            var transformed = transformData(cache.value, transformStrategy);
            var filtered = filterItems(transformed, query);
            callback(filtered);
            return;
        }

        // First call - fetch from API and cache the results
        ALMConfigHelper.makeApiCall(endpoint, {
            method: 'GET',
            dataType: 'json'
        }, function(response, error) {
            if (error) {
                callback([]);
                return;
            }

            // Parse response and extract data
            var items = [];
            if (response && response.data && Array.isArray(response.data)) {
                items = response.data.map(function(item) {
                    return {
                        value: extractNumericId(item.id, item.type),
                        text: item.attributes.name
                    };
                });
            }

            // Cache the results for future calls (always store with ID as value)
            cache.value = items;

            // Transform based on strategy, filter and return
            var transformed = transformData(items, transformStrategy);
            var filtered = filterItems(transformed, query);
            callback(filtered);
        });
    }

    /**
     * Wait for ALM.ALMWidget.Autocomplete to be available
     */
    $(document).ready(function() {
        if (!window.ALM || !window.ALM.ALMWidget || !window.ALM.ALMWidget.Autocomplete) {
            console.warn('ALM.ALMWidget.Autocomplete not available. Make sure alm-autocomplete.js is loaded first.');
            return;
        }

        /**
         * Example 1: Static Data Source
         * Use this pattern for predefined options that don't require API calls
         */
        window.ALM.ALMWidget.Autocomplete.registerDataSource('test', function(query, callback) {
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
         * Fetches catalog data from ALM API with search query support
         * @param {string} query - Search query string
         * @param {Function} callback - Callback function to receive catalog data
         */
        function getCatalogs(query, callback) {
            // Build request body
            var requestBody = {
                'filter.loTypes': ['catalog'],
                'query': query || null,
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
        }

        /**
         * Get catalogs by specific IDs (for fetching display names of preselected items)
         * @param {Array} catalogIds - Array of catalog IDs to fetch
         * @param {Function} callback - Callback function to receive catalog data
         */
        function getCatalogsByIds(catalogIds, callback) {
            if (!catalogIds || catalogIds.length === 0) {
                callback([]);
                return;
            }

            // Build request body with catalog IDs filter
            var requestBody = {
                'filter.loTypes': ['catalog'],
                'filter.catalogIds': catalogIds,
                'query': null,
                'sort': 'relevance',
                'pageLimit': catalogIds.length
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
        }

        /**
         * ========================================
         * ROLES AND PRODUCTS DATA SOURCES
         * ========================================
         */
        
        /**
         * Fetches recommendation roles from ALM API
         * Implements caching and client-side filtering
         * @param {string} query - Search query string for client-side filtering
         * @param {Function} callback - Callback function to receive roles data
         */
        function getRoles(query, callback) {
            fetchCachedResource(
                '/recommendationRoles?filter.showAllRecommendationCriteria=true',
                rolesCacheWrapper,
                'recommendationRole',
                query,
                TRANSFORM_STRATEGIES.ID_AS_VALUE,
                callback
            );
        }

        /**
         * Fetches recommendation products from ALM API
         * Implements caching and client-side filtering
         * @param {string} query - Search query string for client-side filtering
         * @param {Function} callback - Callback function to receive products data
         */
        function getProducts(query, callback) {
            fetchCachedResource(
                '/recommendationProducts?filter.showAllRecommendationCriteria=true',
                productsCacheWrapper,
                'recommendationProduct',
                query,
                TRANSFORM_STRATEGIES.ID_AS_VALUE,
                callback
            );
        }

        /**
         * Get Roles for Courses & Paths Widget
         * Returns {value: name, text: name} instead of {value: id, text: name}
         */
        function getRolesForCoursesAndPaths(query, callback) {
            fetchCachedResource(
                '/recommendationRoles?filter.showAllRecommendationCriteria=true',
                rolesCacheWrapper,
                'recommendationRole',
                query,
                TRANSFORM_STRATEGIES.NAME_AS_VALUE,
                callback
            );
        }

        /**
         * Get Products for Courses & Paths Widget
         * Returns {value: name, text: name} instead of {value: id, text: name}
         */
        function getProductsForCoursesAndPaths(query, callback) {
            fetchCachedResource(
                '/recommendationProducts?filter.showAllRecommendationCriteria=true',
                productsCacheWrapper,
                'recommendationProduct',
                query,
                TRANSFORM_STRATEGIES.NAME_AS_VALUE,
                callback
            );
        }

        /**
         * ========================================
         * WIDGET-SPECIFIC DATASOURCE REGISTRATIONS
         * ========================================
         */
        
        /**
         * Category Data Source
         * Dynamically fetches data based on the selected source (CATALOGS/ROLES/PRODUCTS)
         * Routes to appropriate API function based on DOM source selection
         */
        window.ALM.ALMWidget.Autocomplete.registerDataSource('category', function(query, callback) {
            // Query DOM to get the current source selection
            var $sourceField = $('.cp-dialog-form-rel [name="./widgetConfig.attributes.source"]');
            var source = $sourceField.val();

            // Route to appropriate data fetching function based on source
            if (source === 'ROLES') {
                getRoles(query, callback);
            } else if (source === 'PRODUCTS') {
                getProducts(query, callback);
            } else {
                // Default to catalogs for 'CATALOGS' or any other value
                getCatalogs(query, callback);
            }
        });

        /**
         * Courses & Paths Source Data Source
         * Similar to category but with different value storage:
         * - Catalogs: stores ID (same as category)
         * - Roles/Products: stores NAME (different from category which stores ID)
         */
        window.ALM.ALMWidget.Autocomplete.registerDataSource('coursesandpaths-source', function(query, callback) {
            // Query DOM to get the current source selection for Courses & Paths widget specifically
            var $sourceField = $('.cp-dialog-form-rel [name="./widgetConfig.attributes.source"][itemtype="com.adobe.captivateprime.courses.and.paths"]');
            var source = $sourceField.val();

            // Route to appropriate data fetching function based on source
            if (source === 'ROLES') {
                getRolesForCoursesAndPaths(query, callback);
            } else if (source === 'PRODUCTS') {
                getProductsForCoursesAndPaths(query, callback);
            } else {
                // For catalogs: use same as category (stores ID)
                getCatalogs(query, callback);
            }
        });

        /**
         * ========================================
         * LEARNING OBJECTS (LO) DATA SOURCE
         * ========================================
         */
        
        /**
         * Fetch Learning Objects (Courses, Learning Programs, Job Aids, Certifications)
         * Uses /search/query API endpoint (same as catalogs)
         * @param {string} query - Search query
         * @param {Function} callback - Callback function to return results
         */
        function getLearningObjects(query, callback) {
            // Build request body
            var requestBody = {
                'filter.loTypes': [
                    'course',
                    'learningProgram',
                    'jobAid',
                    'certification'
                ],
                'query': query || null,
                'sort': 'relevance',
                'pageLimit': 10
            };

            // Make API call using helper (same endpoint as catalogs)
            ALMConfigHelper.makeApiCall('/search/query', {
                method: 'POST',
                data: JSON.stringify(requestBody),
                dataType: 'json'
            }, function(response, error) {
                if (error) {
                    callback([]);
                    return;
                }

                // Parse response and extract learning objects data
                var learningObjects = [];
                if (response && response.data && Array.isArray(response.data)) {
                    learningObjects = response.data.map(function(item) {
                        return {
                            value: item.id,  // e.g., "course:12075786"
                            text: item.attributes.name
                        };
                    });
                }
                
                callback(learningObjects);
            });
        }

        /**
         * Register 'lo' datasource for Learning Objects
         */
        window.ALM.ALMWidget.Autocomplete.registerDataSource('lo', getLearningObjects);

        /**
         * Expose utility functions for fetching items by IDs
         * Used for initializing display text of preselected values
         */
        window.ALM.ALMWidget.Autocomplete.fetchCatalogsByIds = getCatalogsByIds;

        console.log('ALM Autocomplete data sources registered successfully (category, coursesandpaths-source, and lo)');
    });

})(document, window, jQuery);

