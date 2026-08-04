export interface IRawData {
	clients: IClient[];
}

export type PrismicStructuredText = {
	type: string;
	text: string;
	spans: any[];
}[];

export interface IPrismicImage {
	url: string;
	alt?: string;
	copyright?: string;
	dimensions: { width: number; height: number };
}

export interface IPrismicSlide extends IPrismicImage {
	medium: IPrismicImage;
	small: IPrismicImage;
	tiny: IPrismicImage;
}

export interface IQuote {
	text: PrismicStructuredText;
	attribution: PrismicStructuredText;
}

export interface IProject {
	name: PrismicStructuredText;
	caption?: PrismicStructuredText;
	gallery: IPrismicSlide[];
}

export interface IClient {
	id: string;
	includeInClientsPage: boolean;
	shortName: PrismicStructuredText;
	name: PrismicStructuredText;
	highlight: IPrismicSlide;
	projects: IProject[];
	quote?: IQuote;
}

export interface IPerson {
	name: PrismicStructuredText;
	position: PrismicStructuredText;
	copy: PrismicStructuredText;
	contact: PrismicStructuredText;
	image: IPrismicImage;
}

export interface ICompanyPageData {
	description: PrismicStructuredText;
	people: IPerson[];
	background: PrismicStructuredText;
}

export interface IService {
	title: string;
	description: PrismicStructuredText;
}

export interface IServicesPageData {
	services: IService[];
}

export interface IHomePageData {
	leadimage: IPrismicSlide;
	hook: string;
	teaser: string;
}

export interface IHeader {
	description: string;
}

export interface IFooter {
	copyright: string;
}
