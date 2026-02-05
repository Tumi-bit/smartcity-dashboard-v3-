import React, { useState } from "react";
import "./App.scss";
import MapLayer from "./components/MapLayer.tsx";
import LayerControl from "./components/LayerControl.tsx";

const App: React.FC = () => {
  const [activeLayers, setActiveLayers] = useState<string[]>([]);
  return (
    <div className="app">
      <MapLayer activeLayers={activeLayers} />
      <LayerControl
        activeLayers={activeLayers}
        setActiveLayers={setActiveLayers}
      />
    </div>
  );
};

export default App;
