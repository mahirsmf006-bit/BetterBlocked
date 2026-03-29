import React, { createContext, useContext, useReducer, useCallback } from 'react';

const initialState = {
  // Opaque token from Apple's DeviceActivitySelectionView
  familyActivitySelection: null,

  // Duration & type from DurationScreen
  durationSeconds: null,
  sessionType: 'timed', // 'timed' | 'open' | 'scheduled'

  // Runtime
  isSessionActive: false,
  monitoringActivityName: null,

  // Authorization
  isAuthorized: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SELECTION':
      return { ...state, familyActivitySelection: action.payload };
    case 'SET_DURATION':
      return {
        ...state,
        durationSeconds: action.payload.seconds,
        sessionType: action.payload.sessionType ?? state.sessionType,
      };
    case 'START_SESSION':
      return {
        ...state,
        isSessionActive: true,
        monitoringActivityName: action.payload,
      };
    case 'END_SESSION':
      return {
        ...state,
        isSessionActive: false,
        monitoringActivityName: null,
      };
    case 'SET_AUTHORIZED':
      return { ...state, isAuthorized: action.payload };
    case 'RESET':
      return { ...initialState, isAuthorized: state.isAuthorized, familyActivitySelection: state.familyActivitySelection };
    default:
      return state;
  }
}

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const setFamilyActivitySelection = useCallback(
    (token) => dispatch({ type: 'SET_SELECTION', payload: token }),
    [],
  );

  const setDuration = useCallback(
    (seconds, sessionType) =>
      dispatch({ type: 'SET_DURATION', payload: { seconds, sessionType } }),
    [],
  );

  const startSession = useCallback(
    (activityName) => dispatch({ type: 'START_SESSION', payload: activityName }),
    [],
  );

  const endSession = useCallback(
    () => dispatch({ type: 'END_SESSION' }),
    [],
  );

  const setAuthorized = useCallback(
    (val) => dispatch({ type: 'SET_AUTHORIZED', payload: val }),
    [],
  );

  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  const value = {
    ...state,
    setFamilyActivitySelection,
    setDuration,
    startSession,
    endSession,
    setAuthorized,
    reset,
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within <SessionProvider>');
  return ctx;
}
