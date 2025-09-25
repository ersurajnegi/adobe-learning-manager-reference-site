# Generic React Widget Integration System

This document describes the new generic React widget integration system that allows React components to be dynamically configured and rendered in AEM, similar to the embeddable widget system.

## Overview

The React Widget System provides a configuration-driven approach to integrating React components with AEM, allowing content authors to configure widgets through AEM dialogs without requiring technical knowledge of the underlying React components.

## Architecture

### Backend Components (Java)

#### 1. ReactWidgetConfig & ReactWidgetOptions
- **Location**: `core/src/main/java/com/adobe/learning/core/entity/`
- **Purpose**: Entity classes that define widget configuration structure
- **Features**: Support for various field types (string, boolean, color, enum)

#### 2. ReactWidgetModel
- **Location**: `core/src/main/java/com/adobe/learning/core/models/ReactWidgetModel.java`
- **Purpose**: Sling Model that processes widget configuration and generates data for frontend
- **Features**: 
  - Parses widget configuration from JSON
  - Generates widget props and configuration
  - Handles default values and validation

#### 3. Data Source Servlets
- **ReactWidgetDatasource**: Generates dynamic form fields based on widget configuration
- **ReactWidgetListDS**: Provides available widgets for dropdown selection
- **Location**: `core/src/main/java/com/adobe/learning/core/servlets/`

#### 4. Configuration JSON
- **Location**: `core/src/main/resources/conf/react-widgets.json`
- **Purpose**: Defines available React widgets and their configuration options
- **Features**: Supports complex configuration with nested properties and validation rules

### Frontend Components (React/TypeScript)

#### 1. Widget Registry
- **Location**: `ui.frontend/src/almLib/utils/widgetRegistry.ts`
- **Purpose**: Central registry that maps widget types to React components
- **Features**: 
  - Type-safe widget component mapping
  - Dynamic widget loading
  - Registration/unregistration of widgets

#### 2. Generic Widget Renderer
- **Location**: `ui.frontend/src/almLib/components/ALMGenericWidget/`
- **Purpose**: Dynamically renders React widgets based on configuration
- **Features**:
  - Error handling for missing widgets
  - Configuration parsing and validation
  - Props mapping and transformation

#### 3. AEM Integration Component
- **Location**: `ui.frontend/src/almLib/components/ALMReactWidgetIntegration/`
- **Purpose**: Handles integration between AEM and React widgets
- **Features**:
  - Listens for AEM widget data
  - Manages React root creation and cleanup
  - Handles widget refresh events

### AEM Components

#### 1. React Widget Component
- **Location**: `ui.apps/src/main/content/jcr_root/apps/learning/components/reactwidget/`
- **Purpose**: AEM component that renders React widgets
- **Features**:
  - HTL template with data attributes
  - Client library integration
  - Authoring dialog with dynamic form generation

## Usage

### 1. Adding a New React Widget

#### Step 1: Create Widget Configuration
Add your widget to `core/src/main/resources/conf/react-widgets.json`:

```json
{
  "name": "My Custom Widget",
  "ref": "myCustomWidget",
  "widgetType": "react",
  "description": "Description of my custom widget",
  "componentPath": "almLib/components/Widgets/MyCustomWidget",
  "options": [
    {
      "name": "Show Title",
      "ref": "showTitle",
      "description": "Display widget title",
      "type": "boolean",
      "default": "true",
      "mandatory": false
    },
    {
      "name": "Title Text",
      "ref": "titleText",
      "description": "Custom title text",
      "type": "string",
      "default": "My Widget",
      "mandatory": false
    }
  ],
  "defaultProps": {
    "showTitle": true,
    "titleText": "My Widget"
  }
}
```

#### Step 2: Create React Component
Create your React component that implements the `ALMWidgetProps` interface:

```typescript
import React from 'react';
import { ALMWidgetProps } from '../../../utils/widgetRegistry';

const MyCustomWidget: React.FC<ALMWidgetProps> = ({ widget, doRefresh, user, account }) => {
  const { showTitle, titleText } = widget.config;
  const { customProp } = widget.props;

  return (
    <div>
      {showTitle && <h2>{titleText}</h2>}
      <p>Custom prop: {customProp}</p>
    </div>
  );
};

export default MyCustomWidget;
```

#### Step 3: Register Widget
Add your widget to the registry in `ui.frontend/src/almLib/utils/widgetRegistry.ts`:

```typescript
import MyCustomWidget from '../components/Widgets/MyCustomWidget/MyCustomWidget';

export const WIDGET_REGISTRY: Record<string, ALMWidgetComponent> = {
  // ... existing widgets
  myCustomWidget: MyCustomWidget,
};
```

### 2. Using Widgets in AEM

#### Step 1: Add React Widget Component
In AEM, add the React Widget component to your page.

#### Step 2: Configure Widget
1. Open the component dialog
2. Select the widget type from the dropdown
3. Configure widget-specific options
4. Save the configuration

#### Step 3: Widget Renders
The widget will automatically render with the configured options.

### 3. Migrating Existing Components

#### Step 1: Create Generic Wrapper
Create a wrapper component that adapts your existing component to the new interface:

```typescript
import React from 'react';
import { ALMWidgetProps } from '../../../utils/widgetRegistry';
import MyExistingComponent from './MyExistingComponent';

const MyExistingComponentGeneric: React.FC<ALMWidgetProps> = ({ 
  widget, 
  doRefresh, 
  user, 
  account 
}) => {
  // Extract configuration
  const { prop1, prop2 } = widget.config;
  const { additionalProp } = widget.props;

  // Map to existing component props
  const existingProps = {
    prop1,
    prop2,
    additionalProp,
    doRefresh,
    user,
    account
  };

  return <MyExistingComponent {...existingProps} />;
};

export default MyExistingComponentGeneric;
```

#### Step 2: Update Registry
Update the widget registry to use the generic wrapper.

## Configuration Options

### Field Types Supported

1. **string**: Text input field
2. **boolean**: Checkbox
3. **color**: Color picker
4. **enum**: Dropdown (format: "option1|option2|option3")

### Widget Configuration Structure

```json
{
  "name": "Widget Display Name",
  "ref": "widgetReference",
  "widgetType": "react",
  "description": "Widget description",
  "componentPath": "path/to/component",
  "options": [
    {
      "name": "Field Label",
      "ref": "fieldReference",
      "description": "Field description",
      "type": "fieldType",
      "default": "defaultValue",
      "mandatory": false,
      "hidden": false
    }
  ],
  "defaultProps": {
    "prop1": "value1",
    "prop2": "value2"
  }
}
```

## Benefits

1. **Consistency**: All React widgets follow the same integration pattern
2. **Maintainability**: Single point of configuration for all widgets
3. **Extensibility**: Easy to add new widgets without AEM changes
4. **Reusability**: Widgets can be used across different AEM components
5. **Configuration-driven**: Authors can configure widgets through AEM dialogs
6. **Type Safety**: Full TypeScript support with proper interfaces
7. **Error Handling**: Graceful handling of missing or invalid widgets

## Migration from Existing System

The new system is designed to be backward compatible. Existing components can be gradually migrated by:

1. Creating generic wrapper components
2. Adding widget configurations
3. Updating the widget registry
4. Testing and validating functionality

This approach allows for incremental migration without breaking existing functionality.

## Examples

See the following files for complete examples:
- `ui.frontend/src/almLib/components/Widgets/CalendarWidget/CalendarWidgetGeneric.tsx`
- `ui.apps/src/main/content/jcr_root/content/learning/react-widget-example/.content.xml`
- `core/src/main/resources/conf/react-widgets.json`
