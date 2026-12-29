import { createContext, useContext, useState } from "react";

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [location, setLocation] = useState(null);

  return (
    <LocationContext.Provider value={{ location, setLocation }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useObserverLocation() {
  const context = useContext(LocationContext);

  if (!context) {
    throw new Error("LocationProvider가 필요합니다.");
  }

  return context;
}
