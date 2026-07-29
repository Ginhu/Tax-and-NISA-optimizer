import { createContext, useContext, useReducer } from 'react';

const initialState = {
  gross: 6000000,
  marital: 'single',
  dependents: 0,
  empType: 'employee',
  furusatoDonation: 0,
  nisaMonthly: 50000,
  nisaReturn: 5.0,
  nisaYears: 10,
  nisaSell: 0,
  lang: 'jp',
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'SET_LANG':
      return { ...state, lang: action.lang };
    default:
      return state;
  }
}

const CalculatorContext = createContext(null);

export function CalculatorProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <CalculatorContext.Provider value={{ state, dispatch }}>
      {children}
    </CalculatorContext.Provider>
  );
}

export function useCalculator() {
  const ctx = useContext(CalculatorContext);
  if (!ctx) throw new Error('useCalculator must be used inside CalculatorProvider');
  return ctx;
}
