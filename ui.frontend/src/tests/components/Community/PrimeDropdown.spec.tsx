jest.mock('@utils/inline_svg', () => ({
  ARROW_DOWN_SVG: () => null,
}));

import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeDropdown from '@components/Community/PrimeDropdown/PrimeDropdown';

const renderDropdown = (props: any = {}) =>
  render(
    <PrimeDropdown
      label="Sort by"
      selectedOption="Recent"
      optionList={['Recent', 'Popular', 'Oldest']}
      optionClickHandler={jest.fn()}
      {...props}
    />
  );

const getToggle = (container: HTMLElement) =>
  container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;

const isOpen = (container: HTMLElement) =>
  container.querySelector('[class*="primeDropdownOptionList"]') !== null;

describe('PrimeDropdown', () => {
  it('displays label and selected option; hides option list initially', () => {
    const { container } = renderDropdown();
    expect(screen.getByText('Sort by')).toBeInTheDocument();
    expect(container.querySelector('[class*="primeDropdownValue"]')).toHaveTextContent('Recent');
    expect(isOpen(container)).toBe(false);
  });

  it('opens option list on toggle click and closes on second click', () => {
    const { container } = renderDropdown();
    const toggle = getToggle(container);
    fireEvent.click(toggle);
    expect(isOpen(container)).toBe(true);
    fireEvent.click(toggle);
    expect(isOpen(container)).toBe(false);
  });

  it('renders all options when open', () => {
    const { container } = renderDropdown();
    fireEvent.click(getToggle(container));
    expect(screen.getByText('Recent')).toBeInTheDocument();
    expect(screen.getByText('Popular')).toBeInTheDocument();
    expect(screen.getByText('Oldest')).toBeInTheDocument();
  });

  it('calls optionClickHandler with the option text and closes the dropdown', () => {
    const optionClickHandler = jest.fn();
    const { container } = renderDropdown({ optionClickHandler });
    fireEvent.click(getToggle(container));
    fireEvent.click(screen.getByText('Popular'));
    expect(optionClickHandler).toHaveBeenCalledWith('Popular');
    expect(isOpen(container)).toBe(false);
  });

  it('does not throw and does not close when optionClickHandler is not a function', () => {
    const { container } = renderDropdown({ optionClickHandler: undefined });
    fireEvent.click(getToggle(container));
    expect(() => fireEvent.click(screen.getByText('Popular'))).not.toThrow();
    expect(isOpen(container)).toBe(true);
  });

  it('closes when clicking outside the dropdown', () => {
    const { container } = renderDropdown();
    fireEvent.click(getToggle(container));
    expect(isOpen(container)).toBe(true);
    fireEvent.click(document.body);
    expect(isOpen(container)).toBe(false);
  });

});
