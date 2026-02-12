import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type {
    GeneralSettings,
    NotificationSettings,
    SocialMediaLink,
    PhoneNumber,
    EmailAddress,
    Address,
    BusinessHours,
} from '@/dashboard/types';
import { DAYS_OF_WEEK } from '@/dashboard/types';

interface SettingsContextType {
    general: GeneralSettings;
    notifications: NotificationSettings;
    socialMedia: SocialMediaLink[];
    phoneNumbers: PhoneNumber[];
    emailAddresses: EmailAddress[];
    addresses: Address[];
    businessHours: BusinessHours[];

    updateGeneral: (settings: Partial<GeneralSettings>) => void;
    updateNotifications: (settings: Partial<NotificationSettings>) => void;
    updateSocialMedia: (platform: string, updates: Partial<SocialMediaLink>) => void;
    addPhoneNumber: (phone: Omit<PhoneNumber, 'id'>) => void;
    updatePhoneNumber: (id: string, updates: Partial<PhoneNumber>) => void;
    deletePhoneNumber: (id: string) => void;
    reorderPhoneNumbers: (phoneNumbers: PhoneNumber[]) => void;
    addEmailAddress: (email: Omit<EmailAddress, 'id'>) => void;
    updateEmailAddress: (id: string, updates: Partial<EmailAddress>) => void;
    deleteEmailAddress: (id: string) => void;
    setPrimaryEmail: (id: string) => void;
    addAddress: (address: Omit<Address, 'id'>) => void;
    updateAddress: (id: string, updates: Partial<Address>) => void;
    deleteAddress: (id: string) => void;
    setMainBranch: (id: string) => void;
    updateBusinessHours: (day: string, updates: Partial<BusinessHours>) => void;
}

const defaultGeneral: GeneralSettings = {
    appName: 'متجر الأثاث الفاخر',
    tagline: 'أثاث عصري لحياة أفضل',
    logoLight: '',
    logoDark: '',
    favicon: '',
    defaultLanguage: 'ar',
    defaultCurrency: 'ج.م',
    timezone: 'Africa/Cairo',
    dateFormat: 'DD/MM/YYYY',
    numberFormat: '1,234.56',
};

const defaultNotifications: NotificationSettings = {
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    newOrders: true,
    lowStockAlerts: true,
    newComments: true,
    newUserRegistrations: true,
    systemUpdates: true,
};

const defaultSocialMedia: SocialMediaLink[] = [
    { platform: 'facebook', url: '', isVisible: true },
    { platform: 'instagram', url: '', isVisible: true },
    { platform: 'twitter', url: '', isVisible: false },
    { platform: 'linkedin', url: '', isVisible: false },
    { platform: 'youtube', url: '', isVisible: false },
    { platform: 'tiktok', url: '', isVisible: false },
    { platform: 'whatsapp', url: '', isVisible: true },
    { platform: 'snapchat', url: '', isVisible: false },
    { platform: 'pinterest', url: '', isVisible: false },
    { platform: 'telegram', url: '', isVisible: false },
];

const defaultBusinessHours: BusinessHours[] = DAYS_OF_WEEK.map((day) => ({
    day: day.value,
    isOpen: day.value !== 'friday',
    openTime: '09:00',
    closeTime: '18:00',
}));

const defaultPhoneNumbers: PhoneNumber[] = [
    { id: '1', number: '+20 123 456 7890', label: 'رئيسي', hasWhatsApp: true },
];

const defaultEmailAddresses: EmailAddress[] = [
    { id: '1', email: 'info@store.com', label: 'info', isPrimary: true },
];

const defaultAddresses: Address[] = [
    {
        id: '1',
        street: 'شارع التحرير، المعادي',
        city: 'القاهرة',
        state: 'القاهرة',
        postalCode: '12345',
        country: 'مصر',
        isMainBranch: true,
    },
];

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
    const [general, setGeneral] = useState<GeneralSettings>(() => {
        const stored = localStorage.getItem('admin-settings');
        return stored ? JSON.parse(stored).state.general : defaultGeneral;
    });

    const [notifications, setNotifications] = useState<NotificationSettings>(() => {
        const stored = localStorage.getItem('admin-settings');
        return stored ? JSON.parse(stored).state.notifications : defaultNotifications;
    });

    const [socialMedia, setSocialMedia] = useState<SocialMediaLink[]>(() => {
        const stored = localStorage.getItem('admin-settings');
        return stored ? JSON.parse(stored).state.socialMedia : defaultSocialMedia;
    });

    const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>(() => {
        const stored = localStorage.getItem('admin-settings');
        return stored ? JSON.parse(stored).state.phoneNumbers : defaultPhoneNumbers;
    });

    const [emailAddresses, setEmailAddresses] = useState<EmailAddress[]>(() => {
        const stored = localStorage.getItem('admin-settings');
        return stored ? JSON.parse(stored).state.emailAddresses : defaultEmailAddresses;
    });

    const [addresses, setAddresses] = useState<Address[]>(() => {
        const stored = localStorage.getItem('admin-settings');
        return stored ? JSON.parse(stored).state.addresses : defaultAddresses;
    });

    const [businessHours, setBusinessHours] = useState<BusinessHours[]>(() => {
        const stored = localStorage.getItem('admin-settings');
        return stored ? JSON.parse(stored).state.businessHours : defaultBusinessHours;
    });

    // Save to localStorage whenever state changes
    useEffect(() => {
        const state = {
            general,
            notifications,
            socialMedia,
            phoneNumbers,
            emailAddresses,
            addresses,
            businessHours,
        };
        localStorage.setItem('admin-settings', JSON.stringify({ state, version: 0 }));
    }, [general, notifications, socialMedia, phoneNumbers, emailAddresses, addresses, businessHours]);

    const updateGeneral = (settings: Partial<GeneralSettings>) => {
        setGeneral(prev => ({ ...prev, ...settings }));
    };

    const updateNotifications = (settings: Partial<NotificationSettings>) => {
        setNotifications(prev => ({ ...prev, ...settings }));
    };

    const updateSocialMedia = (platform: string, updates: Partial<SocialMediaLink>) => {
        setSocialMedia(prev => prev.map(s => s.platform === platform ? { ...s, ...updates } : s));
    };

    const addPhoneNumber = (phone: Omit<PhoneNumber, 'id'>) => {
        setPhoneNumbers(prev => [...prev, { ...phone, id: Date.now().toString() }]);
    };

    const updatePhoneNumber = (id: string, updates: Partial<PhoneNumber>) => {
        setPhoneNumbers(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    };

    const deletePhoneNumber = (id: string) => {
        setPhoneNumbers(prev => prev.filter(p => p.id !== id));
    };

    const reorderPhoneNumbers = (newOrder: PhoneNumber[]) => {
        setPhoneNumbers(newOrder);
    };

    const addEmailAddress = (email: Omit<EmailAddress, 'id'>) => {
        setEmailAddresses(prev => [...prev, { ...email, id: Date.now().toString() }]);
    };

    const updateEmailAddress = (id: string, updates: Partial<EmailAddress>) => {
        setEmailAddresses(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
    };

    const deleteEmailAddress = (id: string) => {
        setEmailAddresses(prev => prev.filter(e => e.id !== id));
    };

    const setPrimaryEmail = (id: string) => {
        setEmailAddresses(prev => prev.map(e => ({ ...e, isPrimary: e.id === id })));
    };

    const addAddress = (address: Omit<Address, 'id'>) => {
        setAddresses(prev => [...prev, { ...address, id: Date.now().toString() }]);
    };

    const updateAddress = (id: string, updates: Partial<Address>) => {
        setAddresses(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
    };

    const deleteAddress = (id: string) => {
        setAddresses(prev => prev.filter(a => a.id !== id));
    };

    const setMainBranch = (id: string) => {
        setAddresses(prev => prev.map(a => ({ ...a, isMainBranch: a.id === id })));
    };

    const updateBusinessHours = (day: string, updates: Partial<BusinessHours>) => {
        setBusinessHours(prev => prev.map(h => h.day === day ? { ...h, ...updates } : h));
    };

    const value = {
        general,
        notifications,
        socialMedia,
        phoneNumbers,
        emailAddresses,
        addresses,
        businessHours,
        updateGeneral,
        updateNotifications,
        updateSocialMedia,
        addPhoneNumber,
        updatePhoneNumber,
        deletePhoneNumber,
        reorderPhoneNumbers,
        addEmailAddress,
        updateEmailAddress,
        deleteEmailAddress,
        setPrimaryEmail,
        addAddress,
        updateAddress,
        deleteAddress,
        setMainBranch,
        updateBusinessHours,
    };

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
}

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
}
