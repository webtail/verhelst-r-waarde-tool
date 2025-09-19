import React, { useState, useEffect } from 'react';
import { Calculator, Plus, Trash2 } from 'lucide-react';

interface InsulationMaterial {
  name: string;
  lambda: number; // W/(m·K)
  category: string;
}

interface InsulationLayer {
  id: string;
  material: string;
  thickness: number; // in mm
}

const materials: InsulationMaterial[] = [
  { name: 'Glaswol', lambda: 0.035, category: 'Minerale wol' },
  { name: 'Steenwol', lambda: 0.037, category: 'Minerale wol' },
  { name: 'EPS (Piepschuim)', lambda: 0.036, category: 'Kunststof' },
  { name: 'XPS', lambda: 0.029, category: 'Kunststof' },
  { name: 'PUR/PIR', lambda: 0.023, category: 'Kunststof' },
  { name: 'Houtwolcement', lambda: 0.09, category: 'Natuurlijk' },
  { name: 'Cellulose', lambda: 0.040, category: 'Natuurlijk' },
  { name: 'Perliet', lambda: 0.050, category: 'Mineraal' },
  { name: 'Vermiculiet', lambda: 0.065, category: 'Mineraal' },
];

function App() {
  const [comparisonThickness, setComparisonThickness] = useState(100);
  const [activeMaterials, setActiveMaterials] = useState<Set<string>>(new Set(['Glaswol']));
  const [comparisonMode, setComparisonMode] = useState(true);

  const toggleMaterial = (materialName: string) => {
    const newActiveMaterials = new Set(activeMaterials);
    if (newActiveMaterials.has(materialName)) {
      newActiveMaterials.delete(materialName);
    } else {
      newActiveMaterials.add(materialName);
    }
    setActiveMaterials(newActiveMaterials);
  };

  const calculateRValue = (layer: InsulationLayer): number => {
    const material = materials.find(m => m.name === layer.material);
    const lambda = material?.lambda || 0.035;
    
    return (layer.thickness / 1000) / lambda; // thickness in meters / lambda
  };

  // Get active materials for comparison
  const comparisonLayers = Array.from(activeMaterials).map((materialName, index) => ({
    id: `comp-${index}`,
    material: materialName,
    thickness: comparisonThickness
  }));

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-lg border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Calculator className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">R-waarde & U-waarde Calculator</h1>
            <p className="text-sm text-gray-600">Isolatie waarde berekening</p>
          </div>
        </div>
      </div>

      {/* Layers */}
      <div className="space-y-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {comparisonMode ? 'Materialen vergelijken' : 'Isolatie lagen'}
          </h2>
        </div>

        {comparisonMode ? (
          // Comparison mode: Show material selection and thickness input
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dikte voor vergelijking (mm)
              </label>
              <input
                type="number"
                value={comparisonThickness}
                onChange={(e) => setComparisonThickness(parseInt(e.target.value) || 100)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="1"
                step="1"
                placeholder="100"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {materials.map((material) => (
                <div key={material.name} className="flex flex-col items-center gap-1 p-1 sm:p-2 bg-gray-50 rounded-lg border border-gray-200">
                  <button
                    onClick={() => toggleMaterial(material.name)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                      activeMaterials.has(material.name) ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        activeMaterials.has(material.name) ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <div className="text-center">
                    <div className="font-medium text-gray-900 text-xs">{material.name}</div>
                    <div className="text-xs text-gray-500 hidden sm:block">{material.category}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          // Single mode: Show layer configuration
          layers.map((layer, index) => (
            <div key={layer.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900">Laag {index + 1}</h3>
                {layers.length > 1 && (
                  <button
                    onClick={() => removeLayer(layer.id)}
                    className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Materiaal
                  </label>
                  <select
                    value={layer.material}
                    onChange={(e) => updateLayer(layer.id, 'material', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {materials.map(material => (
                      <option key={material.name} value={material.name}>
                        {material.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dikte (mm)
                  </label>
                  <input
                    type="number"
                    value={layer.thickness}
                    onChange={(e) => updateLayer(layer.id, 'thickness', parseInt(e.target.value) || 0)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="1"
                    step="1"
                  />
                </div>
                
                {layer.material === 'Andere' && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Aangepaste λ-waarde (W/mK)
                    </label>
                    <input
                      type="number"
                      value={layer.customLambda || ''}
                      onChange={(e) => updateLayer(layer.id, 'customLambda', parseFloat(e.target.value) || undefined)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min="0.001"
                      step="0.001"
                      placeholder="0.035"
                    />
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {!comparisonMode && (
          <button
            onClick={addLayer}
            className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Laag toevoegen
          </button>
        )}
      </div>

      {/* Results */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-lg mb-4">
        <h2 className="text-xl font-bold mb-4">
          {comparisonMode ? 'Materiaal vergelijking' : 'Resultaten'}
        </h2>
        {comparisonMode ? (
          // Comparison results
          <div className="space-y-3">
            {comparisonLayers.length === 0 ? (
              <div className="text-blue-100 text-center py-4">
                Selecteer materialen om te vergelijken
              </div>
            ) : (
              comparisonLayers
                .sort((a, b) => calculateRValue(b) - calculateRValue(a))
                .map((layer, index) => (
                  <div key={layer.material} className="bg-white/10 backdrop-blur-sm p-4 rounded-lg flex justify-between items-center">
                    <div>
                      <div className="font-medium">
                        {index === 0 && '🏆 '}{layer.material}
                      </div>
                      <div className="text-blue-100 text-sm">bij {comparisonThickness}mm dikte</div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <div className="text-lg font-bold">{calculateRValue(layer).toFixed(3)}</div>
                          <div className="text-blue-100 text-xs">R-waarde</div>
                        </div>
                        <div className="w-px h-8 bg-white/30"></div>
                        <div className="text-center">
                          <div className="text-lg font-bold">{(1 / calculateRValue(layer)).toFixed(3)}</div>
                          <div className="text-blue-100 text-xs">U-waarde</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
            )}
          </div>
        ) : (
          // Single mode results
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg">
              <div className="text-blue-100 text-sm font-medium">
                Totale R-waarde
              </div>
              <div className="text-2xl font-bold">{totalRValue.toFixed(3)}</div>
              <div className="text-blue-100 text-xs">m²K/W</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg">
              <div className="text-blue-100 text-sm font-medium">U-waarde</div>
              <div className="text-2xl font-bold">{uValue.toFixed(3)}</div>
              <div className="text-blue-100 text-xs">W/m²K</div>
            </div>
          </div>
        )}
        
        {!comparisonMode && (
          <div className="mt-4 p-3 bg-white/10 rounded-lg">
            <div className="text-sm font-medium text-blue-100 mb-1">Prestatie-indicatie</div>
            <div className="text-sm">
              {totalRValue >= 6 ? (
                <span className="text-green-200">✓ Uitstekende isolatie (Passiefhuis niveau)</span>
              ) : totalRValue >= 4.5 ? (
                <span className="text-green-300">✓ Zeer goede isolatie</span>
              ) : totalRValue >= 3.5 ? (
                <span className="text-yellow-200">◑ Goede isolatie</span>
              ) : totalRValue >= 2.5 ? (
                <span className="text-orange-200">◐ Redelijke isolatie</span>
              ) : (
                <span className="text-red-200">⚠ Matige isolatie</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="mb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <ul className="text-sm text-gray-700 space-y-1">
          <li>• <strong>R-waarde</strong>: Thermische weerstand (m²K/W) - hoger is beter</li>
          <li>• <strong>U-waarde</strong>: Warmtegeleidingscoëfficiënt (W/m²K) - lager is beter</li>
        </ul>
      </div>

    </div>
  );
}

export default App;