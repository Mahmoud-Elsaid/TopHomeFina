import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { ThemeSettings } from '@/dashboard/types';

interface ThemeContextType {
    theme: ThemeSettings;
    setTheme: (theme: Partial<ThemeSettings>) => void;
    toggleMode: () => void;
    toggleDirection: () => void;
    resetTheme: () => void;
}

const defaultTheme: ThemeSettings = {
    mode: 'light',
    primaryColor: '#1e3a5f',
    secondaryColor: '#e2e8f0',
    accentColor: '#0d9488',
    direction: 'rtl',
    fontFamily: 'Cairo',
    fontSize: 'medium',
    spacing: 'comfortable',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<ThemeSettings>(() => {
        const stored = localStorage.getItem('admin-theme');
        return stored ? JSON.parse(stored).state.theme : defaultTheme;
    });

    useEffect(() => {
        const state = { theme };
        localStorage.setItem('admin-theme', JSON.stringify({ state, version: 0 }));

        // Update document classes and direction
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme.mode);
        root.dir = theme.direction;

    }, [theme]);

    const setTheme = (newTheme: Partial<ThemeSettings>) => {
        setThemeState(prev => ({ ...prev, ...newTheme }));
    };

    const toggleMode = () => {
        setThemeState(prev => ({
            ...prev,
            mode: prev.mode === 'light' ? 'dark' : 'light',
        }));
    };

    const toggleDirection = () => {
        setThemeState(prev => ({
            ...prev,
            direction: prev.direction === 'rtl' ? 'ltr' : 'rtl',
        }));
    };

    const resetTheme = () => {
        setThemeState(defaultTheme);
    };

    const value = {
        theme,
        setTheme,
        toggleMode,
        toggleDirection,
        resetTheme,
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
