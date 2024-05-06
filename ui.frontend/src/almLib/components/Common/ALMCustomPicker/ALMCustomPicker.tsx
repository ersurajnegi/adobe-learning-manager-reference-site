import { Item, Picker } from "@adobe/react-spectrum";
import React from "react";

interface Option {
  id: string;
  name: string;
}

const ALMCustomPicker: React.FC<{
  options: Option[];
  onOptionSelected: (selectedOption: string) => void;
  defaultSelectedOptionId: string;
}> = (props) => {
  const { options, onOptionSelected, defaultSelectedOptionId } = props;
  const defaultSelectedKey = defaultSelectedOptionId;
  const handleOptionSelected = (key: React.Key) => {
    const selectedOption = options.find((option) => option.id === key);
    selectedOption && onOptionSelected(selectedOption.id);
  };
  return (
    <Picker
      items={options}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(key) => handleOptionSelected(key)}
    >
      {options.map((option) => (
        <Item key={option.id} data-automationid={option.name}>
          {option.name}
        </Item>
      ))}
    </Picker>
  );
};

export default ALMCustomPicker;
