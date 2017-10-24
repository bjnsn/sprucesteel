export interface IRawData {
	clients: IClient[];
}

export interface IQuote {
	text: string;
	attribution: string;
}

export interface IProject {
	name: string;
	caption?: string;
	gallery: string[];
}

export interface IClient {
	id: string;
	shortName: string;
	name: string;
	directory: string;
	highlight: string;
	projects: IProject[];
	quote?: IQuote;
}
