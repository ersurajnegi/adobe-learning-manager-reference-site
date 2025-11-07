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
 * Courses & Paths Widget Module
 * 
 * Encapsulates all logic related to the Courses & Paths widget behavior.
 * This includes:
 * - Conditional field visibility based on isSourceSelected radio button
 * - Dynamic label updates based on source selection (CATALOGS/ROLES/PRODUCTS)
 * - Event handling for source dropdown and radio button changes
 */
(function (window, $) {
    "use strict";
    
    const CP_DIALOG_REL = ".cp-dialog-form-rel";
    const WIDGET_REF = 'com.adobe.captivateprime.courses.and.paths';

    /**
     * Get source-specific labels for autocomplete
     * @private
     */
    function getSourceLabels(source) {
        const labels = {
            'CATALOGS': {
                fieldLabel: 'Source details',
                placeholder: 'Select catalog'
            },
            'ROLES': {
                fieldLabel: 'Source details',
                placeholder: 'Select role'
            },
            'PRODUCTS': {
                fieldLabel: 'Source details',
                placeholder: 'Select product'
            }
        };
        return labels[source] || labels['CATALOGS'];
    }

    /**
     * Update autocomplete labels based on source
     * @private
     */
    function updateLabels(source) {
        const labels = getSourceLabels(source);
        
        const $autocompleteWrapper = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]').closest('.coral-Form-fieldwrapper');
        const $fieldLabel = $autocompleteWrapper.find('.coral-Form-fieldlabel');
        if ($fieldLabel.length > 0) {
            $fieldLabel.text(labels.fieldLabel);
        }
        
        // Update autocomplete placeholder for both hidden and display fields
        const $autocompleteInput = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]');
        if ($autocompleteInput.length > 0) {
            $autocompleteInput.attr('placeholder', labels.placeholder);
        }
        
        // Also update display field if it exists (for single-select autocomplete)
        const $displayInput = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails_display"]');
        if ($displayInput.length > 0) {
            $displayInput.attr('placeholder', labels.placeholder);
        }
    }

    /**
     * Initialize radio button defaults and field visibility
     * If sourceDetails or loIds has value, select appropriate radio
     * @public
     */
    function initializeDefaults() {
        const selectedWidget = $('.selector-widget coral-select-item:selected').val();
        
        console.log('[CoursesAndPaths] initializeDefaults called, selected widget:', selectedWidget);
        
        // Only apply defaults for Courses & Paths widget
        if (selectedWidget !== WIDGET_REF) {
            return;
        }
        
        const $isSourceSelected = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.isSourceSelected"]');
        const hasChecked = $isSourceSelected.filter(':checked').length > 0;
        
        console.log('[CoursesAndPaths] Found radio buttons:', $isSourceSelected.length, 'checked:', hasChecked);
        
        if (!hasChecked) {
            const sourceDetails = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]').val();
            const loIds = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.loIds"]').val();
            
            console.log('[CoursesAndPaths] Field values - sourceDetails:', sourceDetails, 'loIds:', loIds);
            
            const hasSourceDetails = sourceDetails && sourceDetails.trim().length > 0;
            const hasLoIds = loIds && loIds.trim().length > 0;
            
            // Select "true" (select source) if sourceDetails has value, otherwise "false" (manual) if loIds has value
            let defaultValue = 'true';
            if (hasLoIds && !hasSourceDetails) {
                defaultValue = 'false';
            }
            
            console.log('[CoursesAndPaths] Setting default radio value to:', defaultValue);
            $(CP_DIALOG_REL).find(`[name="./widgetConfig.attributes.isSourceSelected"][value="${defaultValue}"]`).prop('checked', true);
        }
        
        // Initialize catalog text display for saved values
        initializeCatalogDisplay();
    }

    /**
     * Update mandatory/required attributes based on visibility
     * Note: This only sets the required attribute for form validation,
     * but does NOT show visual errors until user tries to submit
     * @private
     */
    function updateMandatoryFields(isSourceSelected) {
        // Get the actual input fields (not display fields)
        const $sourceDetailsField = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]');
        const $loIdsField = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.loIds"]');
        
        // Get the display fields for validation
        const $sourceDetailsDisplayField = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails_display"]');
        const $loIdsDisplayField = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.loIds_display"]');
        
        if (isSourceSelected === 'true') {
            // sourceDetails is mandatory, loIds is not
            $sourceDetailsField.attr('required', 'required');
            $sourceDetailsField.attr('aria-required', 'true');
            $sourceDetailsDisplayField.attr('required', 'required');
            $sourceDetailsDisplayField.attr('aria-required', 'true');
            
            $loIdsField.removeAttr('required');
            $loIdsField.removeAttr('aria-required');
            $loIdsDisplayField.removeAttr('required');
            $loIdsDisplayField.removeAttr('aria-required');
        } else {
            // loIds is mandatory, sourceDetails is not
            $loIdsField.attr('required', 'required');
            $loIdsField.attr('aria-required', 'true');
            $loIdsDisplayField.attr('required', 'required');
            $loIdsDisplayField.attr('aria-required', 'true');
            
            $sourceDetailsField.removeAttr('required');
            $sourceDetailsField.removeAttr('aria-required');
            $sourceDetailsDisplayField.removeAttr('required');
            $sourceDetailsDisplayField.removeAttr('aria-required');
        }
        
        console.log('[CoursesAndPaths] Updated mandatory fields - sourceDetails required:', isSourceSelected === 'true', 'loIds required:', isSourceSelected === 'false');
    }

    /**
     * Handle Courses & Paths widget UI updates
     * Shows/hides fields based on isSourceSelected value
     * @public
     */
    function handleUI() {
        const selectedWidget = $('.selector-widget coral-select-item:selected').val();
        
        // Only handle UI for Courses & Paths widget
        if (selectedWidget !== WIDGET_REF) {
            return;
        }
        
        console.log('[CoursesAndPaths] handleUI called');
        
        const $sourceDropdown = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.coursesAndPaths.source"]');
        const source = $sourceDropdown.val();
        
        console.log('[CoursesAndPaths] Found source dropdown:', $sourceDropdown.length, 'value:', source);
        
        // Update labels based on source
        updateLabels(source);
        
        const $sourceWrapper = $sourceDropdown.closest('.coral-Form-fieldwrapper');
        const $sourceDetailsWrapper = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]').closest('.coral-Form-fieldwrapper');
        const $loIdsWrapper = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.loIds"]').closest('.coral-Form-fieldwrapper');
        
        console.log('[CoursesAndPaths] Found wrappers - source:', $sourceWrapper.length, 'sourceDetails:', $sourceDetailsWrapper.length, 'loIds:', $loIdsWrapper.length);
        
        // Check radio selection
        const isSourceSelected = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.isSourceSelected"]:checked').val();
        
        console.log('[CoursesAndPaths] Radio value:', isSourceSelected);
        
        if (isSourceSelected === 'true') {
            // Show source and sourceDetails, hide loIds
            console.log('[CoursesAndPaths] Showing source and sourceDetails, hiding loIds');
            $sourceWrapper.removeAttr('hidden');
            $sourceDetailsWrapper.removeAttr('hidden');
            $loIdsWrapper.attr('hidden', '');
        } else {
            // Hide source and sourceDetails, show loIds
            console.log('[CoursesAndPaths] Hiding source and sourceDetails, showing loIds');
            $sourceWrapper.attr('hidden', '');
            $sourceDetailsWrapper.attr('hidden', '');
            $loIdsWrapper.removeAttr('hidden');
        }
        
        // Update mandatory fields based on visibility
        updateMandatoryFields(isSourceSelected);
    }

    /**
     * Initialize catalog display for saved values
     * Catalogs store ID but need to display name
     * @private
     */
    function initializeCatalogDisplay() {
        const selectedWidget = $('.selector-widget coral-select-item:selected').val();
        
        if (selectedWidget !== WIDGET_REF) {
            return;
        }
        
        // Small delay to ensure autocomplete is initialized
        setTimeout(function() {
            const source = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.coursesAndPaths.source"]').val();
            const sourceDetails = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]').val();
            
            // Only for catalogs with a saved ID value
            if (source === 'CATALOGS' && sourceDetails && sourceDetails.trim().length > 0) {
                // Check if display field already has text (autocomplete already initialized it)
                const $displayField = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails_display"]');
                if ($displayField.length > 0 && (!$displayField.val() || $displayField.val().trim().length === 0)) {
                    // Fetch catalog name by ID
                    if (window.ALM && window.ALM.ALMWidget && window.ALM.ALMWidget.Autocomplete && 
                        window.ALM.ALMWidget.Autocomplete.fetchCatalogsByIds) {
                        
                        window.ALM.ALMWidget.Autocomplete.fetchCatalogsByIds([sourceDetails], function(catalogs) {
                            if (catalogs && catalogs.length > 0) {
                                // Update display field with catalog name
                                $displayField.val(catalogs[0].text);
                            }
                        });
                    }
                }
            }
        }, 300);
    }

    /**
     * Handle source dropdown change
     * Clears sourceDetails and refreshes autocomplete with new datasource
     * @public
     */
    function handleSourceChange() {
        const selectedWidget = $('.selector-widget coral-select-item:selected').val();
        
        if (selectedWidget === WIDGET_REF) {
            // Clear sourceDetails field
            clearSourceDetails();
            
            // Update UI with new source labels
            handleUI();
            
            // Re-initialize autocomplete to fetch from new source
            // The datasource will automatically use the new source value
            const $sourceDetailsField = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]');
            if ($sourceDetailsField.length > 0) {
                // Trigger a refresh by focusing and blurring (if autocomplete is initialized)
                const clearFn = $sourceDetailsField.data('autocomplete-clear');
                if (clearFn) {
                    // Field is already cleared, just need to refresh datasource on next search
                    // The datasource will check the current source value automatically
                }
            }
        }
    }

    /**
     * Clear sourceDetails field
     * @private
     */
    function clearSourceDetails() {
        let $sourceDetails = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails_display"]');
        if ($sourceDetails.length === 0) {
            $sourceDetails = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]');
        }
        
        // Get the clear function exposed by autocomplete
        const clearFn = $sourceDetails.data('autocomplete-clear');
        
        if (clearFn && typeof clearFn === 'function') {
            clearFn();
        } else {
            // Fallback
            $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]').val('');
            $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails_display"]').val('');
        }
    }

    /**
     * Clear loIds field
     * @private
     */
    function clearLoIds() {
        let $loIds = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.loIds_display"]');
        if ($loIds.length === 0) {
            $loIds = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.loIds"]');
        }
        
        // Get the clear function exposed by autocomplete
        const clearFn = $loIds.data('autocomplete-clear');
        
        if (clearFn && typeof clearFn === 'function') {
            clearFn();
        } else {
            // Fallback
            $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.loIds"]').val('');
            $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.loIds_display"]').val('');
        }
    }

    /**
     * Reset Courses & Paths fields when switching away
     * @public
     */
    function resetFields() {
        // Clear both autocomplete fields
        clearSourceDetails();
        clearLoIds();
        
        $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.isSourceSelected"][value="true"]').prop('checked', true);
        $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.isSourceSelected"][value="false"]').prop('checked', false);
        
        // Reset source dropdown to default
        $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.coursesAndPaths.source"]').val('CATALOGS');
    }

    /**
     * Validate mandatory fields before dialog submission
     * @returns {boolean} True if validation passes, false otherwise
     * @public
     */
    function validateFields() {
        const selectedWidget = $('.selector-widget coral-select-item:selected').val();
        
        // Only validate for Courses & Paths widget
        if (selectedWidget !== WIDGET_REF) {
            return true;
        }
        
        const isSourceSelected = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.isSourceSelected"]:checked').val();
        
        if (isSourceSelected === 'true') {
            // Validate sourceDetails is filled
            const sourceDetails = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]').val();
            
            if (!sourceDetails || sourceDetails.trim().length === 0) {
                // Show error message
                const $sourceDetailsWrapper = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]').closest('.coral-Form-fieldwrapper');
                showValidationError($sourceDetailsWrapper, 'Source details is required');
                return false;
            }
        } else {
            // Validate loIds is filled
            const loIds = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.loIds"]').val();
            
            if (!loIds || loIds.trim().length === 0) {
                // Show error message
                const $loIdsWrapper = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.loIds"]').closest('.coral-Form-fieldwrapper');
                showValidationError($loIdsWrapper, 'At least one course or learning path is required');
                return false;
            }
        }
        
        return true;
    }
    
    /**
     * Show validation error message
     * @private
     */
    function showValidationError($fieldWrapper, message) {
        // Remove any existing error
        $fieldWrapper.find('.alm-validation-error').remove();
        
        // Add error message
        const $error = $('<span class="alm-validation-error coral-Form-fielderror coral-Icon coral-Icon--sizeS coral-Icon--alert" role="img" aria-label="error"></span>');
        $error.append('<span class="coral-Form-fielderror-label">' + message + '</span>');
        $fieldWrapper.append($error);
        
        // Add error class to field
        $fieldWrapper.addClass('is-invalid');
    }
    
    /**
     * Clear validation error message
     * @private
     */
    function clearValidationError($fieldWrapper) {
        $fieldWrapper.find('.alm-validation-error').remove();
        $fieldWrapper.removeClass('is-invalid');
    }

    /**
     * Setup event listeners for Courses & Paths widget
     * @public
     */
    function setupEventListeners() {
        $(document).on('change', CP_DIALOG_REL + ' [name="./widgetConfig.attributes.coursesAndPaths.source"]', function() {
            const selectedWidget = $('.selector-widget coral-select-item:selected').val();
            if (selectedWidget === WIDGET_REF) {
                handleSourceChange();
            }
        });
        
        $(document).on('change', CP_DIALOG_REL + ' [name="./widgetConfig.attributes.isSourceSelected"]', function() {
            const selectedWidget = $('.selector-widget coral-select-item:selected').val();
            if (selectedWidget === WIDGET_REF) {
                const isSourceSelected = $(this).val();
                
                // Clear any existing validation errors when switching modes
                const $sourceDetailsWrapper = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.sourceDetails"]').closest('.coral-Form-fieldwrapper');
                const $loIdsWrapper = $(CP_DIALOG_REL).find('[name="./widgetConfig.attributes.loIds"]').closest('.coral-Form-fieldwrapper');
                clearValidationError($sourceDetailsWrapper);
                clearValidationError($loIdsWrapper);
                
                // Clear the field that's being hidden
                if (isSourceSelected === 'true') {
                    clearLoIds();
                } else {
                    clearSourceDetails();
                }
                
                handleUI();
            }
        });
        
        // Clear validation errors when user fills in the required field
        $(document).on('change', CP_DIALOG_REL + ' [name="./widgetConfig.attributes.sourceDetails"]', function() {
            const selectedWidget = $('.selector-widget coral-select-item:selected').val();
            if (selectedWidget === WIDGET_REF) {
                const $wrapper = $(this).closest('.coral-Form-fieldwrapper');
                // Only clear if there's actually a value now
                if ($(this).val() && $(this).val().trim().length > 0) {
                    clearValidationError($wrapper);
                }
            }
        });
        
        $(document).on('change', CP_DIALOG_REL + ' [name="./widgetConfig.attributes.loIds"]', function() {
            const selectedWidget = $('.selector-widget coral-select-item:selected').val();
            if (selectedWidget === WIDGET_REF) {
                const $wrapper = $(this).closest('.coral-Form-fieldwrapper');
                // Only clear if there's actually a value now
                if ($(this).val() && $(this).val().trim().length > 0) {
                    clearValidationError($wrapper);
                }
            }
        });
        
        // Intercept dialog submit and validate
        $(document).on('click', '.cq-dialog-submit', function(e) {
            if (!validateFields()) {
                e.preventDefault();
                e.stopImmediatePropagation();
                return false;
            }
        });
    }

    // Expose public API to window.ALM.ALMWidget namespace
    window.ALM = window.ALM || {};
    window.ALM.ALMWidget = window.ALM.ALMWidget || {};
    window.ALM.ALMWidget.CoursesAndPathsWidget = {
        initializeDefaults: initializeDefaults,
        handleUI: handleUI,
        setupEventListeners: setupEventListeners,
        resetFields: resetFields
    };

    console.log('[ALM Courses & Paths Widget] Module loaded');

})(window, jQuery);

