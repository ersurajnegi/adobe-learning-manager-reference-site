(function(document, $, Granite) {
    "use strict";

    console.log('Widget dialog JavaScript loaded - VERSION 2.0');

    // Wait for dialog to be ready
    $(document).on("dialog-ready", function(e) {
        console.log('Dialog ready event fired - VERSION 2.0');
        
        // Wait for Coral components to be ready
        const waitForCoral = function() {
            const $dlg = $('.cq-dialog');
            const $select = $dlg.find('coral-select[name="./widgetType"]');
            
            if ($select.length === 0) {
                console.log('Coral select not ready yet, retrying...');
                setTimeout(waitForCoral, 100);
                return;
            }
            
            console.log('Coral select is ready, proceeding...');
            initializeDialog();
        };
        
        const initializeDialog = function() {
            const $dlg = $('.cq-dialog');
            const $select = $dlg.find('coral-select[name="./widgetType"]');
            
            console.log('Dialog element found:', $dlg.length);
            console.log('Select element found:', $select.length);

            if ($select.length === 0) {
                console.log('Widget type selector not found');
                // Try alternative selectors
                const $altSelect = $dlg.find('select[name="./widgetType"]');
                console.log('Alternative select found:', $altSelect.length);
                if ($altSelect.length > 0) {
                    $select = $altSelect;
                } else {
                    return;
                }
            }

            // Debug: Check if the dialog has the expected structure
            console.log('Dialog HTML structure check:');
            console.log('- Dialog classes:', $dlg.attr('class'));
            console.log('- Dialog children count:', $dlg.children().length);
            
            // Check for field groups
            const $allGroups = $dlg.find('.grw-type-group');
            console.log('Field groups found:', $allGroups.length);
            
            // Check for social group specifically
            const $socialGroup = $dlg.find('[data-cq-dialog-dropdown-showhide-value="social"]');
            console.log('Social group found:', $socialGroup.length);
            
            // Debug: Log the entire dialog structure
            console.log('Dialog structure:', $dlg.html().substring(0, 500) + '...');

            function apply(type) {
                console.log('VERSION 2.0 - Applying widget type:', type);
                
                // Use a more aggressive approach with direct DOM manipulation
                // Find all divs that contain form fields
                const allFieldDivs = $dlg.find('div').filter(function() {
                    return $(this).find('coral-checkbox[name*="./props/"], coral-numberinput[name*="./props/"], input[name*="./props/"], coral-select[name*="./props/"]').length > 0;
                });
                
                console.log('Found field divs:', allFieldDivs.length);
                
                // Hide all field divs first
                allFieldDivs.hide();
                console.log('Hidden all field divs');
                
                // Show only the fields for the selected type
                if (type === 'social') {
                    const socialDivs = allFieldDivs.filter(function() {
                        return $(this).find('coral-checkbox[name*="./props/social/"], coral-numberinput[name*="./props/social/"]').length > 0;
                    });
                    socialDivs.show();
                    console.log('VERSION 2.0 - Showing social learning fields:', socialDivs.length);
                } else if (type === 'calendar') {
                    const calendarDivs = allFieldDivs.filter(function() {
                        return $(this).find('coral-checkbox[name*="./props/calendar/"], coral-numberinput[name*="./props/calendar/"], coral-select[name*="./props/calendar/"]').length > 0;
                    });
                    calendarDivs.show();
                    console.log('VERSION 2.0 - Showing calendar fields:', calendarDivs.length);
                } else if (type === 'catalog') {
                    const catalogDivs = allFieldDivs.filter(function() {
                        return $(this).find('coral-checkbox[name*="./props/catalog/"], coral-numberinput[name*="./props/catalog/"], input[name*="./props/catalog/"]').length > 0;
                    });
                    catalogDivs.show();
                    console.log('VERSION 2.0 - Showing catalog fields:', catalogDivs.length);
                } else {
                    // For other types, show all fields as fallback
                    allFieldDivs.show();
                    console.log('VERSION 2.0 - Showing all fields as fallback');
                }
                
                // Debug: Count visible fields
                const visibleSocialFields = $dlg.find('coral-checkbox[name*="./props/social/"]:visible').length;
                const visibleCalendarFields = $dlg.find('coral-checkbox[name*="./props/calendar/"]:visible').length;
                const visibleCatalogFields = $dlg.find('coral-checkbox[name*="./props/catalog/"]:visible').length;
                
                console.log(`VERSION 2.0 - Visible fields - Social: ${visibleSocialFields}, Calendar: ${visibleCalendarFields}, Catalog: ${visibleCatalogFields}`);
            }

            // Initial state
            const initialType = $select.val();
            console.log('Initial widget type:', initialType);
            if (initialType) {
                apply(initialType);
            }

            // Handle changes - try multiple event types
            $select.on('change', function(e) {
                console.log('Change event fired');
                const newType = e.target.value || e.target.selectedItem?.value;
                console.log('Widget type changed to:', newType);
                if (newType) {
                    apply(newType);
                }
            });

            // Handle Coral-specific events
            $select.on('coral-select:change', function(e) {
                console.log('Coral change event fired');
                const newType = e.target.value || e.target.selectedItem?.value;
                console.log('Coral widget type changed to:', newType);
                if (newType) {
                    apply(newType);
                }
            });

            // Handle selection events
            $select.on('coral-select:selection', function(e) {
                console.log('Coral selection event fired');
                const newType = e.target.value || e.target.selectedItem?.value;
                console.log('Coral selection changed to:', newType);
                if (newType) {
                    apply(newType);
                }
            });

            // Debug: Log the select element details
            console.log('Select element details:', {
                tagName: $select.prop('tagName'),
                classes: $select.attr('class'),
                name: $select.attr('name'),
                value: $select.val()
            });
        };
        
        // Start the process
        waitForCoral();
        
        // Force refresh after a delay to ensure the new JavaScript is loaded
        setTimeout(function() {
            console.log('VERSION 2.0 - Force refresh check');
            const $dlg = $('.cq-dialog');
            if ($dlg.length > 0) {
                console.log('VERSION 2.0 - Dialog found, re-initializing...');
                initializeDialog();
            }
        }, 1000);
    });

})(document, Granite.$, Granite);
