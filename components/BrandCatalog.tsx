
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { BRANDS, MOCK_DATABASE } from '../services/geminiService';
import { Brand, MotorcycleSpecs } from '../types';

interface BrandCatalogProps {
  onAddToCompare: (bike: MotorcycleSpecs) => void;
}

const LICENSE_INFO: Record<string, { color: string; text: string; long: string }> = {
  'A1': { color: 'bg-emerald-500', text: 'Max 125cc / 15HP', long: 'Suitable for 16-17+ years' },
  'A2': { color: 'bg-amber-500', text: 'Max 47HP / 35kW', long: 'Suitable for 18-19+ years' },
  'A': { color: 'bg-blue-600', text: 'Unrestricted Power', long: 'Full Category A License' }
};

const CATEGORIES = [
  { id: 'scooter', label: 'Scooter', icon: 'fa-moped' },
  { id: 'naked', label: 'Naked', icon: 'fa-user-ninja' },
  { id: 'adventure', label: 'Adventure', icon: 'fa-mountain' },
  { id: 'superbike', label: 'Superbike', icon: 'fa-gauge-high' },
  { id: 'cruiser', label: 'Cruiser', icon: 'fa-couch' },
  { id: 'touring', label: 'Touring', icon: 'fa-map-location-dot' },
  { id: 'cafe racer', label: 'Cafe Racer', icon: 'fa-mug-hot' },
  { id: 'scrambler', label: 'Scrambler', icon: 'fa-hill-rockslide' },
];

export const BrandCatalog: React.FC<BrandCatalogProps> = ({ onAddToCompare }) => {
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [selectedLicense, setSelectedLicense] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [brandSearch, setBrandSearch] = useState('');
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [detailModal, setDetailModal] = useState<MotorcycleSpecs | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCategoryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleCategory = (catId: string) => {
    setSelectedCategories(prev => 
      prev.includes(catId) 
        ? prev.filter(c => c !== catId) 
        : [...prev, catId]
    );
  };

  const filteredBrands = useMemo(() => {
    return BRANDS.filter(brand => 
      brand.name.toLowerCase().includes(brandSearch.toLowerCase())
    );
  }, [brandSearch]);

  const filteredBikes = useMemo(() => {
    return MOCK_DATABASE.filter(bike => {
      const brandMatch = selectedBrand ? bike.brand === selectedBrand : true;
      const licenseMatch = selectedLicense ? bike.license_class === selectedLicense : true;
      const categoryMatch = selectedCategories.length > 0 
        ? selectedCategories.some(cat => bike.category.toLowerCase().includes(cat.toLowerCase()))
        : true;
      return brandMatch && licenseMatch && categoryMatch;
    });
  }, [selectedBrand, selectedLicense, selectedCategories]);

  return (
    <div className="mt-8">
      {/* Search and Filters Header */}
      <div className="flex flex-col gap-6 mb-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1">
             {/* Category Multi-select Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                className={`flex items-center gap-3 px-5 py-3 rounded-2xl border transition-all ${
                  selectedCategories.length > 0 
                  ? 'bg-blue-600/10 border-blue-500 text-blue-400' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <i className="fas fa-filter text-xs"></i>
                <span className="text-sm font-bold">
                  {selectedCategories.length === 0 
                    ? 'All Body Styles' 
                    : `${selectedCategories.length} Style${selectedCategories.length > 1 ? 's' : ''}`
                  }
                </span>
                <i className={`fas fa-chevron-down text-[10px] transition-transform ${isCategoryOpen ? 'rotate-180' : ''}`}></i>
              </button>

              {isCategoryOpen && (
                <div className="absolute top-full left-0 mt-2 w-64 glass border-slate-700/50 rounded-2xl shadow-2xl z-50 p-2 overflow-hidden">
                  <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => toggleCategory(cat.id)}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 transition-colors group text-left"
                      >
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
                          selectedCategories.includes(cat.id) 
                          ? 'bg-blue-600 border-blue-500' 
                          : 'bg-slate-900 border-slate-700 group-hover:border-slate-500'
                        }`}>
                          {selectedCategories.includes(cat.id) && <i className="fas fa-check text-[10px] text-white"></i>}
                        </div>
                        <i className={`fas ${cat.icon} text-slate-500 group-hover:text-slate-300 w-4 text-center`}></i>
                        <span className={`text-sm font-medium ${selectedCategories.includes(cat.id) ? 'text-white' : 'text-slate-400'}`}>
                          {cat.label}
                        </span>
                      </button>
                    ))}
                  </div>
                  {selectedCategories.length > 0 && (
                    <div className="p-2 border-t border-slate-800 mt-2">
                      <button 
                        onClick={() => setSelectedCategories([])}
                        className="w-full py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
                      >
                        Clear All
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Brand Search Input */}
            <div className="relative flex-1 max-w-sm">
              <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i>
              <input 
                type="text" 
                placeholder="Filter brands..." 
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-2xl text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          <div className="hidden lg:block text-right">
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em] block">Database Status</span>
            <span className="text-xs font-bold text-slate-300">Synchronized with 2025 Global Specs</span>
          </div>
        </div>

        {/* Brand Scroller (Snap Horizontal) */}
        <div className="relative group">
          <div className="flex overflow-x-auto pb-4 gap-4 no-scrollbar select-none snap-x">
            {filteredBrands.length > 0 ? (
              filteredBrands.map(brand => (
                <button
                  key={brand.name}
                  onClick={() => setSelectedBrand(selectedBrand === brand.name ? null : brand.name)}
                  className={`flex-shrink-0 snap-start w-32 md:w-40 p-4 rounded-2xl transition-all border flex flex-col items-center gap-3 ${
                    selectedBrand === brand.name 
                      ? 'bg-blue-600 border-blue-400 shadow-lg shadow-blue-500/20' 
                      : 'bg-slate-800/40 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
                    selectedBrand === brand.name ? 'bg-white text-blue-600' : 'bg-slate-700 text-slate-300'
                  }`}>
                    <i className={brand.logo}></i>
                  </div>
                  <div className="text-center">
                    <span className={`block font-bold text-xs truncate w-full ${selectedBrand === brand.name ? 'text-white' : 'text-slate-300'}`}>
                      {brand.name}
                    </span>
                    <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">
                      {brand.origin}
                    </span>
                  </div>
                </button>
              ))
            ) : (
              <div className="w-full py-6 text-center text-slate-600 text-sm italic glass rounded-2xl">No brands matching "{brandSearch}"</div>
            )}
          </div>
          <div className="absolute right-0 top-0 bottom-4 w-12 bg-gradient-to-l from-slate-950 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      </div>

      {/* Primary Filtering - License Class */}
      <div className="mb-12">
        <h3 className="text-[10px] font-bold uppercase text-slate-500 tracking-[0.2em] mb-4 text-center">Required License Category</h3>
        <div className="flex flex-wrap justify-center gap-3">
          {Object.entries(LICENSE_INFO).map(([key, info]) => (
            <button
              key={key}
              onClick={() => setSelectedLicense(selectedLicense === key ? null : key)}
              className={`group relative flex flex-col items-start px-6 py-3 rounded-2xl border transition-all ${
                selectedLicense === key 
                  ? 'bg-slate-800 border-blue-500 ring-2 ring-blue-500/20 shadow-xl' 
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`px-2 py-0.5 rounded text-xs font-black text-white ${info.color}`}>
                  {key}
                </span>
                <span className="text-sm font-bold text-slate-300">{info.text}</span>
              </div>
              <span className="text-[9px] text-slate-500 mt-1 uppercase tracking-tight font-medium">{info.long}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <i className="fas fa-layer-group text-blue-500"></i>
            {selectedBrand || 'Showroom'}
            {(selectedLicense || selectedCategories.length > 0) && (
              <span className="text-slate-500 text-sm font-normal">
                Filtered: {[
                  selectedLicense, 
                  selectedCategories.length > 0 ? `${selectedCategories.length} Style(s)` : null
                ].filter(Boolean).join(' • ')}
              </span>
            )}
          </h2>
          {(selectedBrand || selectedLicense || selectedCategories.length > 0) && (
            <button 
              onClick={() => {
                setSelectedBrand(null);
                setSelectedLicense(null);
                setSelectedCategories([]);
              }}
              className="text-blue-500 hover:text-blue-400 transition-colors text-[10px] font-bold uppercase tracking-widest bg-blue-500/10 px-4 py-2 rounded-full border border-blue-500/20"
            >
              Reset all filters
            </button>
          )}
        </div>

        {filteredBikes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBikes.map(bike => (
              <div key={`${bike.brand}-${bike.model}`} className="glass rounded-3xl overflow-hidden hover:shadow-2xl hover:shadow-blue-500/10 transition-all border border-slate-700/50 group">
                <div className="relative h-48 overflow-hidden bg-slate-800">
                  <img 
                    src={bike.image_url || "https://images.unsplash.com/photo-1558981403-c5f91dbbe980?q=80&w=800&auto=format&fit=crop"} 
                    alt={bike.model}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    <div className="bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-widest border border-white/10 w-fit">
                      {bike.category}
                    </div>
                    <div className={`${LICENSE_INFO[bike.license_class]?.color || 'bg-slate-500'} px-3 py-1 rounded-full text-[10px] font-black text-white border border-white/10 w-fit`}>
                      {bike.license_class}
                    </div>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest leading-none mb-1">{bike.brand}</p>
                      <h3 className="text-2xl font-bold text-white">{bike.model}</h3>
                    </div>
                    <div className="bg-slate-700/50 px-2 py-0.5 rounded-lg text-xs font-bold text-slate-300">
                      {bike.year}
                    </div>
                  </div>
                  <p className="text-slate-400 text-sm mb-6 line-clamp-2">{bike.description}</p>
                  
                  <div className="flex items-center gap-4 text-xs font-bold text-slate-300 mb-6">
                    <div className="flex items-center gap-1">
                      <i className="fas fa-bolt text-yellow-500"></i>
                      {bike.power_hp} HP
                    </div>
                    <div className="flex items-center gap-1">
                      <i className="fas fa-weight-hanging text-blue-400"></i>
                      {bike.wet_weight_kg} kg
                    </div>
                    <div className="flex items-center gap-1">
                      <i className="fas fa-tag text-green-500"></i>
                      ${bike.estimated_price_usd.toLocaleString()}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setDetailModal(bike)}
                      className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-2xl transition-all"
                    >
                      Details
                    </button>
                    <button 
                      onClick={() => onAddToCompare(bike)}
                      className="w-12 h-12 flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white rounded-2xl transition-all"
                    >
                      <i className="fas fa-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 glass rounded-[2.5rem] border-dashed border-2 border-slate-700">
            <i className="fas fa-motorcycle text-4xl text-slate-700 mb-4 opacity-50"></i>
            <h3 className="text-xl font-bold text-slate-500">No matching motorcycles</h3>
            <p className="text-slate-600 text-sm mt-2 max-w-xs mx-auto">We couldn't find any bikes with those specific filters. Try adjusting your license or body style selections.</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-[2.5rem] overflow-hidden shadow-2xl my-auto">
            <div className="relative h-64 md:h-80 w-full bg-slate-800">
              <img 
                src={detailModal.image_url || "https://images.unsplash.com/photo-1558981403-c5f91dbbe980?q=80&w=800&auto=format&fit=crop"} 
                alt={detailModal.model}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
              <div className="absolute top-6 left-6">
                <div className={`${LICENSE_INFO[detailModal.license_class]?.color || 'bg-slate-500'} px-4 py-1.5 rounded-full text-xs font-black text-white shadow-xl flex items-center gap-2 border border-white/20`}>
                   <i className="fas fa-id-card"></i>
                   License Category {detailModal.license_class}
                </div>
              </div>
              <button 
                onClick={() => setDetailModal(null)} 
                className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center bg-slate-900/60 backdrop-blur-md rounded-full text-white hover:bg-white hover:text-slate-900 transition-all border border-white/10"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="p-8 -mt-12 relative z-10">
              <div className="mb-6">
                <h4 className="text-blue-500 font-bold uppercase tracking-[0.2em] text-sm">{detailModal.brand}</h4>
                <h2 className="text-4xl font-extrabold text-white">{detailModal.model}</h2>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                  { label: 'Engine', val: detailModal.engine_cc + 'cc' },
                  { label: 'Power', val: detailModal.power_hp + ' HP' },
                  { label: 'Weight', val: detailModal.wet_weight_kg + ' kg' },
                  { label: 'Price', val: '$' + detailModal.estimated_price_usd.toLocaleString() },
                ].map((stat, i) => (
                  <div key={i} className="glass p-4 rounded-2xl border border-slate-700/50">
                    <span className="block text-[10px] uppercase font-bold text-slate-500 mb-1">{stat.label}</span>
                    <span className="block text-lg font-bold text-white">{stat.val}</span>
                  </div>
                ))}
              </div>

              <p className="text-slate-300 mb-8 leading-relaxed">
                {detailModal.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button className="bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-green-600/20 transition-all flex items-center justify-center gap-2">
                  <i className="fas fa-shopping-cart"></i>
                  Dealer Availability
                </button>
                <button 
                  onClick={() => { onAddToCompare(detailModal); setDetailModal(null); }}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <i className="fas fa-columns"></i>
                  Compare Specs
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
