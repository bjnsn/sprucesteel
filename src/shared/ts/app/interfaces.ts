export interface IRawData {
	clients: IClient[];
}

type PrismicStructuredText = { type: string; text: string; spans: any[] }[];

interface IPrismicImage {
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

export interface IHomePageData {
	leadimage: IPrismicSlide;
}
