
import React, { useState, useRef, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { getBusinessAssistantResponse } from '../services/geminiService';
import { Message } from '../types';
import Markdown from 'react-markdown';

const SupportAgent: React.FC = () => {
  const { produits, ventes, clients, factures } = useShop();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Bonjour ! Je suis votre assistant Smart Retail. Je peux analyser vos ventes, vos stocks, vos dettes ou vos clients. Comment puis-je vous aider aujourd'hui ?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const context = {
        produits,
        ventes,
        clients,
        factures,
        date: new Date().toISOString()
      };
      const response = await getBusinessAssistantResponse(messages, input, JSON.stringify(context));
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Désolé, j'ai rencontré une erreur lors de l'analyse de vos données." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-180px)] flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black tracking-tighter text-black uppercase flex items-center gap-3">
            <i className="fas fa-robot text-blue-600"></i>
            Ask My Shop
          </h2>
          <p className="text-slate-500 text-sm font-medium">Intelligence Artificielle au service de votre rentabilité.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 rounded-xl border border-blue-500/20">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">IA Analytique Active</span>
        </div>
      </div>

      <div className="flex-1 glass-card rounded-3xl overflow-hidden flex flex-col relative">
        {/* Background Decoration */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar relative z-10">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-5 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                  : 'bg-slate-100 border border-slate-200 text-slate-700'
              }`}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2 opacity-50">
                    <i className="fas fa-robot text-[10px]"></i>
                    <span className="text-[9px] font-black uppercase tracking-widest">Assistant IA</span>
                  </div>
                )}
                <div className="markdown-body">
                  <Markdown>{msg.content}</Markdown>
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 border border-slate-200 p-5 rounded-2xl flex items-center gap-3">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Analyse en cours...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-6 glass border-t border-slate-200 relative z-10">
          <form onSubmit={handleSend} className="flex gap-4">
            <input 
              className="flex-1 bg-slate-100 border border-slate-200 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium text-black placeholder:text-slate-400 transition-all"
              placeholder="Ex: Quel est le produit le plus rentable ce mois-ci ?"
              value={input}
              onChange={e => setInput(e.target.value)}
            />
            <button 
              type="submit"
              disabled={isLoading || !input.trim()}
              className="w-14 h-14 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-2xl flex items-center justify-center transition-all shadow-lg shadow-blue-500/20"
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Top ventes', 'Stock critique', 'Dettes clients', 'Marge globale'].map(tag => (
              <button 
                key={tag}
                onClick={() => setInput(tag)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-[9px] font-black text-slate-500 hover:text-blue-600 uppercase tracking-widest transition-all"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportAgent;
