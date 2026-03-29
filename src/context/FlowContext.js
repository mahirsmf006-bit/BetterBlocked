import React, { createContext, useContext, useState } from 'react';

const FlowContext = createContext({ currentStage: 0, setStage: () => {} });

export function FlowProvider({ children }) {
  const [currentStage, setStage] = useState(0);

  return (
    <FlowContext.Provider value={{ currentStage, setStage }}>
      {children}
    </FlowContext.Provider>
  );
}

export function useFlow() {
  return useContext(FlowContext);
}

export default FlowContext;
