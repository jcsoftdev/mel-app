import React from 'react';
import { TextInput, TextInputProps, StyleSheet } from 'react-native';
import { useThemeColor } from '@/hooks/useThemeColor';

const ThemedInput: React.FC<TextInputProps> = (props) => {
  const backgroundColor = useThemeColor({}, 'background');
  const color = useThemeColor({}, 'text');

  return (
    <TextInput
      style={[styles.input, { backgroundColor, color }]} 
      placeholderTextColor={color}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    height: 40,
    width: '100%',
    borderWidth: 1,
    marginBottom: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
});

export default ThemedInput; 