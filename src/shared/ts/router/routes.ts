import StatelessRouterSetup from './redux/StatelessRouterSetup';
import { IAppState } from '../app/state';
import { registerNavRoutes } from '../nav/state';

const routesRegistryArray = [
	registerNavRoutes
];

let theRouter: StatelessRouterSetup<IAppState>;

const registerRoutes = function(router: StatelessRouterSetup<IAppState>) {
	theRouter = router;
	routesRegistryArray.forEach(register => register(router));
};

export function getRouter() {
	return theRouter;
}

export default registerRoutes;
