import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Search,
  Crosshair,
  Navigation,
  CheckCircle2,
  Home,
  Briefcase,
  Heart,
  ZoomIn,
  ZoomOut,
  Loader2
} from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { CustomerAddress } from './types.js';

interface AddressMapPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultName: string;
  defaultPhone: string;
  onSaveAddress: (address: CustomerAddress) => void;
}

interface PlaceSuggestion {
  label: string;
  street: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
  x: number;
  y: number;
  keywords?: string;
}

const PINCODE_CITY_LOOKUP: Record<string, { area: string; city: string; state: string; lat: number; lng: number }> = {
  '421302': { area: 'Bhiwandi Central / Dargha Road', city: 'Bhiwandi', state: 'Maharashtra', lat: 19.2967, lng: 73.0631 },
  '421305': { area: 'Anjurphata / Narpoli', city: 'Bhiwandi', state: 'Maharashtra', lat: 19.2794, lng: 73.0488 },
  '421308': { area: 'Padma Nagar / Kalyan Road', city: 'Bhiwandi', state: 'Maharashtra', lat: 19.3025, lng: 73.0762 },
  '400601': { area: 'Thane West', city: 'Thane', state: 'Maharashtra', lat: 19.1972, lng: 72.9722 },
  '421301': { area: 'Kalyan West', city: 'Kalyan', state: 'Maharashtra', lat: 19.2403, lng: 73.1305 },
  '400018': { area: 'Worli', city: 'Mumbai', state: 'Maharashtra', lat: 19.0096, lng: 72.8154 },
  '400013': { area: 'Lower Parel', city: 'Mumbai', state: 'Maharashtra', lat: 19.0022, lng: 72.8302 },
  '400050': { area: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', lat: 19.0607, lng: 72.8266 },
  '400076': { area: 'Powai', city: 'Mumbai', state: 'Maharashtra', lat: 19.1176, lng: 72.9060 },
  '400028': { area: 'Dadar West', city: 'Mumbai', state: 'Maharashtra', lat: 19.0269, lng: 72.8397 }
};

const GOOGLE_PLACE_PRESETS: PlaceSuggestion[] = [
  {
    label: 'Dargha Road (Dargah Road), Bhiwandi, Thane, Maharashtra 421302',
    street: 'Dargha Road, Near Nizampura',
    area: 'Nizampura / Dargha Road',
    city: 'Bhiwandi',
    state: 'Maharashtra',
    pincode: '421302',
    lat: 19.2981,
    lng: 73.0618,
    x: 48,
    y: 44,
    keywords: 'dargha road dargah bhiwandi 421302 nizampura'
  },
  {
    label: 'Bhiwandi Central, Dhamankar Naka, Bhiwandi, Maharashtra 421302',
    street: 'Dhamankar Naka Main Road',
    area: 'Dhamankar Naka',
    city: 'Bhiwandi',
    state: 'Maharashtra',
    pincode: '421302',
    lat: 19.2967,
    lng: 73.0631,
    x: 56,
    y: 52,
    keywords: 'bhiwandi 421302 dhamankar naka'
  },
  {
    label: 'Anjurphata, Bhiwandi, Maharashtra 421305',
    street: 'Mumbai-Nashik Highway, Anjurphata',
    area: 'Anjurphata',
    city: 'Bhiwandi',
    state: 'Maharashtra',
    pincode: '421305',
    lat: 19.2794,
    lng: 73.0488,
    x: 36,
    y: 64,
    keywords: 'bhiwandi 421305 anjurphata narpoli'
  },
  {
    label: 'Worli Sea Face, Near Bindumadhav Thackeray Chowk, Mumbai 400018',
    street: 'Plot 14, Worli Sea Face Road',
    area: 'Worli',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400018',
    lat: 19.0096,
    lng: 72.8154,
    x: 26,
    y: 42
  },
  {
    label: 'One World Center, Senapati Bapat Marg, Lower Parel, Mumbai 400013',
    street: 'Tower B, Senapati Bapat Marg',
    area: 'Lower Parel',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400013',
    lat: 19.0022,
    lng: 72.8302,
    x: 52,
    y: 54
  },
  {
    label: 'Pali Hill, Bandra West, Mumbai 400050',
    street: '22, Nargis Dutt Road, Pali Hill',
    area: 'Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
    lat: 19.0607,
    lng: 72.8266,
    x: 42,
    y: 24
  },
  {
    label: 'Hiranandani Gardens, Powai, Mumbai 400076',
    street: 'Central Avenue, Hiranandani Gardens',
    area: 'Powai',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400076',
    lat: 19.1176,
    lng: 72.9060,
    x: 76,
    y: 28
  },
  {
    label: 'Shivaji Park, Dadar West, Mumbai 400028',
    street: 'Keluskar Road South, Shivaji Park',
    area: 'Dadar West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400028',
    lat: 19.0269,
    lng: 72.8397,
    x: 64,
    y: 37
  }
];

export const AddressMapPickerModal: React.FC<AddressMapPickerModalProps> = ({
  isOpen,
  onClose,
  defaultName,
  defaultPhone,
  onSaveAddress
}) => {
  const [mapMode, setMapMode] = useState<'search' | 'pin'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [liveResults, setLiveResults] = useState<PlaceSuggestion[]>([]);
  const [isSearchingLive, setIsSearchingLive] = useState(false);

  const [pinPos, setPinPos] = useState({ x: 50, y: 48 });
  const [coords, setCoords] = useState({ lat: 19.0176, lng: 72.8312 });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [locatingGps, setLocatingGps] = useState(false);

  const [type, setType] = useState<'Home' | 'Work' | 'Parents'>('Home');
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pincode, setPincode] = useState('400018');
  const [isDefault, setIsDefault] = useState(true);

  // Instant local filter
  const localMatches = searchQuery.trim()
    ? GOOGLE_PLACE_PRESETS.filter(p => {
        const q = searchQuery.toLowerCase().trim();
        return (
          p.label.toLowerCase().includes(q) ||
          p.pincode.includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.area.toLowerCase().includes(q) ||
          p.street.toLowerCase().includes(q) ||
          (p.keywords && p.keywords.includes(q))
        );
      })
    : GOOGLE_PLACE_PRESETS;

  // Live Geocoding via OpenStreetMap Nominatim + India Post Pincode API
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 3) {
      setLiveResults([]);
      setIsSearchingLive(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearchingLive(true);
      const collected: PlaceSuggestion[] = [];

      // 1. If 6-digit Indian pincode, query India Post API
      if (/^\d{6}$/.test(q)) {
        try {
          const pinRes = await fetch(`https://api.postalpincode.in/pincode/${q}`, {
            signal: controller.signal
          });
          const pinData = await pinRes.json();
          const postOffices = pinData?.[0]?.PostOffice;
          if (Array.isArray(postOffices) && postOffices.length > 0) {
            postOffices.slice(0, 4).forEach((po: any, idx: number) => {
              const cityVal = po.Block && po.Block !== 'NA' ? po.Block : po.District;
              const known = PINCODE_CITY_LOOKUP[q];
              collected.push({
                label: `${po.Name}, ${cityVal}, ${po.State} ${q}`,
                street: `${po.Name} Road`,
                area: po.Name,
                city: cityVal,
                state: po.State,
                pincode: q,
                lat: known?.lat ?? 19.2967,
                lng: known?.lng ?? 73.0631,
                x: 42 + idx * 7,
                y: 45 + idx * 4
              });
            });
          }
        } catch {
          // Ignore network errors and rely on local + nominatim
        }
      }

      // 2. Query OpenStreetMap Nominatim for Indian streets/roads (e.g. Dargha Road, Bhiwandi)
      try {
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=in&limit=5&q=${encodeURIComponent(q)}`,
          { signal: controller.signal }
        );
        const nomData = await nomRes.json();
        if (Array.isArray(nomData)) {
          nomData.forEach((item: any, idx: number) => {
            const addr = item.address || {};
            const road = addr.road || addr.neighbourhood || addr.suburb || '';
            const cityVal = addr.city || addr.town || addr.village || addr.state_district || 'Bhiwandi';
            const areaVal = addr.suburb || addr.neighbourhood || addr.county || cityVal;
            const pinVal = addr.postcode || (/^\d{6}$/.test(q) ? q : '');
            collected.push({
              label: item.display_name,
              street: road || item.display_name.split(',')[0],
              area: areaVal,
              city: cityVal,
              state: addr.state || 'Maharashtra',
              pincode: pinVal || '421302',
              lat: Number(Number(item.lat).toFixed(4)),
              lng: Number(Number(item.lon).toFixed(4)),
              x: 35 + idx * 8,
              y: 38 + idx * 6
            });
          });
        }
      } catch {
        // Ignore network errors
      }

      if (!controller.signal.aborted) {
        setLiveResults(collected);
        setIsSearchingLive(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  // Auto-detect city/state when user manually enters a 6-digit pincode in the form
  const handlePincodeChange = async (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 6);
    setPincode(clean);
    if (clean.length === 6) {
      const localPin = PINCODE_CITY_LOOKUP[clean];
      if (localPin) {
        setCity(localPin.city);
        setStateName(localPin.state);
        if (!area) setArea(localPin.area);
        setCoords({ lat: localPin.lat, lng: localPin.lng });
      } else {
        try {
          const res = await fetch(`https://api.postalpincode.in/pincode/${clean}`);
          const data = await res.json();
          const po = data?.[0]?.PostOffice?.[0];
          if (po) {
            setCity(po.Block && po.Block !== 'NA' ? po.Block : po.District);
            setStateName(po.State);
            if (!area) setArea(po.Name);
          }
        } catch {
          // Ignore network error
        }
      }
    }
  };

  const combinedSuggestions = React.useMemo(() => {
    const seen = new Set<string>();
    const merged: PlaceSuggestion[] = [];
    for (const item of [...localMatches, ...liveResults]) {
      const key = item.label.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(item);
      }
    }
    return merged;
  }, [localMatches, liveResults]);

  const handleSelectPlace = (place: PlaceSuggestion) => {
    setStreet(place.street);
    setArea(place.area);
    setCity(place.city);
    setStateName(place.state);
    setPincode(place.pincode);
    setCoords({ lat: place.lat, lng: place.lng });
    setPinPos({ x: place.x, y: place.y });
    setSearchQuery(place.label);
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));

    const baseLat = coords.lat || 19.2967;
    const baseLng = coords.lng || 73.0631;
    const newLat = Number((baseLat + (0.5 - yPct / 100) * 0.04).toFixed(4));
    const newLng = Number((baseLng + (xPct / 100 - 0.5) * 0.04).toFixed(4));

    setPinPos({ x: xPct, y: yPct });
    setCoords({ lat: newLat, lng: newLng });

    if (!street || street.startsWith('Pinned Location')) {
      setStreet(`Pinned Location (${newLat}°N, ${newLng}°E)`);
    }
  };

  const handleUseCurrentLocation = () => {
    setLocatingGps(true);
    const applyFallback = () => {
      handleSelectPlace(GOOGLE_PLACE_PRESETS[0]);
      setLocatingGps(false);
    };

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          setCoords({
            lat: Number(pos.coords.latitude.toFixed(4)),
            lng: Number(pos.coords.longitude.toFixed(4))
          });
          setPinPos({ x: 50, y: 50 });
          if (!street) setStreet('Current GPS Location Pin');
          setLocatingGps(false);
        },
        () => applyFallback(),
        { timeout: 3500 }
      );
    } else {
      applyFallback();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!street.trim() || !area.trim() || !pincode.trim()) return;
    onSaveAddress({
      id: `addr-${Date.now()}`,
      type,
      name: name.trim() || defaultName,
      phone: phone.trim() || defaultPhone,
      street: street.trim(),
      area: area.trim(),
      city: city.trim() || 'Mumbai',
      state: stateName.trim() || 'Maharashtra',
      pincode: pincode.trim(),
      isDefault
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Delivery Address"
      subtitle="Search any street, area, or pincode (e.g. 421302, Dargha Road) or drop a pin directly on the map"
      icon={<MapPin className="w-5 h-5 text-[#86600A] dark:text-[#F4C24A]" />}
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Mode Switcher: Google Maps Search vs Direct Map Pin */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex p-1 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)]">
            <button
              type="button"
              onClick={() => setMapMode('search')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                mapMode === 'search'
                  ? 'bg-[#F4C24A] text-[#1F1F24] shadow-2xs'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Google Maps Search</span>
            </button>
            <button
              type="button"
              onClick={() => setMapMode('pin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                mapMode === 'pin'
                  ? 'bg-[#F4C24A] text-[#1F1F24] shadow-2xs'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Drop Pin Directly on Map</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={locatingGps}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Crosshair className={`w-3.5 h-3.5 ${locatingGps ? 'animate-spin' : ''}`} />
            <span>{locatingGps ? 'Locating...' : 'Use Current GPS'}</span>
          </button>
        </div>

        {/* Google Maps Search Input & Suggestions */}
        {mapMode === 'search' && (
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search road, locality, or pincode (e.g. Dargha Road, Bhiwandi, 421302)..."
                className="w-full pl-10 pr-9 py-2.5 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] placeholder-[var(--muted)] focus:outline-hidden focus:border-[#F4C24A]"
              />
              {isSearchingLive && (
                <Loader2 className="w-4 h-4 text-[#F4C24A] animate-spin absolute right-3 top-3" />
              )}
            </div>

            <div className="max-h-36 overflow-y-auto rounded-xl border border-[var(--edge)] bg-[var(--card)] divide-y divide-[var(--hair)]">
              {combinedSuggestions.length > 0 ? (
                combinedSuggestions.map((place, idx) => (
                  <button
                    key={`${place.label}-${idx}`}
                    type="button"
                    onClick={() => handleSelectPlace(place)}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#F4C24A]/10 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 text-[var(--ink)] font-medium truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#86600A] dark:text-[#F4C24A] shrink-0" />
                      <span className="truncate">{place.label}</span>
                    </span>
                    <span className="text-[10px] font-mono text-[var(--muted)] shrink-0">
                      {place.city} • {place.pincode}
                    </span>
                  </button>
                ))
              ) : (
                <div className="p-3 text-center space-y-1.5">
                  <p className="text-xs text-[var(--muted)]">
                    Address not found in suggestions?
                  </p>
                  <button
                    type="button"
                    onClick={() => setMapMode('pin')}
                    className="text-xs font-bold text-[#86600A] dark:text-[#F4C24A] hover:underline cursor-pointer"
                  >
                    Switch to Direct Map Pin Picker →
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Interactive Clickable Map Canvas */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
            <span className="font-semibold flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              {mapMode === 'pin'
                ? 'Click anywhere on the map to drop your exact delivery pin'
                : 'Live Map Pin Preview (Click to fine-tune location)'}
            </span>
            <span className="font-mono text-[10px] bg-black/5 dark:bg-white/5 px-2 py-0.5 rounded-md border border-[var(--hair)]">
              {city} ({pincode}) • {coords.lat}° N, {coords.lng}° E
            </span>
          </div>

          <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleMapClick?.(e as any); } }}
            onClick={handleMapClick}
            className={`relative w-full ${
              mapMode === 'pin' ? 'h-52' : 'h-32'
            } rounded-2xl border border-[var(--edge)] overflow-hidden cursor-crosshair select-none transition-all bg-[#e9eff5] dark:bg-[#1a202c]`}
          >
            {/* Simulated Street Grid & Landmarks */}
            <div
              className="absolute inset-0 transition-transform duration-300"
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: `${pinPos.x}% ${pinPos.y}%` }}
            >
              <div
                className="absolute inset-0 opacity-35 dark:opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
                  backgroundSize: '36px 36px'
                }}
              />
              <div className="absolute top-1/3 left-0 right-0 h-2.5 bg-amber-200/80 dark:bg-amber-500/25 -rotate-2" />
              <div className="absolute top-0 bottom-0 left-1/2 w-2.5 bg-white/90 dark:bg-slate-600/60 rotate-6" />
              <div className="absolute top-2/3 left-0 right-0 h-2 bg-white/80 dark:bg-slate-600/50 rotate-1" />
              <div className="absolute top-0 bottom-0 left-0 w-1/6 bg-sky-300/35 dark:bg-sky-500/15 border-r border-sky-400/30" />

              {/* Dynamic Locality Labels */}
              <div
                style={{ left: `${Math.min(82, Math.max(18, pinPos.x))}%`, top: `${Math.min(85, pinPos.y + 16)}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              >
                <span className="px-2 py-0.5 rounded bg-white/90 dark:bg-black/75 text-[9.5px] font-bold text-slate-800 dark:text-slate-100 shadow-2xs border border-black/10">
                  {area || city} • {pincode}
                </span>
              </div>
            </div>

            {/* Dropped Delivery Pin */}
            <div
              style={{ left: `${pinPos.x}%`, top: `${pinPos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-full pointer-events-none transition-all duration-200 z-10"
            >
              <div className="flex flex-col items-center">
                <div className="px-2 py-0.5 rounded-md bg-[#1F1F24] text-[#F4C24A] text-[9px] font-bold shadow-md mb-1 whitespace-nowrap">
                  {city || 'Delivery Pin'}
                </div>
                <div className="w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg ring-4 ring-rose-500/30">
                  <MapPin className="w-4 h-4 fill-current" />
                </div>
              </div>
            </div>

            {/* Zoom Controls */}
            <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); } }}
              className="absolute bottom-2.5 right-2.5 flex flex-col gap-1 z-20"
              onClick={e => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setZoomLevel(z => Math.min(1.6, Number((z + 0.2).toFixed(1))))}
                className="w-7 h-7 rounded-lg bg-[var(--card-solid)] border border-[var(--edge)] flex items-center justify-center text-[var(--ink)] hover:border-[#F4C24A] shadow-xs cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(z => Math.max(1, Number((z - 0.2).toFixed(1))))}
                className="w-7 h-7 rounded-lg bg-[var(--card-solid)] border border-[var(--edge)] flex items-center justify-center text-[var(--ink)] hover:border-[#F4C24A] shadow-xs cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Address Details Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="sm:col-span-2 flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)] mr-1">Save As:</span>
            {([
              { id: 'Home', icon: Home },
              { id: 'Work', icon: Briefcase },
              { id: 'Parents', icon: Heart }
            ] as const).map(opt => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setType(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                    type === opt.id
                      ? 'bg-[#F4C24A] text-[#1F1F24] border-[#d6a536]'
                      : 'bg-black/5 dark:bg-white/5 text-[var(--muted)] border-[var(--edge)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{opt.id}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1">
            <label htmlFor="field-addressmappickermodal-621" className="text-[11px] font-bold text-[var(--muted)] uppercase">Recipient Name *</label>
            <input id="field-addressmappickermodal-621"
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="field-addressmappickermodal-632" className="text-[11px] font-bold text-[var(--muted)] uppercase">Contact Phone *</label>
            <input id="field-addressmappickermodal-632"
              type="tel"
              required
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] font-mono focus:outline-hidden focus:border-[#F4C24A]"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label htmlFor="field-addressmappickermodal-643" className="text-[11px] font-bold text-[var(--muted)] uppercase">Flat / Building / Street Address *</label>
            <input id="field-addressmappickermodal-643"
              type="text"
              required
              placeholder="e.g. Dargha Road, Near Nizampura"
              value={street}
              onChange={e => setStreet(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="field-addressmappickermodal-655" className="text-[11px] font-bold text-[var(--muted)] uppercase">Area / Locality *</label>
            <input id="field-addressmappickermodal-655"
              type="text"
              required
              placeholder="e.g. Dargha Road / Nizampura"
              value={area}
              onChange={e => setArea(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label htmlFor="field-addressmappickermodal-668" className="text-[11px] font-bold text-[var(--muted)] uppercase">City *</label>
              <input id="field-addressmappickermodal-668"
                type="text"
                required
                value={city}
                onChange={e => setCity(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] focus:outline-hidden focus:border-[#F4C24A]"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="field-addressmappickermodal-678" className="text-[11px] font-bold text-[var(--muted)] uppercase">Pincode *</label>
              <input id="field-addressmappickermodal-678"
                type="text"
                required
                maxLength={6}
                value={pincode}
                onChange={e => handlePincodeChange(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--edge)] text-[var(--ink)] font-mono focus:outline-hidden focus:border-[#F4C24A]"
              />
            </div>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-[var(--ink)] font-medium cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={e => setIsDefault(e.target.checked)}
            className="rounded accent-[#F4C24A] cursor-pointer"
          />
          <span>Set as default delivery address</span>
        </label>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--hair)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--edge)] text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#F4C24A] hover:bg-[#e0b040] text-[#1F1F24] font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Save Address</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
