// Type definitions for history v4.4.1 (https://github.com/mjackson/history)
// by Brett Johnson <brett@periscopic.com>

declare namespace _History {

    // path utils
    type addLeadingSlash = (path: string) => string;
    type stripLeadingSlash = (path: string) => string;
    type stripPrefix = (path: string, prefix) => string;
    type parsePath = (path: string) => Location;
    type createPath = (location: {pathname: string, search: string, hash: string}) => string;


    interface History {
        length: number;
        location: Location;
        action: Action;

        listen(listener: LocationListener): () => void;
        block(prompt: string): () => void;
        block(prompt: LocationBlocker): () => void;
        push(path: string, state?: any): void;
        push(state: {pathname?: string, search?: string, hash?: string, state?: any}): void;
        replace(path: string, state?: any): void;
        replace(state: {pathname?: string, search?: string, hash?: string, state?: any}): void;

        go(delta: number): void;
        goBack(): void;
        goForward(): void;
    }

    interface HistoryOptions  {
        getUserConfirmation?: (message: string, callback: (result: boolean) => void) => void;
    }

    interface Location {
        pathname: Pathname;
        search: Search;
        query: Query;
        state?: LocationState;
        key?: LocationKey;
    }

    interface LocationDescriptorObject {
        pathname?: Pathname;
        search?: Search;
        query?: Query;
        state?: LocationState;
    }

    type Action = 'PUSH' | 'REPLACE' | 'POP';
    type LocationBlocker = (location: Location, action: Action) => string;
    type LocationDescriptor = LocationDescriptorObject | Path;
    type LocationKey = string;
    type LocationListener = (location: Location, action: Action) => void;
    type LocationState = Object;
    type Path = string // Pathname + QueryString;
    type Pathname = string;
    type Query = Object;
    type Search = string;
    type Href = string;


    // browser history
    interface BrowserHistoryOptions extends HistoryOptions {
        basename?: string;
        forceRefresh?: boolean;
        keyLength?: number;
    }

    interface BrowserHistory extends History {}

    type CreateBrowserHistory = (options?: BrowserHistoryOptions) => BrowserHistory;


    // memory history
    interface MemoryHistoryOptions extends HistoryOptions {
        initialEntries?: string[];
        initialIndex?: number;
        keyLength?: number;
    }

    interface MemoryHistory extends History {
        canGo(delta: number): boolean;
    }

    type CreateMemoryHistory = (options?: MemoryHistoryOptions) => MemoryHistory;

    // hash history
    interface HashHistoryOptions extends HistoryOptions {
        basename?: string;
        hashType?: 'slash' | 'noslash' | 'hashbang';
    }

    interface HashHistory extends History {}

    type CreateHashHistory = (options?: HashHistoryOptions) => HashHistory;
}


declare module 'history/PathUtils' {
    import _addLeadingSlash = _History.addLeadingSlash;
    var addLeadingSlash: _addLeadingSlash;

    import _stripLeadingSlash = _History.stripLeadingSlash;
    var stripLeadingSlash: _stripLeadingSlash;

    import _stripPrefix = _History.stripPrefix;
    var stripPrefix: _stripPrefix;

    import _parsePath = _History.parsePath;
    var parsePath: _parsePath;

    import _createPath = _History.createPath;
    var createPath: _createPath;

    export {
        addLeadingSlash,
        stripLeadingSlash,
        stripPrefix,
        parsePath,
        createPath
    };
}

declare module 'history' {
    import History = _History.History;
    import HistoryOptions = _History.HistoryOptions;
    import Location = _History.Location;
    import LocationDescriptorObject = _History.LocationDescriptorObject;
    import Action = _History.Action;
    import LocationBlocker = _History.LocationBlocker;
    import LocationDescriptor = _History.LocationDescriptor;
    import LocationListener = _History.LocationListener;
    import LocationState = _History.LocationState;
    import Path = _History.Path;
    import Pathname = _History.Pathname;
    import Query = _History.Query;
    import Search = _History.Search;
    import Href = _History.Href;

    export {
        History,
        HistoryOptions,
        Location,
        LocationDescriptorObject,
        Action,
        LocationBlocker,
        LocationDescriptor,
        LocationListener,
        LocationState,
        Path,
        Pathname,
        Query,
        Search,
        Href
    };
}


declare module 'history/createBrowserHistory' {
    import CreateBrowserHistory = _History.CreateBrowserHistory;
    import BrowserHistory = _History.BrowserHistory;
    import BrowserHistoryOptions = _History.BrowserHistoryOptions;

    var createBrowserHistory: CreateBrowserHistory;
    export default createBrowserHistory;

    export {
        BrowserHistory,
        BrowserHistoryOptions
    };
}

declare module 'history/createMemoryHistory' {
    import CreateMemoryHistory = _History.CreateMemoryHistory;
    import MemoryHistory = _History.MemoryHistory;
    import MemoryHistoryOptions = _History.MemoryHistoryOptions;

    var createMemoryHistory: CreateMemoryHistory;
    export default createMemoryHistory;

    export {
        MemoryHistory,
        MemoryHistoryOptions
    };
}

declare module 'history/createHashHistory' {
    import CreateHashHistory = _History.CreateHashHistory;
    import HashHistory = _History.HashHistory;
    import HashHistoryOptions = _History.HashHistoryOptions;

    var createHashHistory: CreateHashHistory;
    export default createHashHistory;

    export {
        HashHistory,
        HashHistoryOptions
    };
}


// export { default as createHistory } from "./lib/createBrowserHistory";
// export { default as createHashHistory } from "./lib/createHashHistory";
// export { default as createMemoryHistory } from "./lib/createMemoryHistory";
// export { default as createLocation } from "./lib/createLocation";
// export { default as useBasename } from "./lib/useBasename";
// export { default as useBeforeUnload } from "./lib/useBeforeUnload";
// export { default as useQueries } from "./lib/useQueries";
// import * as Actions from "./lib/actions";
// export { Actions };
