import { Item, Picker } from "@adobe/react-spectrum";

export const customPicker = (keys: string[]) => {
  //Add functionality to handle selected key
  return (
    <Picker defaultSelectedKey={keys[0]}>
      {keys.map((key) => (
        <Item key={key}>{key}</Item>
      ))}
    </Picker>
  );
};
