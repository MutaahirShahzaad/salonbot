/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Phone, 
  PhoneOff, 
  Calendar, 
  Clock, 
  User, 
  Scissors, 
  MapPin, 
  Info, 
  ChevronRight,
  Sparkles,
  LayoutDashboard,
  Mic,
  MicOff
} from 'lucide-react';
import { useSalonLiveAPI } from './useSalonLiveAPI';

export default function App() {
  const [view, setView] = useState<'reception' | 'admin'>('reception');
  const { isConnected, isConnecting, error, connect, disconnect } = useSalonLiveAPI();
  const [bookings, setBookings] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);

  useEffect(() => {
    if (view === 'admin') {
      fetchBookings();
      fetchServices();
    }
  }, [view]);

  const fetchBookings = async () => {
    const res = await fetch('/api/bookings');
    const data = await res.json();
    setBookings(data);
  };

  const fetchServices = async () => {
    const res = await fetch('/api/services');
    const data = await res.json();
    setServices(data);
  };

  return (
    <div className="min-h-screen aura-gradient flex flex-col">
      {/* Navigation */}
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-[#5A5A40] rounded-full flex items-center justify-center text-white">
            <Sparkles size={20} />
          </div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">Aura Salon</h1>
        </div>
        
        <div className="flex gap-4">
          <button 
            onClick={() => setView('reception')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${view === 'reception' ? 'bg-[#5A5A40] text-white' : 'text-[#5A5A40] hover:bg-white/50'}`}
          >
            Reception
          </button>
          <button 
            onClick={() => setView('admin')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${view === 'admin' ? 'bg-[#5A5A40] text-white' : 'text-[#5A5A40] hover:bg-white/50'}`}
          >
            Dashboard
          </button>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6">
        <AnimatePresence mode="wait">
          {view === 'reception' ? (
            <motion.div 
              key="reception"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid lg:grid-cols-2 gap-12 items-center min-h-[70vh]"
            >
              {/* Left Side: Brand & Info */}
              <div className="space-y-8">
                <div className="space-y-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-[#5A5A40]/60">24/7 AI Receptionist</span>
                  <h2 className="text-6xl font-serif font-light leading-tight">
                    Experience <br />
                    <span className="italic">Effortless</span> Luxury
                  </h2>
                  <p className="text-lg text-[#1a1a1a]/70 max-w-md">
                    Our AI receptionist Aura is here to help you book your next appointment, 
                    answer your questions, and ensure your experience is seamless.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="p-6 bg-white rounded-3xl shadow-sm border border-black/5">
                    <MapPin className="text-[#5A5A40] mb-4" size={24} />
                    <h3 className="font-medium mb-1">Our Location</h3>
                    <p className="text-sm text-[#1a1a1a]/60">123 Serenity Lane, Wellness District</p>
                  </div>
                  <div className="p-6 bg-white rounded-3xl shadow-sm border border-black/5">
                    <Clock className="text-[#5A5A40] mb-4" size={24} />
                    <h3 className="font-medium mb-1">Opening Hours</h3>
                    <p className="text-sm text-[#1a1a1a]/60">Mon-Sat: 9am - 8pm</p>
                  </div>
                </div>
              </div>

              {/* Right Side: Voice Interface */}
              <div className="flex flex-col items-center justify-center">
                <div className="relative w-80 h-80 flex items-center justify-center">
                  {/* Animated Rings */}
                  <AnimatePresence>
                    {isConnected && (
                      <>
                        <motion.div 
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1.5, opacity: 0.1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          transition={{ repeat: Infinity, duration: 3, ease: "easeOut" }}
                          className="absolute inset-0 bg-[#5A5A40] rounded-full"
                        />
                        <motion.div 
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1.2, opacity: 0.2 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          transition={{ repeat: Infinity, duration: 2, ease: "easeOut", delay: 0.5 }}
                          className="absolute inset-0 bg-[#5A5A40] rounded-full"
                        />
                      </>
                    )}
                  </AnimatePresence>

                  {/* Main Button */}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={isConnected ? disconnect : connect}
                    disabled={isConnecting}
                    className={`relative z-10 w-64 h-64 rounded-full flex flex-col items-center justify-center gap-4 shadow-2xl transition-colors duration-500 ${
                      isConnected 
                        ? 'bg-[#1a1a1a] text-white' 
                        : 'bg-white text-[#1a1a1a]'
                    }`}
                  >
                    {isConnecting ? (
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#5A5A40] border-t-transparent" />
                    ) : isConnected ? (
                      <>
                        <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mb-2">
                          <PhoneOff size={32} />
                        </div>
                        <span className="font-medium tracking-wide">End Call</span>
                        <div className="flex gap-1 mt-2">
                          {[1, 2, 3].map(i => (
                            <motion.div 
                              key={i}
                              animate={{ height: [8, 24, 8] }}
                              transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.2 }}
                              className="w-1 bg-white/40 rounded-full"
                            />
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-16 h-16 bg-[#5A5A40] rounded-full flex items-center justify-center mb-2">
                          <Phone size={32} className="text-white" />
                        </div>
                        <span className="font-medium tracking-wide">Call Aura</span>
                        <span className="text-xs text-[#1a1a1a]/40">AI Receptionist</span>
                      </>
                    )}
                  </motion.button>
                </div>

                <div className="mt-12 text-center">
                  <AnimatePresence>
                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="mb-4 p-4 bg-red-50 text-red-600 rounded-2xl text-sm border border-red-100 max-w-xs mx-auto"
                      >
                        {error}
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  <p className="text-sm font-medium text-[#5A5A40]">
                    {isConnected ? "Aura is listening..." : isConnecting ? "Connecting to Aura..." : "Tap to start a conversation"}
                  </p>
                  {isConnected && (
                    <p className="text-xs text-[#1a1a1a]/40 mt-2 max-w-xs">
                      Try asking: "What services do you offer?" or "I'd like to book a haircut for tomorrow."
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="admin"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-4xl font-serif font-medium">Dashboard</h2>
                  <p className="text-[#1a1a1a]/60">Manage your salon's bookings and services.</p>
                </div>
                <div className="flex gap-4">
                  <div className="px-6 py-4 bg-white rounded-2xl shadow-sm border border-black/5 text-center">
                    <span className="block text-2xl font-semibold">{bookings.length}</span>
                    <span className="text-xs uppercase tracking-wider text-[#1a1a1a]/40">Total Bookings</span>
                  </div>
                  <div className="px-6 py-4 bg-white rounded-2xl shadow-sm border border-black/5 text-center">
                    <span className="block text-2xl font-semibold">{services.length}</span>
                    <span className="text-xs uppercase tracking-wider text-[#1a1a1a]/40">Services</span>
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-8">
                {/* Bookings List */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="text-xl font-serif font-medium flex items-center gap-2">
                    <Calendar size={20} className="text-[#5A5A40]" />
                    Recent Bookings
                  </h3>
                  <div className="bg-white rounded-3xl shadow-sm border border-black/5 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-bottom border-black/5 bg-black/[0.02]">
                            <th className="px-6 py-4 text-xs font-mono uppercase tracking-wider text-[#1a1a1a]/40">Client</th>
                            <th className="px-6 py-4 text-xs font-mono uppercase tracking-wider text-[#1a1a1a]/40">Service</th>
                            <th className="px-6 py-4 text-xs font-mono uppercase tracking-wider text-[#1a1a1a]/40">Stylist</th>
                            <th className="px-6 py-4 text-xs font-mono uppercase tracking-wider text-[#1a1a1a]/40">Date & Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                          {bookings.map((booking) => (
                            <tr key={booking.id} className="hover:bg-black/[0.01] transition-colors">
                              <td className="px-6 py-4">
                                <div className="font-medium">{booking.client_name}</div>
                                <div className="text-xs text-[#1a1a1a]/40">{booking.client_phone}</div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="px-3 py-1 bg-[#5A5A40]/10 text-[#5A5A40] rounded-full text-xs font-medium">
                                  {booking.service_name}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-sm">{booking.staff_name}</td>
                              <td className="px-6 py-4 text-sm">
                                {new Date(booking.start_time).toLocaleString([], { 
                                  month: 'short', 
                                  day: 'numeric', 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}
                              </td>
                            </tr>
                          ))}
                          {bookings.length === 0 && (
                            <tr>
                              <td colSpan={4} className="px-6 py-12 text-center text-[#1a1a1a]/40 italic">
                                No bookings found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Services Sidebar */}
                <div className="space-y-4">
                  <h3 className="text-xl font-serif font-medium flex items-center gap-2">
                    <Scissors size={20} className="text-[#5A5A40]" />
                    Our Services
                  </h3>
                  <div className="space-y-3">
                    {services.map((service) => (
                      <div key={service.id} className="p-4 bg-white rounded-2xl shadow-sm border border-black/5 flex justify-between items-center group hover:border-[#5A5A40]/30 transition-all">
                        <div>
                          <h4 className="font-medium">{service.name}</h4>
                          <p className="text-xs text-[#1a1a1a]/40">{service.duration} mins</p>
                        </div>
                        <div className="text-right">
                          <div className="font-serif font-medium text-[#5A5A40]">${service.price}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="p-8 border-t border-black/5 text-center">
        <p className="text-xs text-[#1a1a1a]/40 font-mono uppercase tracking-[0.2em]">
          Powered by Aura AI • Gemini 2.5 Native Audio
        </p>
      </footer>
    </div>
  );
}
