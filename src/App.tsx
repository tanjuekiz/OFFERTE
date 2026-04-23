/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Search, Send, TrendingDown, ClipboardCheck, Sparkles, Loader2, Plus, Trash2, Printer, Share2 } from 'lucide-react';
import { generateQuote, type Quote } from './services/geminiService';
import { cn } from './lib/utils';

export default function App() {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!description.trim()) return;
    setLoading(true);
    setQuote(null);
    setError(null);
    console.log("Genereren gestart...");
    try {
      const result = await generateQuote(description);
      console.log("Resultaat ontvangen:", result);
      setQuote(result);
    } catch (err: any) {
      console.error("Fout tijdens genereren:", err);
      const errorMessage = err.message || 'Er is iets misgegaan bij het genereren van de offerte.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!quote) return;
    const itemsText = quote.items.map(item => `- ${item.description}: €${item.unitPrice.toFixed(2)} x ${item.quantity} = €${item.total.toFixed(2)}`).join('\n');
    const shareText = `Offerte: ${quote.title}\n\n${quote.summary}\n\nTotaal: €${quote.finalPrice.toFixed(2)}\n\nGenereer je eigen offertes op: ${window.location.href}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Offerte: ${quote.title}`,
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Share failed', err);
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  const copyToClipboard = () => {
    if (!quote) return;
    const itemsText = quote.items.map(item => `- ${item.description}: €${item.unitPrice.toFixed(2)} x ${item.quantity} = €${item.total.toFixed(2)}`).join('\n');
    const text = `Offerte: ${quote.title}\n\n${quote.summary}\n\nItems:\n${itemsText}\n\nSubtotaal: €${quote.subtotal.toFixed(2)}\nBTW: €${quote.taxAmount.toFixed(2)}\nTotaal: €${quote.total.toFixed(2)}\nKorting: €${quote.competitiveDiscount.toFixed(2)}\nEindbedrag: €${quote.finalPrice.toFixed(2)}\n\nRedenering: ${quote.reasoning}`;
    navigator.clipboard.writeText(text);
    alert('Offerte tekst gekopieerd naar klembord!');
  };

  const handlePrint = () => {
    window.print();
  };

  const reset = () => {
    setQuote(null);
    setDescription('');
    setError(null);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden text-slate-800">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col no-print">
        <div className="p-6 flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white">SQ</div>
          <span className="text-xl font-semibold tracking-tight">SmartQuote</span>
        </div>
        <nav className="flex-1 px-4 space-y-1 pt-4">
          <button 
            onClick={reset}
            className={cn(
              "w-full p-3 rounded-lg flex items-center space-x-3 transition-colors",
              !quote ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
            )}
          >
            <Plus className="w-5 h-5" />
            <span>Nieuwe Offerte</span>
          </button>
          <div className="p-3 text-slate-400 hover:text-white transition-colors flex items-center space-x-3 cursor-not-allowed opacity-50">
            <ClipboardCheck className="w-5 h-5" />
            <span>Archief</span>
          </div>
          <div className="p-3 text-slate-400 hover:text-white transition-colors flex items-center space-x-3 cursor-not-allowed opacity-50">
            <Share2 className="w-5 h-5" />
            <span>Klanten</span>
          </div>
        </nav>
        <div className="p-6 border-t border-slate-800 text-sm">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold shrink-0">TV</div>
            <div className="overflow-hidden">
              <p className="font-medium truncate">Tanjue Kiz</p>
              <p className="text-slate-500 text-xs truncate">Premium Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 no-print">
          <h1 className="text-lg font-semibold truncate capitalize">
            {quote ? quote.title : "Concept Offerte Creation"}
          </h1>
          <div className="flex items-center space-x-4">
            {quote && (
              <>
                <button 
                  onClick={handlePrint}
                  className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-2"
                >
                  <Printer size={18} />
                  Printen
                </button>
                <button 
                  onClick={handleShare}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95 flex items-center gap-2"
                >
                  <Send size={18} />
                  Delen & Verzenden
                </button>
              </>
            )}
            {!quote && (
              <div className="text-xs text-slate-400 italic">Bezig met opstellen...</div>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 print:block print:p-0">
          {/* Input Section */}
          <section className="space-y-6 no-print">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex justify-between items-center">
                <label className="block text-sm font-semibold text-slate-500 uppercase tracking-wider">Project Omschrijving</label>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setDescription('10 zonnepanelen Longi 400WP, montagesysteem plat dak, SolarEdge SE3000H omvormer, inclusief installatie en meterkast aanpassing.')}
                    className="text-[10px] text-blue-600 font-bold hover:underline"
                  >
                    Solar
                  </button>
                  <button 
                    onClick={() => setDescription('Warmtepomp hybride Daikin Altherma 3, inclusief installatie en materiaal, voor een tussenwoning.')}
                    className="text-[10px] text-blue-600 font-bold hover:underline"
                  >
                    Warmtepomp
                  </button>
                </div>
              </div>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 leading-relaxed transition-all resize-none" 
                placeholder="Bijv: Ik wil 12 Longi zonnepanelen installeren op een plat dak..."
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-blue-600 flex items-center">
                  <Sparkles className="w-4 h-4 mr-1" />
                  AI Automatisch scannen actief
                </span>
                <button 
                  onClick={handleGenerate}
                  disabled={loading || !description.trim()}
                  className={cn(
                    "px-6 py-2 bg-blue-600 text-white rounded-lg font-bold shadow-lg transition-all flex items-center gap-2",
                    loading ? "opacity-70 cursor-not-allowed" : "shadow-blue-200 hover:bg-blue-700 active:scale-95"
                  )}
                >
                  {loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
                  Stel Offerte Op
                </button>
              </div>
              {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
            </div>

            {quote && (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <label className="block text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Marktvergelijking</label>
                <div className="space-y-3">
                  {quote.comparisons.map((comp, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm p-3 bg-slate-50 rounded-lg">
                      <span className="text-slate-600">{comp.provider}</span>
                      <span className="font-medium text-slate-900">€ {comp.price.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center text-sm p-4 bg-green-50 border border-green-100 rounded-lg">
                    <span className="text-green-800 font-bold italic">Jouw Scherpe Prijs</span>
                    <span className="text-green-800 font-bold text-lg">€ {quote.finalPrice.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Output Section (The actual Offer) */}
          <section className="space-y-6 print:m-0 print:border-none print:shadow-none">
            <AnimatePresence mode="wait">
              {!quote && !loading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full min-h-[500px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center text-slate-400 no-print"
                >
                  <FileText size={48} className="mb-4 opacity-20" />
                  <p className="italic">Gegenereerde artikelen en kosten verschijnen hier na analyse...</p>
                </motion.div>
              )}

              {loading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-full flex flex-col space-y-6 animate-pulse no-print"
                >
                  <div className="h-4 w-1/2 bg-slate-100 rounded" />
                  <div className="space-y-4">
                    <div className="h-16 w-full bg-slate-50 rounded-xl" />
                    <div className="h-16 w-full bg-slate-50 rounded-xl" />
                    <div className="h-16 w-full bg-slate-50 rounded-xl" />
                  </div>
                  <div className="mt-auto h-24 w-full bg-blue-50 rounded-xl" />
                </motion.div>
              )}

              {quote && !loading && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 h-full flex flex-col print:shadow-none print:border-none print:p-0"
                >
                  <div className="flex justify-between items-start mb-6">
                    <label className="block text-sm font-semibold text-slate-500 uppercase tracking-widest">Gevonden Artikelen & Kosten</label>
                    <span className="text-[10px] font-mono text-slate-400">REF: {Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
                  </div>

                  <div className="flex-1 space-y-6">
                    {quote.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-start pb-4 border-b border-slate-100">
                        <div>
                          <h4 className="font-semibold text-slate-800">{item.quantity}x {item.description}</h4>
                          <p className="text-xs text-slate-400 font-mono italic">
                            {item.category === 'product' ? 'Product / Materiaal' : 
                             item.category === 'installation' ? 'Installatie & Arbeid' : 'Overig'}
                          </p>
                        </div>
                        <span className="font-medium text-slate-900 whitespace-nowrap ml-4">
                          € {item.total.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-8 pt-8 border-t-2 border-dashed border-slate-200">
                    <div className="flex justify-between items-center mb-2 text-sm">
                      <span className="text-slate-500">Subtotaal</span>
                      <span className="font-medium">€ {quote.subtotal.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between items-center mb-4 text-sm">
                      <span className="text-slate-500">BTW (21%)</span>
                      <span className="font-medium">€ {quote.taxAmount.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex flex-col gap-2 bg-blue-50 p-6 rounded-xl border border-blue-100">
                      <div className="flex justify-between items-center">
                        <span className="text-blue-900 font-bold text-lg">Totaalbedrag</span>
                        <span className="text-blue-900 font-bold text-2xl">€ {quote.total.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-blue-600 font-semibold border-t border-blue-200 pt-2 italic">
                        <span>Comp. Discount</span>
                        <span>- € {quote.competitiveDiscount.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between items-center border-t-2 border-white pt-2">
                        <span className="text-blue-900 font-black text-xl">Scherpe Prijs</span>
                        <span className="text-blue-900 font-black text-3xl">€ {quote.finalPrice.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 text-[10px] text-slate-400 leading-relaxed italic no-print">
                    * Deze offerte is gebaseerd op real-time AI marktanalyse en is 14 dagen geldig. {quote.reasoning}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>
    </div>
  );
}
