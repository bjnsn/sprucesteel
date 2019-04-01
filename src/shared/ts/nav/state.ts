import RouteConfig from '../router/redux/RouteConfig';
import { OtherAction } from '../router/redux/typed';
import _ = require('lodash');

export enum Section {
	home,
	our_company,
	what_we_do,
	clients
}

/** the form of the state **/
export interface NavState {
	section: Section;
	clientId?: string;
	store?: any;
}

/** The action types applicable to this state **/
export type SET = 'NAV/SET';
export const SET: SET = 'NAV/SET';
export type SetAction = {
	type: SET;
	val: NavState;
};

// union of applicable action types
export type NavStateAction = OtherAction | SetAction;

export const DEFAULTS = { section: Section.home, clientId: null };

/** Redux Reducer that updates state based on action. NOTE: this must be a PURE function with no mutations to state.**/
export const nav = (
	state: NavState = null,
	action: NavStateAction = OtherAction
) => {
	state = state || DEFAULTS;

	switch (action.type) {
		case SET:
			return { ...state, ...action.val };
		default:
			return state;
	}
};

const clientsSubConfig = new RouteConfig<{nav: NavState}, NavState>(DEFAULTS, {reducerKey: 'nav'})
	.addStringLayer('clientId');

// add route configuration for nav
export const registerNavRoutes = function(router) {
	router.addConfig(
		new RouteConfig<{ nav: NavState }, NavState>(DEFAULTS, {
			reducerKey: 'nav'
		}).addEnumStringLayer(Section, 'section')
		.addBrancher((lastLayerVal: Section) => {
			switch(lastLayerVal) {
				case Section.clients:
					return clientsSubConfig;
				default:
					return null;
			}
		})
	);
};
