import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { ref, onValue, push, set, remove } from 'firebase/database';
import { auth, db } from './firebase';
import AuthView from './components/AuthView';
import { 
  LayoutGrid, 
  Calculator, 
  FileText, 
  User, 
  Heart, 
  History, 
  ChevronRight, 
  Plus, 
  Share2, 
  Trash2, 
  ArrowLeft,
  CheckCircle2,
  Menu,
  Download
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Share } from '@capacitor/share';
import { CATALOG_ITEMS, FurnitureItem, Quote, QuoteItem, WOOD_TYPES } from './types';

// Tab Types
type Tab = 'catalog' | 'estimator' | 'quotes' | 'portfolio' | 'favorites';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('catalog');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<any[]>([]);
  const [selectedDesign, setSelectedDesign] = useState<FurnitureItem | null>(null);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => localStorage.getItem('kk_theme') === 'dark');
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' } | null>(null);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('kk_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('kk_theme', 'light');
    }
  }, [isDark]);

  const showToast = (message: string, type: 'error' | 'success' = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Sync data from Firebase Realtime Database
  useEffect(() => {
    if (!user) {
      setQuotes([]);
      setPortfolioItems([]);
      return;
    }
    const quotesRef = ref(db, `users/${user.uid}/quotes`);
    const portfolioRef = ref(db, `users/${user.uid}/portfolio`);

    const unsubscribeQuotes = onValue(quotesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const loadedQuotes = Object.keys(data).map(key => ({
          ...data[key],
          id: key
        })).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setQuotes(loadedQuotes);
      } else {
        setQuotes([]);
      }
    });

    const unsubscribePortfolio = onValue(portfolioRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const loadedItems = Object.keys(data).map(key => ({
          ...data[key],
          id: key
        })).sort((a: any, b: any) => b.timestamp - a.timestamp);
        setPortfolioItems(loadedItems);
      } else {
        setPortfolioItems([]);
      }
    });

    return () => {
      unsubscribeQuotes();
      unsubscribePortfolio();
    };
  }, [user]);

  // Persistence for favorites
  useEffect(() => {
    const savedFavs = localStorage.getItem('kk_favs');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
  }, []);

  useEffect(() => {
    localStorage.setItem('kk_favs', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const addQuote = (quote: Quote) => {
    if (!user) return;
    const quotesRef = ref(db, `users/${user.uid}/quotes`);
    const newQuoteRef = push(quotesRef);
    const { id, ...quoteData } = quote;
    set(newQuoteRef, quoteData);
    setActiveTab('quotes');
  };

  const deleteQuote = (id: string) => {
    if (!user) return;
    const quoteRef = ref(db, `users/${user.uid}/quotes/${id}`);
    remove(quoteRef);
  };

  if (authLoading) {
    return <div className="min-h-screen bg-paper flex items-center justify-center text-ink font-serif italic text-2xl animate-pulse">Initializing Interface...</div>;
  }

  if (!user) {
    return <AuthView />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-paper text-ink max-w-md mx-auto relative overflow-hidden border-x-4 border-ink">
      {/* Header */}
      <header className="px-6 pt-10 pb-6 flex justify-between items-end sticky top-0 bg-paper/90 backdrop-blur-sm z-30 border-b-2 border-ink">
        <div>
          <h1 className="text-4xl font-serif italic font-light leading-none tracking-tight">Kashta-Kala</h1>
          <p className="text-[10px] text-rust font-bold uppercase tracking-[0.3em] mt-2">Engineering & Design Artifact</p>
        </div>
        <button onClick={() => setMenuOpen(true)} className="p-2 border border-ink rounded-none bg-sage text-ink hover:bg-ink hover:text-paper transition-colors">
          <Menu size={20} />
        </button>
      </header>

      {/* Side Menu */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-ink/50 z-50 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="fixed top-0 right-0 bottom-0 w-64 bg-paper border-l-4 border-ink z-50 p-6 shadow-2xl flex flex-col">
              <div className="flex justify-between items-center mb-8 border-b-2 border-ink pb-4">
                <h2 className="font-serif italic text-2xl">Menu</h2>
                <button onClick={() => setMenuOpen(false)} className="p-2 border border-ink hover:bg-ink hover:text-paper transition-colors"><ChevronRight size={20} /></button>
              </div>
              <div className="space-y-4 flex-1">
                <button onClick={() => { setMenuOpen(false); setActiveTab('portfolio'); }} className="w-full text-left p-4 border border-ink bg-sage font-bold uppercase tracking-widest text-[10px] hover:bg-ink hover:text-paper transition-colors">My Portfolio</button>
                <button onClick={() => { setIsDark(!isDark); setMenuOpen(false); }} className="w-full text-left p-4 border border-ink bg-sage font-bold uppercase tracking-widest text-[10px] hover:bg-ink hover:text-paper transition-colors">
                  {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                </button>
                <div className="pt-8 opacity-50">
                  <p className="text-[10px] font-mono mb-2 border-b border-ink/20 pb-2">v1.0.0-build.42</p>
                  <p className="text-xs font-serif italic">Designed for local artisans. Synchronized via Firebase.</p>
                </div>
              </div>
              <button onClick={() => { setMenuOpen(false); signOut(auth); }} className="w-full text-center p-4 border-2 border-rust text-rust font-bold uppercase tracking-widest text-[10px] hover:bg-rust hover:text-paper transition-colors mt-auto">Sign Out</button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Toasts */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }} className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-max max-w-[90vw]">
            <div className={`px-6 py-4 font-bold uppercase tracking-widest text-[10px] border-2 shadow-[4px_4px_0px_0px_rgba(18,18,18,1)] flex items-center gap-3 ${toast.type === 'error' ? 'bg-rust text-white border-ink' : 'bg-sage text-ink border-ink'}`}>
              {toast.type === 'success' ? <CheckCircle2 size={16} /> : <div className="w-4 h-4 border-2 border-white rounded-full flex items-center justify-center">!</div>}
              {toast.message}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 px-4 pb-24 overflow-y-auto overflow-x-hidden no-scrollbar">
        <AnimatePresence mode="wait">
          {activeTab === 'catalog' && (
            <CatalogView 
              key="catalog" 
              onSelect={(item) => {
                setSelectedDesign(item);
                setActiveTab('estimator');
              }} 
              favorites={favorites} 
              onToggleFavorite={toggleFavorite} 
            />
          )}
          {activeTab === 'estimator' && (
            <EstimatorView 
              key="estimator" 
              initialDesign={selectedDesign} 
              onSaveQuote={addQuote} 
              onBack={() => {
                setSelectedDesign(null);
                setActiveTab('catalog');
              }}
              showToast={showToast}
            />
          )}
          {activeTab === 'quotes' && (
            <QuotesView 
              key="quotes" 
              quotes={quotes} 
              onDelete={deleteQuote} 
              showToast={showToast}
            />
          )}
          {activeTab === 'favorites' && (
            <FavoritesView 
              key="favorites" 
              favorites={favorites} 
              onSelect={(item) => {
                setSelectedDesign(item);
                setActiveTab('estimator');
              }}
              onToggleFavorite={toggleFavorite}
            />
          )}
          {activeTab === 'portfolio' && (
            <PortfolioView 
              key="portfolio" 
              items={portfolioItems}
              onLogout={() => signOut(auth)} 
              onUpload={(item) => {
                if (!user) return;
                const pRef = ref(db, `users/${user.uid}/portfolio`);
                set(push(pRef), item);
              }}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-sage border-t-2 border-ink px-6 py-4 flex justify-between items-center z-40 safe-area-bottom">
        <NavButton active={activeTab === 'catalog'} icon={<LayoutGrid size={20} />} label="01 / Catalog" onClick={() => setActiveTab('catalog')} />
        <NavButton active={activeTab === 'estimator'} icon={<Calculator size={20} />} label="02 / Estimate" onClick={() => setActiveTab('estimator')} />
        <NavButton active={activeTab === 'quotes'} icon={<History size={20} />} label="03 / History" onClick={() => setActiveTab('quotes')} />
        <NavButton active={activeTab === 'favorites'} icon={<Heart size={20} />} label="04 / Saved" onClick={() => setActiveTab('favorites')} />
        <NavButton active={activeTab === 'portfolio'} icon={<User size={20} />} label="05 / Profile" onClick={() => setActiveTab('portfolio')} />
      </nav>
    </div>
  );
}

function NavButton({ active, icon, label, onClick }: { active: boolean, icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${active ? 'text-ink scale-105' : 'text-ink/30 hover:text-ink/60'}`}>
      <div className={`${active ? 'bg-ink text-paper p-1' : ''} transition-colors`}>{icon}</div>
      <span className="text-[8px] font-bold uppercase tracking-[0.1em]">{label}</span>
      {active && <motion.div layoutId="nav-pill" className="w-full h-[2px] bg-ink mt-1" />}
    </button>
  );
}

// --- CATALOG VIEW ---
function CatalogView({ onSelect, favorites, onToggleFavorite }: { 
  onSelect: (item: FurnitureItem) => void, 
  favorites: string[], 
  onToggleFavorite: (id: string) => void,
  key?: React.Key
}) {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const categories = ['All', 'Sofa', 'Bed', 'Wardrobe', 'Cabinet', 'Table'];

  const filteredItems = (filter === 'All' ? CATALOG_ITEMS : CATALOG_ITEMS.filter(i => i.category === filter))
    .filter(i => i.name.toLowerCase().includes(search.toLowerCase()) || i.category.toLowerCase().includes(search.toLowerCase()));

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8 pt-6">
      
      <div className="relative">
        <input 
          type="text" 
          placeholder="SEARCH DESIGNS..." 
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-sage p-4 border-2 border-ink font-mono text-xs uppercase tracking-widest focus:outline-none focus:ring-0 shadow-[4px_4px_0px_0px_rgba(18,18,18,1)] placeholder:text-ink/30"
        />
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar border-b border-ink/10">
        {categories.map((cat, idx) => (
          <button 
            key={cat} 
            onClick={() => setFilter(cat)}
            className={`flex items-center gap-2 group transition-all shrink-0 ${filter === cat ? 'text-ink' : 'text-ink/30 hover:text-ink/60'}`}
          >
            <span className="text-[9px] font-mono font-bold leading-none">0{idx} _</span>
            <span className={`text-xs font-bold uppercase tracking-widest ${filter === cat ? 'underline underline-offset-4 decoration-2' : ''}`}>{cat}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-px bg-ink border border-ink">
        {filteredItems.map(item => (
          <motion.div 
            layout
            key={item.id} 
            className="group relative bg-paper overflow-hidden"
          >
            <div className="aspect-[3/4] relative overflow-hidden cursor-pointer" onClick={() => onSelect(item)}>
              <img src={item.image} alt={item.name} referrerPolicy="no-referrer" className="w-full h-full object-cover grayscale opacity-90 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" />
              <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/10 transition-colors" />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-paper/90 backdrop-blur-sm border-t border-ink">
                <p className="text-rust text-[8px] font-bold uppercase tracking-widest leading-none mb-1">{item.category}</p>
                <h3 className="text-ink text-sm font-serif italic truncate tracking-tight">{item.name}</h3>
              </div>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); onToggleFavorite(item.id); }} 
              className={`absolute top-4 right-4 p-2 transition-colors border ${favorites.includes(item.id) ? 'bg-rust text-paper border-rust' : 'bg-paper/50 text-ink border-ink hover:bg-ink hover:text-paper'}`}
            >
              <Heart size={14} fill={favorites.includes(item.id) ? 'currentColor' : 'none'} />
            </button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// --- ESTIMATOR VIEW ---
function EstimatorView({ initialDesign, onSaveQuote, onBack, showToast }: { 
  initialDesign: FurnitureItem | null, 
  onSaveQuote: (q: Quote) => void,
  onBack: () => void,
  showToast: (msg: string, type?: 'success'|'error') => void,
  key?: React.Key
}) {
  const [customerName, setCustomerName] = useState('');
  const [length, setLength] = useState<number | ''>(6);
  const [width, setWidth] = useState<number | ''>(3);
  const [height, setHeight] = useState<number | ''>(2);
  const [thickness, setThickness] = useState<number | ''>('');
  const [woodType, setWoodType] = useState('Teak');
  const [labor, setLabor] = useState<number | ''>(5000);
  const [hardware, setHardware] = useState<number | ''>(2000);
  const [finishing, setFinishing] = useState<number | ''>(1500);
  const [woodRate, setWoodRate] = useState<number | ''>(1200);

  const woodFactor = WOOD_TYPES.find(w => w.name === woodType)?.factor || 1;
  const l = Number(length) || 0;
  const w = Number(width) || 0;
  const t = Number(thickness) || 0;
  const rate = Number(woodRate) || 0;
  
  const isVolume = t > 0;
  const area = l * w;
  const volumeCuFt = isVolume ? (area * t) / 12 : 0;
  const rawQty = isVolume ? volumeCuFt : area;
  
  const wastage = rawQty * 0.10; // 10% wastage buffer
  const totalQty = rawQty + wastage;
  
  const materialSubtotal = totalQty * rate * woodFactor;
  const grandTotal = materialSubtotal + (Number(labor)||0) + (Number(hardware)||0) + (Number(finishing)||0);

  const handleSave = () => {
    if (!customerName.trim()) return showToast('Client Name cannot be empty');
    if (l <= 0 || w <= 0) return showToast('Length and Width must be > 0');
    if (rate <= 0) return showToast('Wood Unit Rate is required');

    onSaveQuote({
      id: Math.random().toString(36).substr(2, 9),
      customerName,
      date: new Date().toLocaleDateString(),
      totalAmount: Math.round(grandTotal),
      items: [{
        designName: initialDesign?.name || 'Custom Estimate',
        dimensions: { length: l, width: w, height: Number(height)||0, thickness: isVolume ? t : undefined, unit: 'ft' },
        woodType,
        woodRate: rate,
        laborCharge: Number(labor)||0,
        hardwareCost: Number(hardware)||0,
        finishingCost: Number(finishing)||0,
        estimatedQty: Number(totalQty.toFixed(2)),
        subtotal: Math.round(grandTotal)
      }]
    });
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 pt-6">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 bg-paper border border-ink text-ink hover:bg-ink hover:text-paper transition-colors"><ArrowLeft size={18} /></button>
        <div>
          <p className="text-[10px] uppercase font-bold tracking-widest opacity-40 leading-none">Process Index 02</p>
          <h2 className="text-2xl font-serif italic">Metric Estimation</h2>
        </div>
      </div>

      <div className="bg-sage p-6 border-2 border-ink space-y-6">
        <div className="border-b border-ink/20 pb-4">
          <label className="text-[10px] font-bold uppercase tracking-widest text-ink/50 block mb-2">Subject / Client Identity</label>
          <input 
            type="text" 
            placeholder="[ ENTER NAME ]"
            value={customerName} 
            onChange={e => setCustomerName(e.target.value)}
            className="w-full text-xl font-serif italic bg-transparent border-none focus:ring-0 placeholder:text-ink/10 shadow-none outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-6">
          <div className="col-span-2 sm:col-span-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-ink/50 block mb-2">Dimensions (FT)</label>
            <div className="grid grid-cols-2 gap-px bg-ink border border-ink">
              <input type="number" value={length} onChange={e => setLength(e.target.value === '' ? '' : Number(e.target.value))} className="w-full font-mono bg-paper p-3 text-sm focus:outline-none" placeholder="L" />
              <input type="number" value={width} onChange={e => setWidth(e.target.value === '' ? '' : Number(e.target.value))} className="w-full font-mono bg-paper p-3 text-sm focus:outline-none" placeholder="W" />
              <input type="number" value={thickness} onChange={e => setThickness(e.target.value === '' ? '' : Number(e.target.value))} className="w-full font-mono bg-paper p-3 text-sm focus:outline-none col-span-2" placeholder="Thickness (inches) - Optional" />
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-ink/50 block mb-2">Material Core</label>
            <select 
              value={woodType} 
              onChange={e => setWoodType(e.target.value)}
              className="w-full font-bold border-2 border-ink bg-paper p-2.5 text-xs appearance-none uppercase tracking-wider"
            >
              {WOOD_TYPES.map(w => <option key={w.name} value={w.name}>{w.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <CostInput label="Unit Rate" value={woodRate} onChange={setWoodRate} />
        <CostInput label="Labor Fee" value={labor} onChange={setLabor} />
        <CostInput label="Hardware" value={hardware} onChange={setHardware} />
        <CostInput label="Finishing" value={finishing} onChange={setFinishing} />
      </div>

      <div className="bg-ink p-8 text-paper border-4 border-rust/30">
        <div className="flex justify-between items-center opacity-40 text-[10px] font-bold uppercase tracking-[0.3em] border-b border-paper/10 pb-4 mb-6">
          <span>Deployment Summary</span>
          <span>{rawQty.toFixed(1)} {isVolume ? 'CU FT' : 'SQ FT'} (+10% Waste)</span>
        </div>
        
        <div className="space-y-4 mb-10 font-mono text-xs uppercase tracking-tight">
          <div className="flex justify-between">
            <span className="opacity-50">01 _ Base Material</span>
            <span className="font-bold">₹{Math.round(materialSubtotal).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="opacity-50">02 _ Operational Fees</span>
            <span className="font-bold">₹{((Number(labor)||0) + (Number(hardware)||0) + (Number(finishing)||0)).toLocaleString()}</span>
          </div>
        </div>

        <div className="border-t border-paper/40 pt-6">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 mb-1">Final Valuation</p>
              <h3 className="text-5xl font-serif italic leading-none">₹{Math.round(grandTotal).toLocaleString()}</h3>
            </div>
            <div className="h-10 w-10 border border-paper rounded-full flex items-center justify-center opacity-30">
              <svg className="w-5 h-5 fill-paper" viewBox="0 0 24 24"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>
            </div>
          </div>
        </div>
      </div>

      <button onClick={handleSave} className="w-full bg-rust text-white font-bold py-5 border-2 border-ink flex items-center justify-center gap-3 hover:bg-ink transition-colors uppercase tracking-[0.3em] text-[10px]">
        <CheckCircle2 size={16} /> Execute & Share Manifest
      </button>
    </motion.div>
  );
}

function CostInput({ label, value, onChange }: { label: string, value: number | '', onChange: (v: number | '') => void }) {
  return (
    <div className="bg-paper p-4 border border-ink shadow-[4px_4px_0px_0px_rgba(18,18,18,1)]">
      <label className="text-[9px] font-bold uppercase tracking-[0.2em] text-ink/40 block mb-2">{label}</label>
      <div className="flex items-center">
        <span className="text-rust font-bold mr-1 text-xs italic">₹</span>
        <input type="number" value={value} onChange={e => onChange(e.target.value === '' ? '' : Number(e.target.value))} className="w-full font-mono font-bold focus:outline-none text-sm bg-transparent" />
      </div>
    </div>
  );
}

// --- OTHER VIEWS ---
function QuotesView({ quotes, onDelete, showToast }: { quotes: Quote[], onDelete: (id: string) => void, showToast: (m:string, t?:'success'|'error')=>void, key?: React.Key }) {
  const handleShare = async (q: Quote) => {
    const text = `*Kashta-Kala Estimate*\nClient: ${q.customerName}\nDate: ${q.date}\nDesign: ${q.items[0].designName}\nWood: ${q.items[0].woodType}\n\n*Total Valuation: ₹${q.totalAmount.toLocaleString()}*`;
    try {
      await Share.share({
        title: 'Kashta-Kala Estimate',
        text: text,
        dialogTitle: 'Share Estimate'
      });
    } catch (err) {
      console.log('Error native sharing', err);
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'Estimate',
            text: text
          });
        } catch (e) {
          window.open(`whatsapp://send?text=${encodeURIComponent(text)}`);
        }
      } else {
        window.open(`whatsapp://send?text=${encodeURIComponent(text)}`);
      }
    }
  };

  const exportPDF = async (q: Quote, elementId: string) => {
    try {
      showToast('Generating PDF...', 'success');
      const element = document.getElementById(elementId);
      if (!element) return;
      
      const canvas = await html2canvas(element, { scale: 2, backgroundColor: null });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`KashtaKala_Estimate_${q.customerName.replace(/\s+/g, '_')}.pdf`);
      showToast('PDF Exported Successfully!', 'success');
    } catch (err: any) {
      console.error(err);
      showToast(`PDF Error: ${err?.message || 'Unknown error'}`);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pt-6">
      <div className="border-b-2 border-ink pb-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 leading-none mb-2">Audit Log 03</p>
        <h2 className="text-3xl font-serif italic">Released Documents</h2>
      </div>
      
      {quotes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 opacity-10 grayscale">
          <History size={64} className="mb-4" strokeWidth={1} />
          <p className="font-bold uppercase text-[10px] tracking-[0.4em] text-center">No Records Found</p>
        </div>
      ) : (
        <div className="space-y-8">
          {quotes.map(q => (
            <div key={q.id} id={`quote-${q.id}`} className="bg-paper p-6 border-2 border-ink shadow-[8px_8px_0px_0px_rgba(18,18,18,1)] flex flex-col gap-4">
              <div className="flex justify-between items-start border-b-2 border-ink pb-4 opacity-90">
                <div>
                  <div className="text-[10px] font-mono opacity-50 font-bold mb-1">RE_{q.id.split('').slice(0,6).join('').toUpperCase()}</div>
                  <h3 className="font-serif italic text-2xl leading-tight truncate">{q.customerName}</h3>
                  <p className="text-[9px] text-rust font-bold tracking-[0.2em] mt-2 uppercase">{q.date}</p>
                </div>
                <div className="text-right">
                  <div className="opacity-40">
                    <p className="text-[10px] uppercase font-bold tracking-widest text-ink mb-1">Valuation</p>
                  </div>
                  <p className="text-xl font-serif italic font-bold">₹{q.totalAmount.toLocaleString()}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-2 pb-4 border-b border-ink">
                <div>
                  <div className="opacity-50">
                    <p className="text-ink text-[9px]">DESIGN</p>
                  </div>
                  <p className="truncate opacity-80">{q.items[0].designName}</p>
                </div>
                <div>
                  <div className="opacity-50">
                    <p className="text-ink text-[9px]">MATERIAL</p>
                  </div>
                  <p className="opacity-80">{q.items[0].woodType}</p>
                </div>
                <div>
                  <div className="opacity-50">
                    <p className="text-ink text-[9px]">QTY (INC. WASTE)</p>
                  </div>
                  <p className="opacity-80">{q.items[0].estimatedQty.toFixed(1)} {q.items[0].dimensions.thickness ? 'CU FT' : 'SQ FT'}</p>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2" data-html2canvas-ignore="true">
                <button onClick={() => exportPDF(q, `quote-${q.id}`)} className="px-4 py-2 text-xs font-bold uppercase tracking-widest border border-ink hover:bg-ink hover:text-paper transition-colors flex items-center gap-2" title="Download PDF"><Download size={14} /> Save PDF</button>
                <button onClick={() => handleShare(q)} className="px-4 py-2 text-xs font-bold uppercase tracking-widest bg-sage border border-ink hover:bg-ink hover:text-paper transition-colors flex items-center gap-2" title="Share Quote"><Share2 size={14} /> Share</button>
                <button onClick={() => onDelete(q.id)} className="p-2 opacity-40 text-ink hover:text-rust transition-colors border border-transparent hover:border-rust" title="Delete Quote"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function FavoritesView({ favorites, onSelect, onToggleFavorite }: { 
  favorites: string[], 
  onSelect: (item: FurnitureItem) => void,
  onToggleFavorite: (id: string) => void,
  key?: React.Key
}) {
  const favItems = CATALOG_ITEMS.filter(i => favorites.includes(i.id));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pt-6">
      <div className="border-b-2 border-ink pb-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 leading-none mb-2">Curated Selection 04</p>
        <h2 className="text-3xl font-serif italic">Saved Designs</h2>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {favItems.map(item => (
          <div key={item.id} className="bg-paper border border-ink overflow-hidden group cursor-pointer" onClick={() => onSelect(item)}>
            <div className="aspect-square relative overflow-hidden">
              <img src={item.image} referrerPolicy="no-referrer" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
            </div>
            <div className="p-4 border-t border-ink">
              <h3 className="text-xs font-serif italic truncate mb-2">{item.name}</h3>
              <button 
                onClick={(e) => { e.stopPropagation(); onToggleFavorite(item.id); }}
                className="text-rust text-[8px] font-bold uppercase tracking-[0.2em] flex items-center gap-1.5 hover:underline"
              >
                <Heart size={10} fill="currentColor" /> Discard From Set
              </button>
            </div>
          </div>
        ))}
        {favItems.length === 0 && (
          <div className="col-span-2 text-center py-24 opacity-20 italic font-serif text-lg tracking-tight">Your collection is empty.</div>
        )}
      </div>
    </motion.div>
  );
}

function PortfolioView({ items, onLogout, onUpload }: { items: any[], onLogout: () => void, onUpload: (item: any) => void, key?: React.Key }) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedItem, setSelectedItem] = React.useState<any | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const title = prompt("Enter project title (e.g. Oak Wardrobe):");
    if (!title) return;

    const description = prompt("Enter project description (e.g. materials used, timeline):");
    if (!description) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      onUpload({
        title,
        description,
        image: base64String,
        timestamp: Date.now()
      });
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // reset
  };

  const displayItems = items.length > 0 ? items : [
    { id: 'F2024_01', title: 'Oak Kitchen Island', description: 'Custom-built solid oak kitchen island with a waterproof finish and built-in brass drawer pulls. Completed in 14 days.', image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=600' },
    { id: 'F2024_02', title: 'Cedar Deck Railing', description: 'Weather-resistant outdoor cedar railing with minimalist horizontal slats. Treated with a premium UV-protective coating.', image: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&q=80&w=600' }
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10 pt-6">
      <div className="flex justify-between items-end border-b-2 border-ink pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 leading-none mb-2">Professional Archive 05</p>
          <h2 className="text-3xl font-serif italic">Carpenter Portfolio</h2>
        </div>
        <div className="flex gap-2 items-center">
          <button onClick={onLogout} className="text-[10px] font-bold uppercase tracking-widest border border-ink px-4 hover:bg-rust hover:text-paper hover:border-rust transition-all h-[44px] flex items-center justify-center">Sign Out</button>
          
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
          <button onClick={() => fileInputRef.current?.click()} className="bg-rust text-white border-2 border-ink w-[44px] h-[44px] flex items-center justify-center hover:bg-ink transition-colors shadow-[4px_4px_0px_0px_rgba(18,18,18,1)]"><Plus size={20} /></button>
        </div>
      </div>

      <div className="space-y-10">
        {displayItems.map((item, i) => (
          <div key={item.id} className="group relative border-2 border-ink overflow-hidden aspect-[16/10]">
            <img src={item.image} referrerPolicy="no-referrer" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000" />
            <div className="absolute inset-x-0 bottom-0 p-8 bg-paper/90 backdrop-blur-sm border-t-2 border-ink">
              <div className="flex justify-between items-end">
                <div>
                  <h3 className="text-2xl font-serif italic leading-none">{item.title}</h3>
                  <p className="text-rust text-[9px] font-bold uppercase tracking-[0.4em] mt-3 underline decoration-rust/30">Project ID: {item.id.length > 10 ? item.id.substring(0,6) : item.id}</p>
                </div>
                <button onClick={() => setSelectedItem(item)} className="text-[10px] font-bold uppercase tracking-widest border border-ink px-4 py-2 hover:bg-ink hover:text-paper transition-all">View Details</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selectedItem && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-ink/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setSelectedItem(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="bg-paper max-w-md w-full border-2 border-ink shadow-[8px_8px_0px_0px_rgba(18,18,18,1)] overflow-hidden" onClick={e => e.stopPropagation()}>
              <div className="relative aspect-video bg-ink border-b-2 border-ink">
                <img src={selectedItem.image} alt={selectedItem.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-8">
                <div className="border-b-2 border-ink/20 pb-4 mb-6">
                  <p className="text-[10px] text-rust font-bold uppercase tracking-[0.4em] mb-2">Project ID: {selectedItem.id.length > 10 ? selectedItem.id.substring(0,6) : selectedItem.id}</p>
                  <h3 className="text-3xl font-serif italic leading-tight">{selectedItem.title}</h3>
                </div>
                <div className="opacity-80 mb-8 space-y-4">
                  <p className="text-xs uppercase font-bold tracking-widest opacity-50">Artisan Notes</p>
                  <p className="text-sm leading-relaxed font-serif italic text-lg">{selectedItem.description || 'No detailed architectural notes provided for this artisan project.'}</p>
                </div>
                <button onClick={() => setSelectedItem(null)} className="w-full p-4 border-2 border-ink bg-ink text-paper text-[10px] font-bold uppercase tracking-widest hover:bg-paper hover:text-ink transition-colors">Close Dossier</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
