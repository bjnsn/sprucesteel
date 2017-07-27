import { registerNavRoutes } from '../nav/state';

const routesRegistryArray = [registerNavRoutes];

const registerRoutes = function(router) {
	routesRegistryArray.forEach(register => register(router));
};

export default registerRoutes;
