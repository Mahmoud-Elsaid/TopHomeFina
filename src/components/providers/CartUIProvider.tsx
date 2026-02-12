import React, { createContext, useContext, useState, ReactNode } from 'react';

interface CartUIContextType {
    isDrawerOpen: boolean;
    openDrawer: () => void;
    closeDrawer: () => void;
    toggleDrawer: () => void;
}

const CartUIContext = createContext<CartUIContextType | undefined>(undefined);

export const CartUIProvider = ({ children }: { children: ReactNode }) => {
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const openDrawer = () => setIsDrawerOpen(true);
    const closeDrawer = () => setIsDrawerOpen(false);
    const toggleDrawer = () => setIsDrawerOpen(prev => !prev);

    return (
        <CartUIContext.Provider value={{ isDrawerOpen, openDrawer, closeDrawer, toggleDrawer }}>
            {children}
        </CartUIContext.Provider>
    );
};

export const useCartUI = () => {
    const context = useContext(CartUIContext);
    if (context === undefined) {
        throw new Error('useCartUI must be used within a CartUIProvider');
    }
    return context;
};
