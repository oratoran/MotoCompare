
import React, { useState } from 'react';
import { fetchMotorcycleSpecs, MOCK_DATABASE } from './services/geminiService';
import { MotorcycleSpecs, ComparisonState } from './types';
import { ComparisonTable } from './components/ComparisonTable';
import { StatsChart } from './components/StatsChart';
import { BrandCatalog } from './components/BrandCatalog';

type View = 'compare' | 'catalog';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('compare');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingIndex, setUpdatingIndex] = useState<number | null>(null);
  const [state, setState] = useState<ComparisonState>({
    bikes: [],
    isLoading: false,
    error: null,
  });

  const handleAddBike = async (query: string) => {
    if (!query.trim()) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));
    try {
      const bike = await fetchMotorcycleSpecs(query);
      
      const isDuplicate = state.bikes.some(b => 
        b.brand.toLowerCase() === bike.brand.toLowerCase() && 
        b.model.toLowerCase() === bike.model.toLowerCase() &&
        b.year === bike.year
      );

      if (isDuplicate) {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: `${bike.brand} ${bike.model} (${bike.year}) is already in the comparison.` 
        }));
        return;
      }

      setState(prev => ({
        ...prev,
        bikes: [...prev.bikes, bike].slice(-4),
        isLoading: false,
        error: null
      }));
      setSearchQuery('');
      setActiveView('compare'); // Auto switch when bike added
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: "Could not find technical data. Try including the year and full model name."
      }));
    }
  };

  const handleYearChange = async (index: number, newYear: number) => {
    const bike = state.bikes[index];
    if (bike.year === newYear) return;

    setUpdatingIndex(index);
    try {
      const updatedBike = await fetchMotorcycleSpecs(`${bike.brand} ${bike.model} ${newYear}`);
      setState(prev => {
        const newBikes = [...prev.bikes];
        newBikes[index] = updatedBike;
        return { ...prev, bikes: newBikes };
      });
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: `Could not fetch data for the year ${newYear}.`
      }));
    } finally {
      setUpdatingIndex(null);
    }
  };

  const removeBike = (index: number) => {
    setState(prev => ({
      ...prev,
      bikes: prev.bikes.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="min-h-screen pb-20 px-4 md:px-8 max-w-7xl mx-auto">
      <nav className="flex items-center justify-between py-6 border-b border-slate-800 mb-8 sticky top-0 bg-slate-950/80 backdrop-blur-xl z-40">
        <div className="flex items-center gap-2">
          <div className="p-2 accent-gradient rounded-xl shadow-lg shadow-blue-500/20">
            <i className="fas fa-bolt text-white"></i>
          </div>
          <span className="text-xl font-extrabold tracking-tighter">MotoCompare <span className="text-blue-500">Pro</span></span>
        </div>

        <div className="flex bg-slate-900 rounded-2xl p-1 border border-slate-800">
          <button 
            onClick={() => setActiveView('compare')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
              activeView === 'compare' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Compare Tool
          </button>
          <button 
            onClick={() => setActiveView('catalog')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
              activeView === 'catalog' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Showroom
          </button>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center bg-slate-800/80 rounded-full px-4 py-2 border border-slate-700/50">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-3"></div>
             <span className="text-xs font-semibold text-slate-300">Live Database</span>
          </div>
        </div>
      </nav>

      {activeView === 'compare' ? (
        <section className="animate-in fade-in duration-500">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-5xl font-black mb-4 bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">The ultimate spec bench.</h2>
            <p className="text-slate-400 mb-10 text-lg">Add up to 4 motorcycles to see detailed head-to-head performance analysis.</p>
            
            <form onSubmit={(e) => { e.preventDefault(); handleAddBike(searchQuery); }} className="relative group">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search models... (e.g. Panigale V4 2024)"
                className="w-full pl-8 pr-32 py-5 bg-slate-900 border-2 border-slate-800 rounded-[2rem] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-xl text-white placeholder:text-slate-600 transition-all shadow-inner"
              />
              <button
                type="submit"
                disabled={state.isLoading}
                className="absolute right-3 top-2.5 bottom-2.5 px-8 accent-gradient rounded-[1.5rem] text-white font-bold hover:brightness-110 disabled:opacity-50 transition-all flex items-center gap-2"
              >
                {state.isLoading ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-search"></i>}
                Search
              </button>
            </form>
            
            {state.error && (
              <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl">
                <p className="text-sm font-medium">{state.error}</p>
              </div>
            )}
          </div>

          <main className="mt-16">
            <ComparisonTable 
              bikes={state.bikes} 
              onRemove={removeBike} 
              onYearChange={handleYearChange}
              updatingIndex={updatingIndex}
            />
            {state.bikes.length > 0 && <StatsChart bikes={state.bikes} />}
          </main>
        </section>
      ) : (
        <BrandCatalog onAddToCompare={(bike) => {
          setState(prev => ({ ...prev, bikes: [...prev.bikes, bike].slice(-4) }));
          setActiveView('compare');
        }} />
      )}

      <footer className="mt-20 pt-10 border-t border-slate-900 text-center text-slate-600 text-sm">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-10 text-left">
          <div className="max-w-xs">
            <h4 className="text-white font-bold mb-2">MotoCompare Pro</h4>
            <p className="text-xs leading-relaxed">The world's most advanced motorcycle specification database for prospective buyers and enthusiasts.</p>
          </div>
          <div className="flex gap-12">
            <div>
              <h5 className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mb-4">SaaS Product</h5>
              <ul className="space-y-2 text-xs">
                <li><a href="#" className="hover:text-blue-500 transition-colors">API for Dealers</a></li>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Premium Analytics</a></li>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Dealer Portal</a></li>
              </ul>
            </div>
            <div>
              <h5 className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mb-4">Legal</h5>
              <ul className="space-y-2 text-xs">
                <li><a href="#" className="hover:text-blue-500 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-blue-500 transition-colors">Ad Choices</a></li>
              </ul>
            </div>
          </div>
        </div>
        <p>© 2024 MotoCompare Pro. Information is generated for research purposes. Always verify with official manufacturers.</p>
      </footer>
    </div>
  );
};

export default App;
