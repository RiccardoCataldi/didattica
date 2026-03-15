'use client'
import React, { createContext, useContext } from 'react';

type PublicRuntimeEnv = {
  DIDATTICA_API: string;
  // Add other variables here
};

type ConfigContextType = {
  publicRuntimeEnv: PublicRuntimeEnv;
};

const ConfigContext = createContext<ConfigContextType | null>(null);

export const ConfigProvider: React.FC<{
  children: React.ReactNode;
  publicRuntimeEnv: PublicRuntimeEnv;
}> = ({ children, publicRuntimeEnv }) => {
  return (
    <ConfigContext.Provider value={{ publicRuntimeEnv }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = (): ConfigContextType => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};
