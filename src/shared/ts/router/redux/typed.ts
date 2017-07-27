import {createStore} from 'redux';


// catch-all action for anything not handled by a specific reducer
export type OtherAction = { type: '' };
export const OtherAction : OtherAction = { type: '' };

export interface IReducer <S, A>{
  (state: S, action: A): S;
}


export function composeReducers<S, A1, A2>(reducer1: IReducer<S, A1>, reducer2: IReducer<S, A2>): IReducer<S, A1|A2> {
  return function(state: S, action: A1|A2) {
    return reducer2(
      reducer1(
        state,
        action as any as A1,
      ),
      action as any as A2
    );
  }
}

export function createTypedStore<S, A>(reducer:IReducer<S, A>, preloadedState?: S, enhancer?: any ) {
  const {
    dispatch,
    getState,
    replaceReducer,
    subscribe
  } = createStore(reducer, preloadedState, enhancer);

  return {
    getState,
    subscribe,
    replaceReducer,
    dispatch: dispatch as {(a: A): A}
  }
}
