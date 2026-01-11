
import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, FilePlus, X, ChevronRight, AlertCircle } from 'lucide-react';
import Layout from './components/Layout';
import ChatBubble from './components/ChatBubble';
import DocumentCard from './components/DocumentCard';
import { Message, LegalDocument } from './types';
import { getLegalAdvice, generateLegalDocument } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'docs'>('chat');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm Nyay.AI, your AI legal assistant. How can I help you today? I can provide preliminary guidance on legal matters and generate document templates for you.",
      timestamp: new Date()
    }
  ]);
  const [documents, setDocuments] = useState<LegalDocument[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingDoc, setIsGeneratingDoc] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<LegalDocument | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const response = await getLegalAdvice(history, inputValue);
      
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error processing your request. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateDocFromContext = async () => {
    // Generate doc based on the last user message or context
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
    if (!lastUserMessage) return;

    setIsGeneratingDoc(true);
    try {
      const doc = await generateLegalDocument(lastUserMessage.content);
      if (doc) {
        setDocuments(prev => [doc, ...prev]);
        setActiveTab('docs');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingDoc(false);
    }
  };

  const handleNewChat = () => {
    setMessages([{
      id: Date.now().toString(),
      role: 'assistant',
      content: "Ready for a new consultation. How can I assist you?",
      timestamp: new Date()
    }]);
    setActiveTab('chat');
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} onNewChat={handleNewChat}>
      {activeTab === 'chat' ? (
        <div className="flex flex-col h-full bg-slate-50">
          {/* Chat Header */}
          <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Legal Consultation</h2>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-xs text-slate-500 font-medium">Nyay.AI is online</span>
              </div>
            </div>
            
            <button
              onClick={handleGenerateDocFromContext}
              disabled={isGeneratingDoc || messages.length < 2}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                isGeneratingDoc || messages.length < 2
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-white text-indigo-600 border border-indigo-100 hover:bg-indigo-50 active:scale-95'
              }`}
            >
              {isGeneratingDoc ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FilePlus className="w-4 h-4" />
              )}
              <span>Draft Document</span>
            </button>
          </header>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 custom-scrollbar">
            <div className="max-w-4xl mx-auto">
              <div className="mb-8 text-center">
                <div className="inline-block bg-slate-200/50 text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-full">
                  Consultation Started • {new Date().toLocaleDateString()}
                </div>
              </div>
              
              {messages.map((msg) => (
                <ChatBubble key={msg.id} role={msg.role} content={msg.content} />
              ))}
              
              {isLoading && (
                <div className="flex justify-start mb-6">
                  <div className="flex flex-row space-x-3 items-center">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 text-white animate-spin" />
                    </div>
                    <span className="text-xs text-slate-400 font-medium animate-pulse">Nyay.AI is thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4 md:p-6 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="max-w-4xl mx-auto relative">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Describe your legal concern or request a document..."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-6 pr-14 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-inner"
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isLoading}
                className={`absolute right-2 top-2 bottom-2 w-10 md:w-12 rounded-xl flex items-center justify-center transition-all ${
                  inputValue.trim() && !isLoading 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95' 
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="max-w-4xl mx-auto text-[10px] text-slate-400 mt-3 text-center px-4 leading-relaxed">
              Nyay.AI is an experimental legal assistant. All guidance is based on general principles. Always verify with local laws.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col h-full bg-slate-50">
          <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10">
            <h2 className="text-lg font-bold text-slate-800">Document Repository</h2>
            <p className="text-xs text-slate-500 font-medium">Manage and export your generated legal templates</p>
          </header>

          <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
            <div className="max-w-6xl mx-auto">
              {documents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                    <FilePlus className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-700 mb-2">No documents yet</h3>
                  <p className="text-slate-500 max-w-sm mb-8">
                    Ask Nyay.AI to draft a document in the chat, or use the "Draft Document" button during a consultation.
                  </p>
                  <button
                    onClick={() => setActiveTab('chat')}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center space-x-2"
                  >
                    <span>Start Chatting</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {documents.map((doc) => (
                    <DocumentCard 
                      key={doc.id} 
                      doc={doc} 
                      onView={(d) => setSelectedDoc(d)} 
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl flex flex-col animate-in fade-in zoom-in duration-300">
            <header className="p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0">
              <div>
                <h3 className="text-xl font-bold text-slate-800">{selectedDoc.title}</h3>
                <div className="flex items-center space-x-3 mt-1">
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">
                    {selectedDoc.formatType}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">{selectedDoc.category}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedDoc(null)}
                className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-400"
              >
                <X className="w-6 h-6" />
              </button>
            </header>
            
            <div className="flex-1 overflow-y-auto p-8 bg-slate-50 custom-scrollbar">
              <div className="max-w-3xl mx-auto">
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-8 flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                  <div className="text-xs text-amber-800 leading-relaxed">
                    <p className="font-bold mb-1">Nyay.AI Note:</p>
                    {selectedDoc.details}
                  </div>
                </div>

                <div className="bg-white p-10 shadow-sm border border-slate-200 rounded-lg font-mono text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
                  {selectedDoc.content}
                </div>
              </div>
            </div>
            
            <footer className="p-6 border-t border-slate-100 bg-white flex justify-end space-x-4">
              <button
                onClick={() => setSelectedDoc(null)}
                className="px-6 py-2.5 rounded-xl text-slate-600 font-bold hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const element = document.createElement("a");
                  const file = new Blob([selectedDoc.content], { type: 'text/plain' });
                  element.href = URL.createObjectURL(file);
                  element.download = `${selectedDoc.title.replace(/\s+/g, '_').toLowerCase()}.txt`;
                  document.body.appendChild(element);
                  element.click();
                  document.body.removeChild(element);
                }}
                className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
              >
                Download as .TXT
              </button>
            </footer>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
