import React, { createContext, useContext, useState, useEffect } from 'react';
import { STORAGE_KEYS, mockThemes } from '../mock/mockData';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState(null);
  const [allThemes, setAllThemes] = useState([]);

  useEffect(() => {
    // Load current theme
    const storedTheme = localStorage.getItem(STORAGE_KEYS.CURRENT_THEME);
    const storedThemes = localStorage.getItem(STORAGE_KEYS.THEMES);
    
    if (storedTheme) {
      setCurrentTheme(JSON.parse(storedTheme));
    } else {
      setCurrentTheme(mockThemes[0]);
    }
    
    if (storedThemes) {
      setAllThemes(JSON.parse(storedThemes));
    } else {
      setAllThemes(mockThemes);
    }
  }, []);

  useEffect(() => {
    // Apply theme to document
    if (currentTheme) {
      document.documentElement.style.setProperty('--theme-bg-color', currentTheme.backgroundColor);
      document.documentElement.style.setProperty('--theme-primary', currentTheme.primaryColor);
      document.documentElement.style.setProperty('--theme-secondary', currentTheme.secondaryColor);
      document.documentElement.style.setProperty('--theme-text', currentTheme.textColor);
      document.documentElement.style.setProperty('--theme-font', currentTheme.fontFamily);
      
      if (currentTheme.backgroundImage) {
        document.body.style.backgroundImage = `url(${currentTheme.backgroundImage})`;
        document.body.style.backgroundSize = 'cover';
        document.body.style.backgroundAttachment = 'fixed';
      } else {
        document.body.style.backgroundImage = 'none';
        document.body.style.backgroundColor = currentTheme.backgroundColor;
      }
    }
  }, [currentTheme]);

  const updateTheme = (themeId) => {
    const theme = allThemes.find(t => t.id === themeId);
    if (theme) {
      setCurrentTheme(theme);
      localStorage.setItem(STORAGE_KEYS.CURRENT_THEME, JSON.stringify(theme));
    }
  };

  const saveTheme = (themeData) => {
    const themes = JSON.parse(localStorage.getItem(STORAGE_KEYS.THEMES) || '[]');
    
    if (themeData.id) {
      // Update existing theme
      const index = themes.findIndex(t => t.id === themeData.id);
      if (index !== -1) {
        themes[index] = themeData;
      }
    } else {
      // Create new theme
      themeData.id = `theme${Date.now()}`;
      themes.push(themeData);
    }
    
    localStorage.setItem(STORAGE_KEYS.THEMES, JSON.stringify(themes));
    setAllThemes(themes);
    
    // If this is the current theme, update it
    if (currentTheme?.id === themeData.id) {
      setCurrentTheme(themeData);
      localStorage.setItem(STORAGE_KEYS.CURRENT_THEME, JSON.stringify(themeData));
    }
    
    return themeData;
  };

  const deleteTheme = (themeId) => {
    const themes = allThemes.filter(t => t.id !== themeId && !t.isDefault);
    localStorage.setItem(STORAGE_KEYS.THEMES, JSON.stringify(themes));
    setAllThemes(themes);
    
    // If deleted theme was current, switch to default
    if (currentTheme?.id === themeId) {
      const defaultTheme = themes.find(t => t.isDefault) || themes[0];
      updateTheme(defaultTheme.id);
    }
  };

  const value = {
    currentTheme,
    allThemes,
    updateTheme,
    saveTheme,
    deleteTheme
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};