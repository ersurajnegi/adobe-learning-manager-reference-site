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

(function(document, $) {
    "use strict";

    // Function to trigger ALM rescan for new containers
    function triggerALMRescan() {
        console.log('Triggering ALM rescan for new containers...');
        
        // Try different ALM rescan methods
        if (window.ALM && window.ALM.rescanPortals) {
            console.log('Calling ALM.rescanPortals()');
            window.ALM.rescanPortals();
        } else if (window.ALM && window.ALM.scanContainers) {
            console.log('Calling ALM.scanContainers()');
            window.ALM.scanContainers();
        } else if (window.ALMReactWidgets && window.ALMReactWidgets.scanContainers) {
            console.log('Calling ALMReactWidgets.scanContainers()');
            window.ALMReactWidgets.scanContainers();
        } else {
            console.log('ALM rescan methods not found, containers will be picked up on next page load');
        }
    }

    // Trigger rescan when DOM is ready
    $(document).ready(function() {
        // Small delay to ensure ALM is loaded
        setTimeout(triggerALMRescan, 100);
    });

    // Also trigger on window load as fallback
    $(window).on('load', function() {
        setTimeout(triggerALMRescan, 200);
    });

    // Expose function globally for manual triggering
    window.triggerALMRescan = triggerALMRescan;

})(document, jQuery);
