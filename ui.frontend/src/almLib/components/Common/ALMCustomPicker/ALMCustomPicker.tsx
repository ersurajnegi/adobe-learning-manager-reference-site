import { Item, Picker } from "@adobe/react-spectrum";

interface Option {
  id: string;
  name: string;
}

const ALMCustomPicker: React.FC<{
  options: Option[];
  onOptionSelected: (selectedOption: string) => void;
}> = (props) => {
  const { options, onOptionSelected } = props;
  const defaultSelectedKey = options[0].name;
  const handleOptionSelected = (selectedOption: string) => {
    onOptionSelected(selectedOption);
  };

  return (
    <Picker
      items={options}
      defaultSelectedKey={defaultSelectedKey}
      onSelectionChange={(key) => {
        const selectedOption = options.find((option) => option.name === key);
        if (selectedOption) {
          handleOptionSelected(selectedOption.id);
        }
      }}
    >
      {options.map((option) => (
        <Item key={option.name}>{option.name}</Item>
      ))}
    </Picker>
  );
};

export default ALMCustomPicker;
