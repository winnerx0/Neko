import React, { createContext, useContext } from 'react';

import type { ServiceContainer } from '../core/di';

const ServiceContext = createContext<ServiceContainer | null>(null);

export interface ServiceProviderProps {
  readonly container: ServiceContainer;
  readonly children: React.ReactNode;
}

export function ServiceProvider({ container, children }: ServiceProviderProps) {
  return (
    <ServiceContext.Provider value={container}>
      {children}
    </ServiceContext.Provider>
  );
}

export function useServices(): ServiceContainer {
  const ctx = useContext(ServiceContext);
  if (!ctx) {
    throw new Error('useServices must be used within ServiceProvider');
  }
  return ctx;
}
