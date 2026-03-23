/**
 * Unit Tests for PrlLevelSelector Component
 * 
 * Component handles:
 * - Rendering level selection radio groups for multiple criteria
 * - Radio button selection for beginner/intermediate/advanced levels
 * - Change event handling and propagation
 * - Optional header text display
 * - Translation of level names
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PrlLevelSelector from '../../../almLib/components/PrlPreferenceSection/PrlLevelSelector/PrlLevelSelector';
import { IntlProvider } from 'react-intl';
import { INTERMEDIATE, ADVANCED } from '../../../almLib/utils/constants';

describe('PrlLevelSelector', () => {
  const mockOptions = [
    { id: 'skill-1', name: 'JavaScript', levels: [ADVANCED] },
    { id: 'skill-2', name: 'Python', levels: [INTERMEDIATE] },
    { id: 'skill-3', name: 'React', levels: ['beginner'] },
  ];

  const mockLevels = ['beginner', INTERMEDIATE, ADVANCED];

  const defaultProps = {
    options: mockOptions,
    levels: mockLevels,
    onChangeHandler: jest.fn(),
    headerText: '',
  };

  const renderComponent = (props = {}) => {
    return render(
      <IntlProvider locale="en" messages={{}}>
        <PrlLevelSelector {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const { container } = renderComponent();
      expect(container.querySelectorAll('input[type="radio"]').length).toBe(9);
    });

    it('should render all criteria items', () => {
      renderComponent();
      expect(screen.getByText('JavaScript').tagName).toBe('H3');
      expect(screen.getByText('Python').tagName).toBe('H3');
      expect(screen.getByText('React').tagName).toBe('H3');
    });

    it('should render radio groups for each criterion', () => {
      const { container } = renderComponent();
      const radioGroups = container.querySelectorAll('[role="radiogroup"]');
      expect(radioGroups.length).toBe(3);
    });

    it('should render all level options for each criterion', () => {
      const { container } = renderComponent();
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      // 3 criteria × 3 levels = 9 radio inputs
      expect(radioInputs.length).toBe(9);
    });

    it('should render list structure', () => {
      const { container } = renderComponent();
      const ul = container.querySelector('ul');
      const li = container.querySelectorAll('li');
      expect(ul?.tagName).toBe('UL');
      expect(li.length).toBe(3);
    });
  });

  describe('Header Rendering', () => {
    it('should render header when headerText prop is provided', () => {
      renderComponent({ headerText: 'Select Your Level' });
      expect(screen.getByText('Select Your Level').tagName).toBe('H2');
    });

    it('should not render header when headerText is empty', () => {
      const { container } = renderComponent({ headerText: '' });
      const headers = container.querySelectorAll('h2');
      expect(headers.length).toBe(0);
    });

    it('should render header with proper heading level', () => {
      const { container } = renderComponent({ headerText: 'Skill Levels' });
      const h2 = container.querySelector('h2');
      expect(h2?.tagName).toBe('H2');
      expect(h2?.textContent).toBe('Skill Levels');
    });

    it('should render header with tabindex -1', () => {
      const { container } = renderComponent({ headerText: 'Test Header' });
      const h2 = container.querySelector('h2');
      expect(h2?.getAttribute('tabindex')).toBe('-1');
    });
  });

  describe('Level Selection', () => {
    it('should check the correct radio button based on item levels', () => {
      const { container } = renderComponent();
      
      // JavaScript has ADVANCED level
      const jsAdvancedRadio = container.querySelector(`#skill-1${ADVANCED}`) as HTMLInputElement;
      expect(jsAdvancedRadio?.checked).toBe(true);

      // Python has INTERMEDIATE level
      const pythonIntermediateRadio = container.querySelector(`#skill-2${INTERMEDIATE}`) as HTMLInputElement;
      expect(pythonIntermediateRadio?.checked).toBe(true);

      // React has beginner level
      const reactBeginnerRadio = container.querySelector('#skill-3beginner') as HTMLInputElement;
      expect(reactBeginnerRadio?.checked).toBe(true);
    });

    it('should default to ADVANCED when levels array is empty', () => {
      const optionsWithoutLevels = [
        { id: 'skill-1', name: 'TypeScript', levels: [] },
      ];
      const { container } = renderComponent({ options: optionsWithoutLevels });
      
      const advancedRadio = container.querySelector(`#skill-1${ADVANCED}`) as HTMLInputElement;
      expect(advancedRadio?.checked).toBe(true);
    });

    it('should default to ADVANCED when levels property is undefined', () => {
      const optionsWithoutLevels = [
        { id: 'skill-1', name: 'TypeScript' },
      ];
      const { container } = renderComponent({ options: optionsWithoutLevels });
      
      const advancedRadio = container.querySelector(`#skill-1${ADVANCED}`) as HTMLInputElement;
      expect(advancedRadio?.checked).toBe(true);
    });
  });

  describe('Change Handler', () => {
    it('should call onChangeHandler when radio button is clicked', () => {
      const mockOnChangeHandler = jest.fn();
      const { container } = renderComponent({ onChangeHandler: mockOnChangeHandler });

      const beginnerRadio = container.querySelector('#skill-1beginner') as HTMLInputElement;
      fireEvent.click(beginnerRadio);

      expect(mockOnChangeHandler).toHaveBeenCalledTimes(1);
    });

    it('should pass updated item with new level to onChangeHandler', () => {
      const mockOnChangeHandler = jest.fn();
      const { container } = renderComponent({ onChangeHandler: mockOnChangeHandler });

      const beginnerRadio = container.querySelector('#skill-1beginner') as HTMLInputElement;
      fireEvent.click(beginnerRadio);

      expect(mockOnChangeHandler).toHaveBeenCalledWith({
        detail: {
          item: {
            id: 'skill-1',
            name: 'JavaScript',
            levels: ['beginner'],
          },
        },
      });
    });

    it('should update level when different radio is selected', () => {
      const mockOnChangeHandler = jest.fn();
      const { container } = renderComponent({ onChangeHandler: mockOnChangeHandler });

      const intermediateRadio = container.querySelector(`#skill-2${ADVANCED}`) as HTMLInputElement;
      fireEvent.click(intermediateRadio);

      expect(mockOnChangeHandler).toHaveBeenCalledWith({
        detail: {
          item: {
            id: 'skill-2',
            name: 'Python',
            levels: [ADVANCED],
          },
        },
      });
    });

    it('should not throw error if onChangeHandler is not a function', () => {
      const { container } = renderComponent({ onChangeHandler: undefined });

      const beginnerRadio = container.querySelector('#skill-1beginner') as HTMLInputElement;
      // Clicking should not throw even without an onChangeHandler
      expect(() => fireEvent.click(beginnerRadio)).not.toThrow();
      // Controlled component: checked state only changes if the handler updates state
      expect(beginnerRadio.checked).toBe(false);
    });

    it('should handle onChange event with correct value', () => {
      const mockOnChangeHandler = jest.fn();
      const { container } = renderComponent({ onChangeHandler: mockOnChangeHandler });

      const intermediateRadio = container.querySelector(`#skill-1${INTERMEDIATE}`) as HTMLInputElement;
      fireEvent.click(intermediateRadio);

      expect(mockOnChangeHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          detail: expect.objectContaining({
            item: expect.objectContaining({
              levels: [INTERMEDIATE],
            }),
          }),
        })
      );
    });
  });

  describe('Radio Button Properties', () => {
    it('should have correct radio button names', () => {
      const { container } = renderComponent();
      
      const jsRadios = container.querySelectorAll('input[name="JavaScript"]');
      const pythonRadios = container.querySelectorAll('input[name="Python"]');
      const reactRadios = container.querySelectorAll('input[name="React"]');

      expect(jsRadios.length).toBe(3);
      expect(pythonRadios.length).toBe(3);
      expect(reactRadios.length).toBe(3);
    });

    it('should have unique IDs for each radio button', () => {
      const { container } = renderComponent();

      expect((container.querySelector('#skill-1beginner') as HTMLInputElement)?.value).toBe('beginner');
      expect((container.querySelector(`#skill-1${INTERMEDIATE}`) as HTMLInputElement)?.value).toBe(INTERMEDIATE);
      expect((container.querySelector(`#skill-1${ADVANCED}`) as HTMLInputElement)?.value).toBe(ADVANCED);
    });

    it('should have proper label associations', () => {
      const { container } = renderComponent();

      const radio = container.querySelector('#skill-1beginner') as HTMLInputElement;
      const label = container.querySelector(`label[for="skill-1beginner"]`);

      expect(radio?.type).toBe('radio');
      expect(label?.getAttribute('for')).toBe('skill-1beginner');
    });

    it('should render radio buttons with correct type', () => {
      const { container } = renderComponent();
      const radios = container.querySelectorAll('input[type="radio"]');
      
      radios.forEach(radio => {
        expect((radio as HTMLInputElement).type).toBe('radio');
      });
    });
  });

  describe('Levels Prop Variations', () => {
    it('should handle levels as simple array', () => {
      const { container } = renderComponent({ levels: ['beginner', INTERMEDIATE, ADVANCED] });
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      expect(radioInputs.length).toBe(9);
    });

    it('should handle levels with names property', () => {
      const levelsObject = {
        names: ['beginner', INTERMEDIATE, ADVANCED],
      };
      const { container } = renderComponent({ levels: levelsObject });
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      expect(radioInputs.length).toBe(9);
    });

    it('should render correct number of levels for each criterion', () => {
      const customLevels = ['beginner', ADVANCED]; // Only 2 levels
      const { container } = renderComponent({ levels: customLevels });
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      // 3 criteria × 2 levels = 6 radio inputs
      expect(radioInputs.length).toBe(6);
    });
  });

  describe('Accessibility', () => {
    it('should have radiogroup role for each criterion', () => {
      const { container } = renderComponent();
      const radioGroups = container.querySelectorAll('[role="radiogroup"]');
      expect(radioGroups.length).toBe(3);
    });

    it('should have aria-labelledby for each radiogroup', () => {
      const { container } = renderComponent();

      const jsRadioGroup = container.querySelector('[aria-labelledby="skill-1"]');
      const pythonRadioGroup = container.querySelector('[aria-labelledby="skill-2"]');
      const reactRadioGroup = container.querySelector('[aria-labelledby="skill-3"]');

      expect(jsRadioGroup?.getAttribute('aria-labelledby')).toBe('skill-1');
      expect(pythonRadioGroup?.getAttribute('aria-labelledby')).toBe('skill-2');
      expect(reactRadioGroup?.getAttribute('aria-labelledby')).toBe('skill-3');
    });

    it('should have h3 heading for each criterion', () => {
      const { container } = renderComponent();
      const h3Elements = container.querySelectorAll('h3');
      expect(h3Elements.length).toBe(3);
    });

    it('should associate h3 id with radiogroup aria-labelledby', () => {
      const { container } = renderComponent();

      const h3 = container.querySelector('#skill-1');
      const radioGroup = container.querySelector('[aria-labelledby="skill-1"]');

      expect(h3?.textContent).toBe('JavaScript');
      expect(radioGroup?.getAttribute('role')).toBe('radiogroup');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty options array', () => {
      const { container } = renderComponent({ options: [] });
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      expect(radioInputs.length).toBe(0);
    });

    it('should handle undefined options', () => {
      const { container } = renderComponent({ options: undefined });
      expect(container.querySelectorAll('input[type="radio"]').length).toBe(0);
    });

    it('should handle single criterion', () => {
      const singleOption = [{ id: 'skill-1', name: 'Solo Skill', levels: [INTERMEDIATE] }];
      const { container } = renderComponent({ options: singleOption });

      expect(screen.getByText('Solo Skill').tagName).toBe('H3');
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      expect(radioInputs.length).toBe(3);
    });

    it('should handle criterion with special characters in name', () => {
      const specialOption = [{ id: 'skill-1', name: 'C++/C#', levels: [ADVANCED] }];
      renderComponent({ options: specialOption });
      expect(screen.getByText('C++/C#').tagName).toBe('H3');
    });

    it('should handle very long criterion names', () => {
      const longNameOption = [
        {
          id: 'skill-1',
          name: 'Very Long Skill Name That Might Cause Layout Issues In The UI',
          levels: [INTERMEDIATE],
        }
      ];
      renderComponent({ options: longNameOption });
      expect(screen.getByText('Very Long Skill Name That Might Cause Layout Issues In The UI').tagName).toBe('H3');
    });
  });

  describe('Multiple Radio Selection', () => {
    it('should allow changing selection for different criteria', () => {
      const mockOnChangeHandler = jest.fn();
      const { container } = renderComponent({ onChangeHandler: mockOnChangeHandler });

      // Change first criterion
      const jsBeginner = container.querySelector('#skill-1beginner') as HTMLInputElement;
      fireEvent.click(jsBeginner);

      // Change second criterion
      const pythonAdvanced = container.querySelector(`#skill-2${ADVANCED}`) as HTMLInputElement;
      fireEvent.click(pythonAdvanced);

      expect(mockOnChangeHandler).toHaveBeenCalledTimes(2);
    });

    it('should update state correctly when changing levels multiple times', () => {
      const mockOnChangeHandler = jest.fn();
      const { container } = renderComponent({ onChangeHandler: mockOnChangeHandler });

      // skill-1 (JavaScript) starts with ADVANCED selected
      const beginnerRadio = container.querySelector('#skill-1beginner') as HTMLInputElement;
      const intermediateRadio = container.querySelector(`#skill-1${INTERMEDIATE}`) as HTMLInputElement;

      fireEvent.click(beginnerRadio);
      fireEvent.click(intermediateRadio);
      fireEvent.click(beginnerRadio); // Change back to beginner

      expect(mockOnChangeHandler).toHaveBeenCalledTimes(3);
      
      // Last call should have beginner level
      const lastCall = mockOnChangeHandler.mock.calls[2][0];
      expect(lastCall.detail.item.levels).toEqual(['beginner']);
    });
  });

  describe('Props Updates', () => {
    it('should update when options prop changes', () => {
      const { rerender, container } = renderComponent();
      
      const newOptions = [
        { id: 'skill-4', name: 'New Skill', levels: [INTERMEDIATE] },
      ];
      
      rerender(
        <IntlProvider locale="en" messages={{}}>
          <PrlLevelSelector {...defaultProps} options={newOptions} />
        </IntlProvider>
      );

      expect(screen.getByText('New Skill').tagName).toBe('H3');
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      expect(radioInputs.length).toBe(3); // 1 criterion × 3 levels
    });

    it('should update when headerText changes', () => {
      const { rerender } = renderComponent({ headerText: 'Initial Header' });
      expect(screen.getByText('Initial Header').tagName).toBe('H2');

      rerender(
        <IntlProvider locale="en" messages={{}}>
          <PrlLevelSelector {...defaultProps} headerText="Updated Header" />
        </IntlProvider>
      );

      expect(screen.queryByText('Initial Header')).toBeNull();
      expect(screen.getByText('Updated Header').tagName).toBe('H2');
    });
  });

  describe('Component Structure', () => {
    it('should render container with correct class', () => {
      const { container } = renderComponent();
      const containerDiv = container.querySelector('.prlLevelSelectContainer');
      expect(containerDiv?.tagName).toBe('DIV');
    });

    it('should render ul element', () => {
      const { container } = renderComponent();
      const ul = container.querySelector('ul');
      expect(ul?.tagName).toBe('UL');
    });

    it('should render li elements for each option', () => {
      const { container } = renderComponent();
      const liElements = container.querySelectorAll('li');
      expect(liElements.length).toBe(mockOptions.length);
    });
  });
});

