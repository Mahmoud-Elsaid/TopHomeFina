// services/footer.service.ts
import apiClient from '@/lib/api-client';

export interface FooterLink {
    title: string;
    url: string;
    order: number;
}

export interface ContactInfo {
    phone: string;
    secondaryPhone?: string;
    email: string;
    secondaryEmail?: string;
    address: string;
    city?: string;
    country?: string;
    whatsAppNumber?: string;
    whatsAppMessage?: string;
    workingHoursWeekdays?: string;
    workingHoursFriday?: string;
    contactPageTitle?: string;
    contactPageSubtitle?: string;
    formSectionTitle?: string;
    formSectionSubtitle?: string;
    whatsAppCtaTitle?: string;
    whatsAppCtaSubtitle?: string;
    whatsAppCtaFeatures?: string;
}

export interface AboutUsSection {
    title: string;
    description: string;
    mission: string;
    vision: string;
    values: string[];
}

export interface PolicySection {
    title: string;
    content: string;
}

export interface PolicyData {
    title: string;
    introduction: string;
    sections: PolicySection[];
}

export interface FooterData {
    id?: string | number;
    logoUrl?: string;
    companyName: string;
    description: string;
    companyLinks: FooterLink[];
    supportLinks: FooterLink[];
    contact: ContactInfo;
    aboutUs: AboutUsSection;
    privacyPolicy?: PolicyData;
    termsOfService?: PolicyData;
    returnsPolicy?: PolicyData;
}

export const footerService = {
    /**
     * Get footer data
     */
    async getFooter(): Promise<FooterData> {
        const response = await apiClient.get<FooterData>('footer');
        return response.data;
    },
};
