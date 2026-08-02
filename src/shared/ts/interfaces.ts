import {
	IClient,
	IHomePageData,
	IServicesPageData,
	ICompanyPageData,
	IHeader,
	IFooter,
} from './app/interfaces';

export interface ISiteData {
	homepage: IHomePageData;
	companypage: ICompanyPageData;
	servicespage: IServicesPageData;
	clients: IClient[];
	header: IHeader;
	footer: IFooter;
}
