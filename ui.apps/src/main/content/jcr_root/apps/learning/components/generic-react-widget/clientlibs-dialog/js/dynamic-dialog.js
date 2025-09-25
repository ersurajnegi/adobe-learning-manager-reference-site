(function(document, $, Granite) {
    "use strict";

    // Wait for the dialog to be ready
    $(document).on("dialog-ready", function(e) {
        var dialog = e.target;
        var $dialog = $(dialog);
        
        // Only process our React Widget dialog
        if (!$dialog.find('[data-dialog-id="react-widget-dialog"]').length) {
            return;
        }

        var widgetTypeSelect = $dialog.find('select[name="./widgetType"]');
        var propertiesContainer = $dialog.find('#dynamic-properties-container');
        
        if (widgetTypeSelect.length && propertiesContainer.length) {
            // Load initial configuration
            loadWidgetConfiguration(widgetTypeSelect.val());
            
            // Listen for widget type changes
            widgetTypeSelect.on('change', function() {
                var selectedType = $(this).val();
                loadWidgetConfiguration(selectedType);
            });
        }
    });

    function loadWidgetConfiguration(widgetType) {
        if (!widgetType) {
            return;
        }

        // Show loading state
        var propertiesContainer = $('[data-dialog-id="react-widget-dialog"] #dynamic-properties-container');
        propertiesContainer.html('<div class="coral-Wait coral-Wait--large"><div class="coral-Wait-content">Loading properties...</div></div>');

        // Fetch widget configuration from the servlet
        $.ajax({
            url: './config.json?widgetType=' + widgetType,
            method: 'GET',
            dataType: 'json',
            success: function(config) {
                renderDynamicProperties(config);
            },
            error: function(xhr, status, error) {
                console.error('Failed to load widget configuration:', error);
                propertiesContainer.html('<div class="coral-Form-fieldwrapper"><div class="coral-Form-field">Error loading properties for widget type: ' + widgetType + '</div></div>');
            }
        });
    }

    function renderDynamicProperties(config) {
        var propertiesContainer = $('[data-dialog-id="react-widget-dialog"] #dynamic-properties-container');
        var html = '';

        if (config && config.properties) {
            config.properties.forEach(function(property) {
                html += createPropertyField(property);
            });
        }

        propertiesContainer.html(html);
    }

    function createPropertyField(property) {
        var fieldName = './' + property.name;
        var fieldId = 'field-' + property.name;
        var fieldType = property.type || 'STRING';
        var defaultValue = property.defaultValue || '';
        var description = property.description || '';
        var isRequired = property.mandatory || false;
        var isHidden = property.hidden || false;

        if (isHidden) {
            return '';
        }

        var html = '<div class="coral-Form-fieldwrapper">';
        
        // Field label
        html += '<label class="coral-Form-fieldlabel" for="' + fieldId + '">' + property.name;
        if (isRequired) {
            html += ' <span class="coral-Form-fieldlabel-required">*</span>';
        }
        html += '</label>';

        // Field description
        if (description) {
            html += '<div class="coral-Form-fielddescription">' + description + '</div>';
        }

        // Field input based on type
        html += '<div class="coral-Form-field">';
        
        switch (fieldType.toUpperCase()) {
            case 'BOOLEAN':
                html += '<label class="coral-Checkbox">';
                html += '<input type="checkbox" name="' + fieldName + '" id="' + fieldId + '" value="true" class="coral-Checkbox-input">';
                html += '<span class="coral-Checkbox-box"></span>';
                html += '<span class="coral-Checkbox-label">Enable ' + property.name + '</span>';
                html += '</label>';
                break;
                
            case 'NUMBER':
                html += '<input type="number" name="' + fieldName + '" id="' + fieldId + '" value="' + defaultValue + '" class="coral-Form-field coral-Textfield coral-Textfield--numeric">';
                break;
                
            case 'STRING':
            default:
                if (property.name.toLowerCase().includes('description') || property.name.toLowerCase().includes('text')) {
                    html += '<textarea name="' + fieldName + '" id="' + fieldId + '" class="coral-Form-field coral-Textfield" rows="3">' + defaultValue + '</textarea>';
                } else {
                    html += '<input type="text" name="' + fieldName + '" id="' + fieldId + '" value="' + defaultValue + '" class="coral-Form-field coral-Textfield">';
                }
                break;
        }
        
        html += '</div>'; // End coral-Form-field
        html += '</div>'; // End coral-Form-fieldwrapper

        return html;
    }

})(document, jQuery, Granite);
