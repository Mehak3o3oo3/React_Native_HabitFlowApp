import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

export const lightTheme = {
  bg: '#F0F7FF',
  card: '#FFFFFF',
  text: '#0A1628',
  subText: '#5B7A9D',
  border: '#D6E8F7',
  primary: '#1A6FE8',
  secondary: '#0D5BC4',
  accent: '#00B4D8',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  inputBg: '#FFFFFF',
  cardAlt: '#EBF4FF',
};

export const darkTheme = {
  bg: '#060D1A',
  card: '#0D1F35',
  text: '#E8F1FF',
  subText: '#6B8DB5',
  border: '#1A3A5C',
  primary: '#1A6FE8',
  secondary: '#0D5BC4',
  accent: '#00B4D8',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  inputBg: '#0D1F35',
  cardAlt: '#112236',
};

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);
  const theme = isDark ? darkTheme : lightTheme;
  const toggleTheme = () => setIsDark(prev => !prev);

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}