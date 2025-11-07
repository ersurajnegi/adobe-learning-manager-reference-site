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
 * ALM Autocomplete Implementation - Enhanced Multi-Select
 * 
 * Provides autocomplete functionality with:
 * - Force selection (no custom text allowed)
 * - Multiple data sources support
 * - Dynamic field handling
 * - Enhanced multi-select with tags, checkboxes
 */
(function (document, window, $) {
    'use strict';

    const AUTOCOMPLETE_FIELD_CLASS = 'alm-autocomplete-field';
    const AUTOCOMPLETE_WRAPPER_CLASS = 'alm-autocomplete-wrapper';
    const AUTOCOMPLETE_SELECTION_LIST_CLASS = 'alm-selection-list';
    const AUTOCOMPLETE_SELECTION_ITEM_CLASS = 'alm-selection-item';
    const AUTOCOMPLETE_LIST_CLASS = 'alm-autocomplete-list';
    const AUTOCOMPLETE_ITEM_CLASS = 'alm-autocomplete-item';
    const AUTOCOMPLETE_ACTIVE_CLASS = 'is-active';
    const AUTOCOMPLETE_VISIBLE_CLASS = 'is-visible';
    const AUTOCOMPLETE_OPEN_CLASS = 'is-open';
    const MIN_SEARCH_LENGTH = 0; // Changed to 0 to show all on focus
    const DEBOUNCE_DELAY = 300;
    
    // Timeout constants
    const BLUR_DELAY = 200;
    const INIT_DELAY = 200;
    const WIDGET_CHANGE_DELAY = 100;
    
    // Singleton document click handler flag
    let documentClickHandlerBound = false;

    /**
     * Data source registry
     */
    const dataSources = {
        default: function(query, callback) {
            callback([]);
        },
        
        example: function(query, callback) {
            setTimeout(function() {
                const suggestions = [
                    { value: 'option1', text: 'Option 1' },
                    { value: 'option2', text: 'Option 2' },
                    { value: 'option3', text: 'Option 3' }
                ].filter(function(item) {
                    return item.text.toLowerCase().includes(query.toLowerCase());
                });
                callback(suggestions);
            }, 100);
        }
    };

    function registerDataSource(name, fn) {
        dataSources[name] = fn;
    }

    function getDataSource(name) {
        return dataSources[name] || dataSources.default;
    }

    function debounce(func, wait) {
        let timeout;
        return function executedFunction() {
            const context = this;
            const args = arguments;
            const later = function() {
                timeout = null;
                func.apply(context, args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * AutocompleteField class
     */
    function AutocompleteField($field) {
        this.$field = $field;
        this.$wrapper = null;
        this.$fieldContainer = null;
        this.$selectionListContainer = null;
        this.$list = null;
        this.suggestions = [];
        this.selectedItems = {}; // Store both value and text: { value: text }
        this.selectedOrder = []; // Maintain order of selections
        this.currentFocus = -1;
        this.isMultiple = $field.data('autocomplete-multiple') === true || $field.data('autocomplete-multiple') === 'true';
        this.dataSourceName = $field.data('autocomplete-source') || 'default';
        this.dataSource = getDataSource(this.dataSourceName);
        this.originalValue = $field.val() || '';
        this.isOpen = false;
        this.$hiddenInput = null; // Hidden input for multi-select (jQuery object)
        this.$displayField = null; // Display field for single-select (jQuery object)
        this.draggedItem = null;
        
        this.init();
    }

    AutocompleteField.prototype = {
        /**
         * ========================================
         * INITIALIZATION METHODS
         * ========================================
         */
        
        init: function() {
            if (this.$field.data('autocomplete-initialized')) {
                return;
            }

            this.$field.data('autocomplete-initialized', true);
            
            // Store instance reference for singleton document click handler
            this.$field.data('autocomplete-instance', this);
            
            // Expose only the clear method (bound to this instance) for external use
            this.$field.data('autocomplete-clear', this.clear.bind(this));
            
            this.createWrapper();
            this.parseExistingValues();
            this.bindEvents();
            
            // Initialize display for multi-select
            if (this.isMultiple) {
                this.updateSelectionList();
                this.updateHiddenInput();
                this.updateFieldDisplay();
            }
        },

        parseExistingValues: function() {
            const self = this;
            if (this.originalValue) {
                const values = this.originalValue.split(',').map(function(v) {
                    return v.trim();
                }).filter(function(v) {
                    return v.length > 0;
                });
                
                // Store with placeholder text (will be updated when suggestions load)
                values.forEach(function(value) {
                    self.selectedItems[value] = value; // Use value as text initially
                    self.selectedOrder.push(value); // Maintain order
                });
                
                // Defer initialization with timeout to ensure dialog content is fully loaded
                // This ensures the source field and other dialog elements are populated
                if (values.length > 0) {
                    setTimeout(function() {
                        self.initializeSelectedText();
                    }, INIT_DELAY);
                }
            }
        },
        
        /**
         * ========================================
         * HELPER METHODS
         * ========================================
         */
        
        /**
         * Get the field used for user interaction
         * @returns {jQuery} The interaction field (display field for single-select, original field for multi-select)
         * @private
         */
        getInteractionField: function() {
            return this.isMultiple ? this.$field : this.$displayField;
        },
        
        /**
         * Update display field for single-select with value and text
         * @param {string} value - The value to store in hidden field
         * @param {string} text - The text to display to user
         * @private
         */
        updateSingleSelectDisplay: function(value, text) {
            if (!this.isMultiple) {
                // Store value in hidden field
                this.$field.val(value);
                
                // Store text in display field
                if (this.$displayField) {
                    this.$displayField.val(text);
                }
            }
        },

        initializeSelectedText: function() {
            const self = this;
            
            // Helper to update UI after fetching text
            const updateUI = function() {
                if (self.isMultiple) {
                    self.updateSelectionList();
                } else if (Object.keys(self.selectedItems).length > 0) {
                    // For single select, update the display field with text
                    const firstValue = Object.keys(self.selectedItems)[0];
                    const firstText = self.selectedItems[firstValue];
                    self.updateSingleSelectDisplay(firstValue, firstText);
                }
            };
            
            // Check if this is category datasource and source is CATALOGS
            // For catalogs, use optimized API call with specific IDs
            if (this.dataSourceName === 'category') {
                const $sourceField = $('.cp-dialog-form-rel [name="./widgetConfig.attributes.source"]');
                const source = $sourceField.val();
                
                // Use optimized fetch for catalogs
                if (source !== 'ROLES' && source !== 'PRODUCTS' && 
                    window.ALM && window.ALM.ALMWidget && 
                    window.ALM.ALMWidget.Autocomplete && 
                    window.ALM.ALMWidget.Autocomplete.fetchCatalogsByIds) {
                    
                    // Get array of selected IDs
                    const catalogIds = Object.keys(this.selectedItems);
                    
                    if (catalogIds.length > 0) {
                        // Fetch catalogs by IDs
                        window.ALM.ALMWidget.Autocomplete.fetchCatalogsByIds(catalogIds, function(suggestions) {
                            // Update selectedItems with proper text from API
                            suggestions.forEach(function(suggestion) {
                                if (self.selectedItems.hasOwnProperty(suggestion.value)) {
                                    self.selectedItems[suggestion.value] = suggestion.text;
                                }
                            });
                            
                            updateUI();
                        });
                        return; // Exit early for catalog-specific handling
                    }
                }
            }
            
            // Default behavior: Fetch with empty query to get all items (will use cache if available for roles/products)
            this.dataSource('', function(suggestions) {
                // Update selectedItems with proper text from datasource
                suggestions.forEach(function(suggestion) {
                    if (self.selectedItems.hasOwnProperty(suggestion.value)) {
                        self.selectedItems[suggestion.value] = suggestion.text;
                    }
                });
                
                updateUI();
            });
        },
        
        /**
         * ========================================
         * UI SETUP METHODS
         * ========================================
         */

        createWrapper: function() {
            const self = this;
            
            // Create a positioning container for field + dropdown
            const $fieldContainer = $('<div class="alm-field-container"></div>');
            this.$field.wrap($fieldContainer);
            this.$fieldContainer = this.$field.parent('.alm-field-container');
            
            // Get the outer wrapper for context
            this.$wrapper = this.$fieldContainer.closest('.coral-Form-fieldwrapper');
            if (this.$wrapper.length === 0) {
                // Fallback if field is not in a fieldwrapper
                this.$wrapper = this.$fieldContainer.parent();
            }
            
            // Add class to wrapper for styling
            this.$wrapper.addClass(AUTOCOMPLETE_WRAPPER_CLASS);
            
            // Set autocomplete off
            this.$field.attr('autocomplete', 'off');
            this.$field.attr('data-force-selection', 'true');
            
            const fieldName = this.$field.attr('name');
            
            if (this.isMultiple) {
                // For multi-select, create hidden input for form submission
                this.$hiddenInput = $('<input type="hidden" />');
                this.$hiddenInput.attr('name', fieldName);
                this.$fieldContainer.after(this.$hiddenInput);
                
                // Keep name on visible field but add suffix so it doesn't submit
                // This ensures widget selection logic still works
                this.$field.attr('name', fieldName + '_display');
            } else {
                // For single-select, create display field and hide original field
                // Original field will store value (ID), display field shows text (name)
                this.$displayField = $('<input type="text" class="coral-Form-field coral-Textfield" />');
                this.$displayField.attr('name', fieldName + '_display');
                this.$displayField.attr('placeholder', this.$field.attr('placeholder') || '');
                this.$displayField.attr('autocomplete', 'off');
                
                // Hide the original field (it will store the actual value - ID)
                this.$field.hide();
                
                // Insert display field after the hidden field
                this.$field.after(this.$displayField);
            }
            
            // Create suggestion dropdown list positioned relative to field container
            this.$list = $('<div class="' + AUTOCOMPLETE_LIST_CLASS + '" role="listbox"></div>');
            this.$fieldContainer.append(this.$list);
            
            // For multi-select, create sortable selection list below field container
            if (this.isMultiple) {
                this.$selectionListContainer = $('<div class="' + AUTOCOMPLETE_SELECTION_LIST_CLASS + '"></div>');
                this.$fieldContainer.after(this.$selectionListContainer);
                
                // Bind drag events for sortable list
                this.bindDragEvents();
            }
            
            // Add styles
            if (!$('#alm-autocomplete-styles').length) {
                this.addStyles();
            }
        },

        addStyles: function() {
            const styles = `
                <style id="alm-autocomplete-styles">
                    .${AUTOCOMPLETE_WRAPPER_CLASS} {
                        position: relative;
                    }
                    
                    .alm-field-container {
                        position: relative;
                        display: block;
                    }
                    
                    .${AUTOCOMPLETE_WRAPPER_CLASS}.${AUTOCOMPLETE_OPEN_CLASS} .${AUTOCOMPLETE_FIELD_CLASS} {
                        border-bottom-left-radius: 0;
                        border-bottom-right-radius: 0;
                    }
                    
                    .${AUTOCOMPLETE_SELECTION_LIST_CLASS} {
                        margin-top: 8px;
                        border: 1px solid #ccc;
                        border-radius: 4px;
                        max-height: 250px;
                        overflow-y: auto;
                        background: #fff;
                        clear: both;
                        transition: margin-top 0.2s ease;
                    }
                    
                    .${AUTOCOMPLETE_SELECTION_ITEM_CLASS} {
                        display: flex;
                        align-items: center;
                        padding: 10px;
                        border-bottom: 1px solid #eee;
                        cursor: move;
                        background: #fff;
                        transition: background-color 0.2s;
                    }
                    
                    .${AUTOCOMPLETE_SELECTION_ITEM_CLASS}:last-child {
                        border-bottom: none;
                    }
                    
                    .${AUTOCOMPLETE_SELECTION_ITEM_CLASS}:hover {
                        background-color: #f5f5f5;
                    }
                    
                    .${AUTOCOMPLETE_SELECTION_ITEM_CLASS}.dragging {
                        opacity: 0.5;
                        background-color: #e0e0e0;
                    }
                    
                    .${AUTOCOMPLETE_SELECTION_ITEM_CLASS}.drag-over {
                        border-top: 2px solid #0070d2;
                    }
                    
                    .alm-drag-handle {
                        margin-right: 10px;
                        cursor: grab;
                        color: #999;
                        font-size: 16px;
                        user-select: none;
                    }
                    
                    .alm-drag-handle:active {
                        cursor: grabbing;
                    }
                    
                    .alm-selection-text {
                        flex: 1;
                        font-size: 14px;
                        color: #333;
                    }
                    
                    .alm-remove-btn {
                        cursor: pointer;
                        padding: 2px 8px;
                        background: none;
                        border: none;
                        font-size: 20px;
                        color: #666;
                        line-height: 1;
                    }
                    
                    .alm-remove-btn:hover {
                        color: #d00;
                    }
                    
                    .${AUTOCOMPLETE_LIST_CLASS} {
                        position: absolute;
                        top: 100%;
                        left: 0;
                        right: 0;
                        max-height: 300px;
                        overflow-y: auto;
                        background: #fff;
                        border: 1px solid #ccc;
                        border-top: none;
                        border-radius: 0 0 4px 4px;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                        z-index: 10000;
                        display: none;
                        margin-top: -1px;
                    }
                    
                    .${AUTOCOMPLETE_LIST_CLASS}.${AUTOCOMPLETE_VISIBLE_CLASS} {
                        display: block;
                    }
                    
                    .${AUTOCOMPLETE_ITEM_CLASS} {
                        padding: 8px 12px;
                        cursor: pointer;
                        border-bottom: 1px solid #f0f0f0;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    }
                    
                    .${AUTOCOMPLETE_ITEM_CLASS}:last-child {
                        border-bottom: none;
                    }
                    
                    .${AUTOCOMPLETE_ITEM_CLASS}:hover,
                    .${AUTOCOMPLETE_ITEM_CLASS}.${AUTOCOMPLETE_ACTIVE_CLASS} {
                        background-color: #e0e0e0;
                    }
                    
                    .${AUTOCOMPLETE_ITEM_CLASS}.selected {
                        background-color: #f5f5f5;
                    }
                    
                    .${AUTOCOMPLETE_ITEM_CLASS}-checkbox {
                        width: 16px;
                        height: 16px;
                        margin: 0;
                        cursor: pointer;
                        flex-shrink: 0;
                    }
                    
                    .${AUTOCOMPLETE_ITEM_CLASS}-text {
                        flex: 1;
                    }
                    
                    /* Empty state */
                    .${AUTOCOMPLETE_ITEM_CLASS}.no-results {
                        color: #999;
                        cursor: default;
                        font-style: italic;
                    }
                    
                    .${AUTOCOMPLETE_ITEM_CLASS}.no-results:hover {
                        background-color: transparent;
                    }
                </style>
            `;
            $('head').append(styles);
        },

        /**
         * ========================================
         * EVENT HANDLING METHODS
         * ========================================
         */
        
        bindEvents: function() {
            const self = this;
            
            // For single-select, bind events to display field instead of hidden field
            const $interactionField = this.getInteractionField();

            // Input event
            $interactionField.on('input', debounce(function(e) {
                self.handleInput(e);
            }, DEBOUNCE_DELAY));

            // Focus event
            $interactionField.on('focus', function(e) {
                self.handleFocus(e);
            });

            // Blur event
            $interactionField.on('blur', function(e) {
                setTimeout(function() {
                    self.handleBlur(e);
                }, BLUR_DELAY);
            });

            // Keydown event
            $interactionField.on('keydown', function(e) {
                self.handleKeydown(e);
            });

            // Prevent form submission on Enter
            $interactionField.on('keypress', function(e) {
                if (e.which === 13) {
                    e.preventDefault();
                    if (self.currentFocus > -1 && self.suggestions.length > 0) {
                        self.toggleSelection(self.suggestions[self.currentFocus]);
                    }
                    return false;
                }
            });
            
            // Bind document click handler only once (singleton pattern)
            this.bindDocumentClickHandler();
        },
        
        /**
         * Bind document-level click handler (singleton)
         * @private
         */
        bindDocumentClickHandler: function() {
            if (documentClickHandlerBound) {
                return;
            }
            
            documentClickHandlerBound = true;
            
            // Click outside to close
            $(document).on('click.alm-autocomplete', function(e) {
                if (!$(e.target).closest('.' + AUTOCOMPLETE_WRAPPER_CLASS).length) {
                    // Close all open autocompletes
                    $('.' + AUTOCOMPLETE_FIELD_CLASS).each(function() {
                        const autocomplete = $(this).data('autocomplete-instance');
                        if (autocomplete && autocomplete.closeSuggestions) {
                            autocomplete.closeSuggestions();
                        }
                    });
                }
            });
        },

        bindDragEvents: function() {
            const self = this;
            
            // Use event delegation since list items are dynamically created
            this.$selectionListContainer.on('dragstart', '.' + AUTOCOMPLETE_SELECTION_ITEM_CLASS, function(e) {
                self.draggedItem = this;
                $(this).addClass('dragging');
                e.originalEvent.dataTransfer.effectAllowed = 'move';
                e.originalEvent.dataTransfer.setData('text/html', this.innerHTML);
            });
            
            this.$selectionListContainer.on('dragend', '.' + AUTOCOMPLETE_SELECTION_ITEM_CLASS, function(e) {
                $(this).removeClass('dragging');
                self.$selectionListContainer.find('.' + AUTOCOMPLETE_SELECTION_ITEM_CLASS).removeClass('drag-over');
                self.draggedItem = null;
            });
            
            this.$selectionListContainer.on('dragover', '.' + AUTOCOMPLETE_SELECTION_ITEM_CLASS, function(e) {
                e.preventDefault();
                e.originalEvent.dataTransfer.dropEffect = 'move';
                
                if (self.draggedItem && this !== self.draggedItem) {
                    // Remove drag-over from all items
                    self.$selectionListContainer.find('.' + AUTOCOMPLETE_SELECTION_ITEM_CLASS).removeClass('drag-over');
                    $(this).addClass('drag-over');
                }
                return false;
            });
            
            this.$selectionListContainer.on('dragleave', '.' + AUTOCOMPLETE_SELECTION_ITEM_CLASS, function(e) {
                $(this).removeClass('drag-over');
            });
            
            this.$selectionListContainer.on('drop', '.' + AUTOCOMPLETE_SELECTION_ITEM_CLASS, function(e) {
                e.stopPropagation();
                e.preventDefault();
                
                if (self.draggedItem && this !== self.draggedItem) {
                    // Get the values
                    const draggedValue = $(self.draggedItem).attr('data-value');
                    const targetValue = $(this).attr('data-value');
                    
                    // Reorder in selectedOrder array
                    const draggedIndex = self.selectedOrder.indexOf(draggedValue);
                    const targetIndex = self.selectedOrder.indexOf(targetValue);
                    
                    if (draggedIndex > -1 && targetIndex > -1) {
                        // Remove from old position
                        self.selectedOrder.splice(draggedIndex, 1);
                        
                        // Insert at new position
                        const newTargetIndex = self.selectedOrder.indexOf(targetValue);
                        self.selectedOrder.splice(newTargetIndex, 0, draggedValue);
                        
                        // Re-render the list
                        self.updateSelectionList();
                        self.updateHiddenInput();
                        self.$field.trigger('change');
                    }
                }
                
                $(this).removeClass('drag-over');
                return false;
            });
        },

        handleInput: function(e) {
            const $interactionField = this.getInteractionField();
            const query = $interactionField.val().trim();
            
            if (query.length >= MIN_SEARCH_LENGTH || query.length === 0) {
                this.fetchSuggestions(query);
            } else {
                this.closeSuggestions();
            }
        },

        handleFocus: function(e) {
            const $interactionField = this.getInteractionField();
            
            if (this.isMultiple) {
                // Clear field and make it editable for searching
                this.$field.val('');
                this.$field.removeAttr('readonly');
                this.$field.css('background-color', '');
            }
            
            // Fetch all suggestions on focus
            this.fetchSuggestions($interactionField.val().trim());
        },

        handleBlur: function(e) {
            const self = this;
            // Check if the blur is caused by clicking inside the dropdown or selection list
            setTimeout(function() {
                const activeElement = document.activeElement;
                const $activeElement = $(activeElement);
                
                // Don't close if focus moved to dropdown or selection list
                if ($activeElement.closest('.' + AUTOCOMPLETE_LIST_CLASS).length > 0 ||
                    $activeElement.closest('.' + AUTOCOMPLETE_SELECTION_LIST_CLASS).length > 0) {
                    return;
                }
                
                // Don't close if clicked inside wrapper
                if ($(e.relatedTarget).closest('.' + AUTOCOMPLETE_WRAPPER_CLASS).length > 0) {
                    return;
                }
                
                self.closeSuggestions();
                self.updateFieldDisplay();
            }, BLUR_DELAY);
        },

        handleKeydown: function(e) {
            const $items = this.$list.find('.' + AUTOCOMPLETE_ITEM_CLASS + ':not(.no-results)');
            
            if ($items.length === 0) {
                return;
            }

            switch(e.which) {
                case 40: // Down
                    e.preventDefault();
                    this.currentFocus++;
                    if (this.currentFocus >= $items.length) {
                        this.currentFocus = 0;
                    }
                    this.setActiveItem($items);
                    break;
                    
                case 38: // Up
                    e.preventDefault();
                    this.currentFocus--;
                    if (this.currentFocus < 0) {
                        this.currentFocus = $items.length - 1;
                    }
                    this.setActiveItem($items);
                    break;
                    
                case 13: // Enter
                    e.preventDefault();
                    if (this.currentFocus > -1) {
                        $items.eq(this.currentFocus).click();
                    }
                    break;
                    
                case 27: // Escape
                    e.preventDefault();
                    this.closeSuggestions();
                    break;
            }
        },

        setActiveItem: function($items) {
            $items.removeClass(AUTOCOMPLETE_ACTIVE_CLASS);
            if (this.currentFocus >= 0 && this.currentFocus < $items.length) {
                $items.eq(this.currentFocus).addClass(AUTOCOMPLETE_ACTIVE_CLASS);
                $items.eq(this.currentFocus)[0].scrollIntoView({ block: 'nearest' });
            }
        },

        /**
         * ========================================
         * SUGGESTION RENDERING METHODS
         * ========================================
         */
        
        fetchSuggestions: function(query) {
            const self = this;
            
            this.dataSource(query, function(suggestions) {
                self.suggestions = suggestions;
                self.renderSuggestions(suggestions);
            });
        },

        renderSuggestions: function(suggestions) {
            const self = this;
            
            this.$list.empty();
            this.currentFocus = -1;

            if (!suggestions || suggestions.length === 0) {
                this.$list.append(
                    '<div class="' + AUTOCOMPLETE_ITEM_CLASS + ' no-results">No suggestions found</div>'
                );
                this.openSuggestions();
                return;
            }

            suggestions.forEach(function(suggestion, index) {
                const isSelected = self.selectedItems.hasOwnProperty(suggestion.value);
                const $item = $('<div class="' + AUTOCOMPLETE_ITEM_CLASS + '" role="option">')
                    .attr('data-value', suggestion.value)
                    .attr('data-text', suggestion.text)
                    .attr('data-index', index);
                
                if (isSelected) {
                    $item.addClass('selected');
                }

                // Add checkbox for multi-select
                if (self.isMultiple) {
                    const $checkbox = $('<input type="checkbox" class="' + AUTOCOMPLETE_ITEM_CLASS + '-checkbox" />');
                    $checkbox.prop('checked', isSelected);
                    $item.append($checkbox);
                }
                
                const $text = $('<span class="' + AUTOCOMPLETE_ITEM_CLASS + '-text"></span>')
                    .text(suggestion.text);
                $item.append($text);

                $item.on('mousedown', function(e) {
                    // Prevent blur from firing when clicking dropdown items
                    e.preventDefault();
                });
                
                $item.on('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    self.toggleSelection(suggestion);
                });

                self.$list.append($item);
            });

            this.openSuggestions();
        },
        
        /**
         * ========================================
         * SELECTION MANAGEMENT METHODS
         * ========================================
         */

        toggleSelection: function(suggestion) {
            if (this.isMultiple) {
                // Toggle selection
                if (this.selectedItems.hasOwnProperty(suggestion.value)) {
                    delete this.selectedItems[suggestion.value];
                    // Remove from order array
                    const index = this.selectedOrder.indexOf(suggestion.value);
                    if (index > -1) {
                        this.selectedOrder.splice(index, 1);
                    }
                } else {
                    this.selectedItems[suggestion.value] = suggestion.text;
                    // Add to order array
                    this.selectedOrder.push(suggestion.value);
                }
                
                this.updateSelectionList();
                this.updateHiddenInput();
                // DON'T clear the field - keep typed text for continued searching
                this.fetchSuggestions(this.$field.val().trim()); // Refresh to show updated checkboxes
                // DON'T close dropdown for multi-select - keep it open for more selections
            } else {
                // Single selection - use helper method
                this.selectedItems = {};
                this.selectedItems[suggestion.value] = suggestion.text;
                
                // Update display using helper
                this.updateSingleSelectDisplay(suggestion.value, suggestion.text);
                
                this.closeSuggestions();
            }
            
            this.$field.trigger('change');
        },

        removeSelection: function(value) {
            delete this.selectedItems[value];
            // Remove from order array
            const index = this.selectedOrder.indexOf(value);
            if (index > -1) {
                this.selectedOrder.splice(index, 1);
            }
            this.updateSelectionList();
            this.updateHiddenInput();
            this.$field.trigger('change');
            
            // Refresh suggestions if dropdown is open
            if (this.isOpen) {
                this.fetchSuggestions(this.$field.val().trim());
            }
        },

        updateSelectionList: function() {
            const self = this;
            
            if (!this.isMultiple) {
                return;
            }
            
            this.$selectionListContainer.empty();
            
            // Use selectedOrder array to maintain order
            this.selectedOrder.forEach(function(value) {
                if (!self.selectedItems.hasOwnProperty(value)) {
                    return; // Skip if no longer selected
                }
                
                const text = self.selectedItems[value];
                const $item = $('<div class="' + AUTOCOMPLETE_SELECTION_ITEM_CLASS + '" draggable="true"></div>');
                $item.attr('data-value', value);
                
                // Drag handle
                const $handle = $('<span class="alm-drag-handle" title="Drag to reorder">⋮⋮</span>');
                
                // Text
                const $text = $('<span class="alm-selection-text">' + text + '</span>');
                
                // Remove button
                const $remove = $('<button class="alm-remove-btn" title="Remove" type="button">×</button>');
                $remove.on('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    self.removeSelection(value);
                });
                
                $item.append($handle, $text, $remove);
                self.$selectionListContainer.append($item);
            });
        },

        updateHiddenInput: function() {
            if (!this.isMultiple || !this.$hiddenInput) {
                return;
            }
            
            // Use selectedOrder to maintain order in hidden input
            const values = this.selectedOrder.filter(function(value) {
                return this.selectedItems.hasOwnProperty(value);
            }, this);
            this.$hiddenInput.val(values.join(', '));
        },

        updateFieldDisplay: function() {
            if (!this.isMultiple) {
                return;
            }
            
            const count = Object.keys(this.selectedItems).length;
            
            // Only show count and make readonly when dropdown is closed AND there are selections
            if (count > 0 && !this.isOpen) {
                this.$field.val(count + ' item' + (count !== 1 ? 's' : '') + ' selected');
                this.$field.attr('readonly', true);
                this.$field.css('background-color', '#fafafa');
            } else {
                // When open or no selections, field should be editable
                if (!this.isOpen && count === 0) {
                    this.$field.val(''); // Clear if no selections
                }
                this.$field.removeAttr('readonly');
                this.$field.css('background-color', '');
            }
        },

        openSuggestions: function() {
            this.$list.addClass(AUTOCOMPLETE_VISIBLE_CLASS);
            this.$wrapper.addClass(AUTOCOMPLETE_OPEN_CLASS);
            this.isOpen = true;
        },

        closeSuggestions: function() {
            this.$list.removeClass(AUTOCOMPLETE_VISIBLE_CLASS);
            this.$wrapper.removeClass(AUTOCOMPLETE_OPEN_CLASS);
            this.currentFocus = -1;
            this.isOpen = false;
            
            if (this.isMultiple) {
                // Clear the typed text when dropdown closes
                this.$field.val('');
                this.updateFieldDisplay();
            }
        },


        /**
         * ========================================
         * PUBLIC API METHODS
         * ========================================
         */
        
        /**
         * Clear all selections and reset the autocomplete field
         * Public method that can be called externally
         * @public
         */
        clear: function() {
            // Clear internal state
            this.selectedItems = {};
            this.selectedOrder = [];
            
            // Clear visible field
            this.$field.val('');
            
            // Clear display field for single-select
            if (!this.isMultiple && this.$displayField) {
                this.$displayField.val('');
            }
            
            // Clear multi-select specific elements
            if (this.isMultiple) {
                this.updateSelectionList();
                this.updateHiddenInput();
                this.updateFieldDisplay();
            }
            
            // Trigger change event
            this.$field.trigger('change');
        },

        /**
         * Destroy the autocomplete instance and clean up
         * @public
         */
        destroy: function() {
            // Remove DOM elements
            if (this.$list) {
                this.$list.remove();
            }
            if (this.$selectionListContainer) {
                this.$selectionListContainer.remove();
            }
            if (this.$hiddenInput) {
                this.$hiddenInput.remove();
            }
            
            // Remove display field for single-select
            if (this.$displayField) {
                this.$displayField.remove();
                // Show the original field again
                this.$field.show();
            }
            
            // Unwrap field from field container
            if (this.$fieldContainer && this.$fieldContainer.length > 0) {
                this.$field.unwrap('.alm-field-container');
            }
            
            // Remove class from wrapper
            if (this.$wrapper) {
                this.$wrapper.removeClass(AUTOCOMPLETE_WRAPPER_CLASS);
                this.$wrapper.removeClass(AUTOCOMPLETE_OPEN_CLASS);
            }
            
            // Unbind events from both field and display field
            this.$field.off('input focus blur keydown keypress');
            if (this.$displayField) {
                this.$displayField.off('input focus blur keydown keypress');
            }
            
            // Clear data
            this.$field.removeData('autocomplete-initialized');
            this.$field.removeData('autocomplete-instance');
            this.$field.removeData('autocomplete-clear');
        }
    };

    function initializeAutocompleteFields($context) {
        $context = $context || $(document);
        
        $context.find('.' + AUTOCOMPLETE_FIELD_CLASS).each(function() {
            const $field = $(this);
            
            if ($field.data('autocomplete-initialized')) {
                return;
            }
            new AutocompleteField($field);
        });
    }

    function observeDynamicFields() {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.addedNodes && mutation.addedNodes.length > 0) {
                    mutation.addedNodes.forEach(function(node) {
                        if (node.nodeType === 1) {
                            const $node = $(node);
                            
                            if ($node.hasClass(AUTOCOMPLETE_FIELD_CLASS)) {
                                initializeAutocompleteFields($node.parent());
                            }
                            
                            if ($node.find('.' + AUTOCOMPLETE_FIELD_CLASS).length > 0) {
                                initializeAutocompleteFields($node);
                            }
                        }
                    });
                }
            });
        });

        const dialogContent = document.querySelector('.cq-dialog');
        if (dialogContent) {
            observer.observe(dialogContent, {
                childList: true,
                subtree: true
            });
        }
    }

    $(document).on('foundation-contentloaded', function(e) {
        initializeAutocompleteFields($(e.target));
        observeDynamicFields();
    });

    $(document).on('change', '.selector-widget', function() {
        setTimeout(function() {
            initializeAutocompleteFields();
        }, WIDGET_CHANGE_DELAY);
    });

    // Expose API
    window.ALM = window.ALM || {};
    window.ALM.ALMWidget = window.ALM.ALMWidget || {};
    window.ALM.ALMWidget.Autocomplete = {
        registerDataSource: registerDataSource,
        getDataSource: getDataSource,
        initialize: initializeAutocompleteFields
    };

})(document, window, jQuery);
