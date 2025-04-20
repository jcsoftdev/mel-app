import React from 'react';
import { Button, ButtonProps } from 'react-native';
import { useThemeColor } from '@/hooks/useThemeColor';

const ThemedButton: React.FC<ButtonProps> = (props) => {
  const color = useThemeColor({}, 'tint');
  return <Button color={color} {...props} />;
};

export default ThemedButton; 