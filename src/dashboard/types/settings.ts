export interface FooterLinkDto {
    title: string;
    url: string;
    order: number;
}

export interface ContactInfoDto {
    address: string;
    phone: string;
    email: string;
}

export interface AboutUsSectionDto {
    title: string;
    description: string;
    mission: string;
    vision: string;
    values: string[];
}

export interface FooterDto {
    id?: string;
    logoUrl?: string;
    companyName: string;
    description: string;
    companyLinks: FooterLinkDto[];
    supportLinks: FooterLinkDto[];
    contact: ContactInfoDto;
    aboutUs: AboutUsSectionDto;
}
