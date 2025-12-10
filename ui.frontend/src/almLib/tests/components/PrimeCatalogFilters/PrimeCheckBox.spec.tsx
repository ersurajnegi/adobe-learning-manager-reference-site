/* eslint-disable testing-library/no-node-access */
/* eslint-disable testing-library/no-container */
/* eslint-disable testing-library/prefer-screen-queries */
import { fireEvent, render } from "@testing-library/react";
import PrimeCheckBox from "../../../components/Catalog/PrimeCatalogFilters/PrimeCheckBox";

import "@testing-library/jest-dom/extend-expect"; // Import the necessary package
import * as translationService from "../../../utils/translationService";
import { withProviders } from "../../common/hoc";

let handler = jest.fn();
describe("PrimeCheckBox", () => {
  let defaultMockProps = {
    isListDynamic: false,
    changeHandler: handler,
    checked: false,
    label: "Automation",
    filterType: "loTypes",
  };
  beforeEach(() => {
    const mockGetTranslation = jest.fn((key: string) => key);
    jest.spyOn(translationService, "GetTranslation").mockImplementation(mockGetTranslation);
  });
  it("should render without crashing", () => {
    //automationId="test-id"
    const WrappedComponent = withProviders(PrimeCheckBox, defaultMockProps);
    const { getByText } = render(WrappedComponent);
    const label = getByText("Automation");
    expect(label).toBeInTheDocument();
  });

  it("should display the passed label in UI", () => {
    const WrappedComponent = withProviders(PrimeCheckBox, defaultMockProps);
    const { container } = render(WrappedComponent);
    const element = container.querySelector('span[class*="spectrum-Checkbox-label"]');
    expect(element?.textContent).toBe("Automation");
    expect(element?.textContent).not.toBe("wrong label");
  });

  it("should call the changeHandler prop when clicked", () => {
    const WrappedComponent = withProviders(PrimeCheckBox, defaultMockProps);
    const { getByText } = render(WrappedComponent);
    const label = getByText("Automation");

    fireEvent.click(label);
    expect(handler).toHaveBeenCalled();
    expect(label).toBeInTheDocument();
  });
  it("should call the changeHandler prop when clicked with values from props", () => {
    const WrappedComponent = withProviders(PrimeCheckBox, {
      ...defaultMockProps,
      filterType: "testFilter",
    });
    const { getByRole } = render(WrappedComponent);
    const checkbox = getByRole("checkbox");
    fireEvent.click(checkbox);

    expect(handler).toHaveBeenCalledWith({
      checked: true,
      label: "Automation",
      filterType: "testFilter",
    });
  });
  it("renders as checked when the checked prop is true", () => {
    const WrappedComponent = withProviders(PrimeCheckBox, {
      ...defaultMockProps,
      checked: true,
      label: "Automation",
    });
    const { getByRole } = render(WrappedComponent);
    const checkbox = getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("renders as unchecked when the checked prop is false", () => {
    const WrappedComponent = withProviders(PrimeCheckBox, defaultMockProps);
    const { getByRole } = render(WrappedComponent);
    const checkbox = getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });

  describe('Component Rendering - Enhanced', () => {
    it('should render with correct CSS classes', () => {
      const WrappedComponent = withProviders(PrimeCheckBox, defaultMockProps);
      const { container } = render(WrappedComponent);
      const checkbox = container.querySelector('[class*="primeCheckbox"]');
      expect(checkbox).toBeInTheDocument();
    });

    it('should render as Adobe React Spectrum Checkbox', () => {
      const WrappedComponent = withProviders(PrimeCheckBox, defaultMockProps);
      const { getByRole } = render(WrappedComponent);
      const checkbox = getByRole('checkbox');
      expect(checkbox).toBeInTheDocument();
      expect(checkbox.tagName).toBe('INPUT');
      expect(checkbox).toHaveAttribute('type', 'checkbox');
    });
  });

  describe('Label Handling', () => {
    it('should show translated label when isListDynamic is false', () => {
      const mockGetTranslation = jest.fn((key: string) => `Translated: ${key}`);
      jest.spyOn(translationService, 'GetTranslation').mockImplementation(mockGetTranslation);

      const WrappedComponent = withProviders(PrimeCheckBox, {
        ...defaultMockProps,
        label: 'alm.catalog.filter.course',
        isListDynamic: false,
      });
      const { getByText } = render(WrappedComponent);
      
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.filter.course', true);
      expect(getByText('Translated: alm.catalog.filter.course')).toBeInTheDocument();
    });

    it('should show raw label when isListDynamic is true', () => {
      const mockGetTranslation = jest.fn((key: string) => `Translated: ${key}`);
      jest.spyOn(translationService, 'GetTranslation').mockImplementation(mockGetTranslation);

      const WrappedComponent = withProviders(PrimeCheckBox, {
        ...defaultMockProps,
        label: 'React Developer',
        isListDynamic: true,
      });
      const { getByText } = render(WrappedComponent);
      
      expect(mockGetTranslation).not.toHaveBeenCalled();
      expect(getByText('React Developer')).toBeInTheDocument();
    });

    it('should display title attribute with label text', () => {
      const mockGetTranslation = jest.fn((key: string) => 'Course');
      jest.spyOn(translationService, 'GetTranslation').mockImplementation(mockGetTranslation);

      const WrappedComponent = withProviders(PrimeCheckBox, {
        ...defaultMockProps,
        label: 'alm.catalog.filter.course',
        isListDynamic: false,
      });
      const { container } = render(WrappedComponent);
      
      const labelSpan = container.querySelector('span[title]');
      expect(labelSpan).toHaveAttribute('title', 'Course');
      expect(labelSpan?.textContent).toBe('Course');
    });

    it('should handle empty or undefined labels gracefully', () => {
      const mockGetTranslation = jest.fn((key: string) => key || '');
      jest.spyOn(translationService, 'GetTranslation').mockImplementation(mockGetTranslation);

      const WrappedComponent = withProviders(PrimeCheckBox, {
        ...defaultMockProps,
        label: '',
      });
      
      expect(() => {
        render(WrappedComponent);
      }).not.toThrow();
    });
  });

  describe('Checkbox State - Enhanced', () => {
    it('should toggle checked state on click', () => {
      const mockHandler = jest.fn();
      const WrappedComponent = withProviders(PrimeCheckBox, {
        ...defaultMockProps,
        checked: false,
        changeHandler: mockHandler,
      });
      const { getByRole } = render(WrappedComponent);
      const checkbox = getByRole('checkbox');
      
      expect(checkbox).not.toBeChecked();
      
      fireEvent.click(checkbox);
      
      expect(mockHandler).toHaveBeenCalledWith({
        filterType: defaultMockProps.filterType,
        checked: true,
        label: defaultMockProps.label,
      });
    });
  });

  describe('Event Handling - Enhanced', () => {
    it('should call changeHandler with toggled checked value when unchecked to checked', () => {
      const mockHandler = jest.fn();
      
      const { getByRole } = render(
        withProviders(PrimeCheckBox, {
          ...defaultMockProps,
          checked: false,
          changeHandler: mockHandler,
        })
      );
      fireEvent.click(getByRole('checkbox'));
      
      expect(mockHandler).toHaveBeenCalledWith({
        filterType: defaultMockProps.filterType,
        checked: true,
        label: defaultMockProps.label,
      });
    });

    it('should call changeHandler with toggled checked value when checked to unchecked', () => {
      const mockHandler = jest.fn();
      
      const { getByRole } = render(
        withProviders(PrimeCheckBox, {
          ...defaultMockProps,
          checked: true,
          changeHandler: mockHandler,
        })
      );
      fireEvent.click(getByRole('checkbox'));
      
      expect(mockHandler).toHaveBeenCalledWith({
        filterType: defaultMockProps.filterType,
        checked: false,
        label: defaultMockProps.label,
      });
    });
  });
});
