import {
	IClient,
	IHomePageData,
	IServicesPageData,
	ICompanyPageData
} from './app/interfaces';

export interface ISiteData {
	homepage: IHomePageData;
	companypage: ICompanyPageData;
	servicespage: IServicesPageData;
	clients: IClient[];
}
