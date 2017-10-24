interface ILandingData {
	leadImage: string;
}

interface IQuote {
	text: string;
	attribution: string;
}

interface IProject {
	name: string;
	gallery: string[];
}

interface IClientData {
	id: string;
	shortName: string;
	name: string;
	directory: string;
	highlight: string;
	quote?: IQuote;
	projects: IProject[];
}

export interface ISiteData {
	landing: ILandingData;
	clients: IClientData[];
}
