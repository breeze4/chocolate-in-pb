import React, { createContext, useContext, useEffect, useState } from 'react';
import { Observable } from 'rxjs';

// This context will hold the Angular services
const AppCoreContext = createContext<any>(null);

// Custom hook to consume an observable
function useObservable<T>(observable: Observable<T>, initialValue: T): T {
  const [value, setValue] = useState<T>(initialValue);

  useEffect(() => {
    const subscription = observable.subscribe(setValue);
    return () => subscription.unsubscribe();
  }, [observable]);

  return value;
}

// Provider component
export const AppCoreProvider = ({ children, services }: { children: React.ReactNode; services: any }) => {
  return (
    <AppCoreContext.Provider value={services}>
      {children}
    </AppCoreContext.Provider>
  );
};

// Custom hook for React components to access the state service
export const useSharedState = () => {
  const { stateService } = useContext(AppCoreContext);

  return {
    // Expose selectors as hooks
    useIsLoading: () => useObservable(stateService.selectIsLoading(), false),
    useCurrentUser: () => {
      const state = useObservable(stateService.getState(), { currentUser: null, isLoading: false });
      return state.currentUser;
    },
    // Expose mutators directly
    setCurrentUser: stateService.setCurrentUser.bind(stateService),
    setLoading: stateService.setLoading.bind(stateService)
  };
};

// Custom hook for React components to access the router bridge service
export const useRouterBridge = () => {
  const { routerBridgeService } = useContext(AppCoreContext);

  return {
    useRoute: () => useObservable(routerBridgeService.route$, { url: '', params: {}, queryParams: {} }),
    navigate: routerBridgeService.navigate.bind(routerBridgeService)
  };
};

// Custom hook for React components to access the UI service
export const useUi = () => {
  const { uiService } = useContext(AppCoreContext);

  return {
    showToast: uiService.showToast.bind(uiService)
  };
};