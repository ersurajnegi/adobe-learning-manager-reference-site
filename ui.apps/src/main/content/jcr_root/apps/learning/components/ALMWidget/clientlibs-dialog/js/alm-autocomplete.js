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
    const AUTOCOMPLETE_TAGS_CLASS = 'alm-autocomplete-tags';
    const AUTOCOMPLETE_TAG_CLASS = 'alm-autocomplete-tag';
    const AUTOCOMPLETE_LIST_CLASS = 'alm-autocomplete-list';
    const AUTOCOMPLETE_ITEM_CLASS = 'alm-autocomplete-item';
    const AUTOCOMPLETE_ACTIVE_CLASS = 'is-active';
    const AUTOCOMPLETE_VISIBLE_CLASS = 'is-visible';
    const AUTOCOMPLETE_OPEN_CLASS = 'is-open';
    const MIN_SEARCH_LENGTH = 0; // Changed to 0 to show all on focus
    const DEBOUNCE_DELAY = 300;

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
        this.$tagsContainer = null;
        this.$list = null;
        this.suggestions = [];
        this.selectedItems = {}; // Store both value and text: { value: text }
        this.currentFocus = -1;
        this.isMultiple = $field.data('autocomplete-multiple') === true || $field.data('autocomplete-multiple') === 'true';
        this.dataSourceName = $field.data('autocomplete-source') || 'default';
        this.dataSource = getDataSource(this.dataSourceName);
        this.originalValue = $field.val() || '';
        this.isOpen = false;
        this.hiddenInput = null;
        
        this.init();
    }

    AutocompleteField.prototype = {
        init: function() {
            if (this.$field.data('autocomplete-initialized')) {
                return;
            }

            this.$field.data('autocomplete-initialized', true);
            this.createWrapper();
            this.parseExistingValues();
            this.bindEvents();
            
            // Initialize display for multi-select
            if (this.isMultiple) {
                this.updateTags();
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
                });
            }
        },

        createWrapper: function() {
            const self = this;
            
            // DON'T wrap the field - this preserves Coral UI structure
            // Use the existing coral-Form-fieldwrapper as container
            this.$wrapper = this.$field.closest('.coral-Form-fieldwrapper');
            if (this.$wrapper.length === 0) {
                // Fallback if field is not in a fieldwrapper
                this.$wrapper = this.$field.parent();
            }
            
            // Add class to wrapper for styling
            this.$wrapper.addClass(AUTOCOMPLETE_WRAPPER_CLASS);
            
            // Set autocomplete off
            this.$field.attr('autocomplete', 'off');
            this.$field.attr('data-force-selection', 'true');
            
            // For multi-select, create tags container after the field
            if (this.isMultiple) {
                this.$tagsContainer = $('<div class="' + AUTOCOMPLETE_TAGS_CLASS + '"></div>');
                this.$field.after(this.$tagsContainer);
                
                // Create hidden input for form submission
                // Use a different name to avoid conflicts
                const fieldName = this.$field.attr('name');
                this.hiddenInput = $('<input type="hidden" />');
                this.hiddenInput.attr('name', fieldName);
                this.$tagsContainer.after(this.hiddenInput);
                
                // Keep name on visible field but add suffix so it doesn't submit
                // This ensures widget selection logic still works
                this.$field.attr('name', fieldName + '_display');
            }
            
            // Create suggestion list positioned relative to field
            this.$list = $('<div class="' + AUTOCOMPLETE_LIST_CLASS + '" role="listbox"></div>');
            
            // Insert list after tags (if multi-select) or after field
            if (this.isMultiple && this.$tagsContainer) {
                this.$tagsContainer.after(this.$list);
            } else {
                this.$field.after(this.$list);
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
                    
                    .${AUTOCOMPLETE_WRAPPER_CLASS}.${AUTOCOMPLETE_OPEN_CLASS} .${AUTOCOMPLETE_FIELD_CLASS} {
                        border-bottom-left-radius: 0;
                        border-bottom-right-radius: 0;
                    }
                    
                    .${AUTOCOMPLETE_TAGS_CLASS} {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 6px;
                        margin-top: 8px;
                        margin-bottom: 4px;
                        min-height: 0;
                    }
                    
                    .${AUTOCOMPLETE_TAG_CLASS} {
                        display: inline-flex;
                        align-items: center;
                        gap: 6px;
                        padding: 4px 8px;
                        background-color: #e0e0e0;
                        border-radius: 3px;
                        font-size: 13px;
                        line-height: 1.4;
                    }
                    
                    .${AUTOCOMPLETE_TAG_CLASS}:hover {
                        background-color: #d0d0d0;
                    }
                    
                    .${AUTOCOMPLETE_TAG_CLASS}-remove {
                        cursor: pointer;
                        font-weight: bold;
                        color: #666;
                        margin-left: 4px;
                        font-size: 16px;
                        line-height: 1;
                    }
                    
                    .${AUTOCOMPLETE_TAG_CLASS}-remove:hover {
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

        bindEvents: function() {
            const self = this;

            // Input event
            this.$field.on('input', debounce(function(e) {
                self.handleInput(e);
            }, DEBOUNCE_DELAY));

            // Focus event
            this.$field.on('focus', function(e) {
                self.handleFocus(e);
            });

            // Blur event
            this.$field.on('blur', function(e) {
                setTimeout(function() {
                    self.handleBlur(e);
                }, 200);
            });

            // Keydown event
            this.$field.on('keydown', function(e) {
                self.handleKeydown(e);
            });

            // Click outside to close
            $(document).on('click', function(e) {
                if (!$(e.target).closest('.' + AUTOCOMPLETE_WRAPPER_CLASS).length) {
                    self.closeSuggestions();
                }
            });

            // Prevent form submission on Enter
            this.$field.on('keypress', function(e) {
                if (e.which === 13) {
                    e.preventDefault();
                    if (self.currentFocus > -1 && self.suggestions.length > 0) {
                        self.toggleSelection(self.suggestions[self.currentFocus]);
                    }
                    return false;
                }
            });
        },

        handleInput: function(e) {
            const query = this.$field.val().trim();
            
            if (query.length >= MIN_SEARCH_LENGTH || query.length === 0) {
                this.fetchSuggestions(query);
            } else {
                this.closeSuggestions();
            }
        },

        handleFocus: function(e) {
            if (this.isMultiple) {
                // Clear field and make it editable for searching
                this.$field.val('');
                this.$field.removeAttr('readonly');
                this.$field.css('background-color', '');
            }
            
            // Fetch all suggestions on focus
            this.fetchSuggestions(this.$field.val().trim());
        },

        handleBlur: function(e) {
            this.closeSuggestions();
            this.updateFieldDisplay();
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

                $item.on('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    self.toggleSelection(suggestion);
                });

                self.$list.append($item);
            });

            this.openSuggestions();
        },

        toggleSelection: function(suggestion) {
            if (this.isMultiple) {
                // Toggle selection
                if (this.selectedItems.hasOwnProperty(suggestion.value)) {
                    delete this.selectedItems[suggestion.value];
                } else {
                    this.selectedItems[suggestion.value] = suggestion.text;
                }
                
                this.updateTags();
                this.updateHiddenInput();
                this.$field.val(''); // Clear for next search
                this.fetchSuggestions(''); // Refresh to show updated checkboxes
            } else {
                // Single selection
                this.selectedItems = {};
                this.selectedItems[suggestion.value] = suggestion.text;
                this.$field.val(suggestion.value);
                this.closeSuggestions();
            }
            
            this.$field.trigger('change');
        },

        removeSelection: function(value) {
            delete this.selectedItems[value];
            this.updateTags();
            this.updateHiddenInput();
            this.$field.trigger('change');
            
            // Refresh suggestions if dropdown is open
            if (this.isOpen) {
                this.fetchSuggestions(this.$field.val().trim());
            }
        },

        updateTags: function() {
            const self = this;
            
            if (!this.isMultiple) {
                return;
            }
            
            this.$tagsContainer.empty();
            
            Object.keys(this.selectedItems).forEach(function(value) {
                const text = self.selectedItems[value];
                const $tag = $('<span class="' + AUTOCOMPLETE_TAG_CLASS + '"></span>');
                $tag.append('<span class="' + AUTOCOMPLETE_TAG_CLASS + '-text">' + text + '</span>');
                
                const $remove = $('<span class="' + AUTOCOMPLETE_TAG_CLASS + '-remove" title="Remove">×</span>');
                $remove.on('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    self.removeSelection(value);
                });
                
                $tag.append($remove);
                self.$tagsContainer.append($tag);
            });
        },

        updateHiddenInput: function() {
            if (!this.isMultiple || !this.hiddenInput) {
                return;
            }
            
            const values = Object.keys(this.selectedItems);
            this.hiddenInput.val(values.join(', '));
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
                this.updateFieldDisplay();
            }
        },

        destroy: function() {
            if (this.$list) {
                this.$list.remove();
            }
            if (this.$tagsContainer) {
                this.$tagsContainer.remove();
            }
            if (this.hiddenInput) {
                this.hiddenInput.remove();
            }
            // Remove class from wrapper
            if (this.$wrapper) {
                this.$wrapper.removeClass(AUTOCOMPLETE_WRAPPER_CLASS);
                this.$wrapper.removeClass(AUTOCOMPLETE_OPEN_CLASS);
            }
            this.$field.off('input focus blur keydown keypress');
            this.$field.removeData('autocomplete-initialized');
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
        }, 100);
    });

    // Expose API
    window.ALM = window.ALM || {};
    window.ALM.Autocomplete = {
        registerDataSource: registerDataSource,
        initialize: initializeAutocompleteFields
    };

})(document, window, jQuery);
