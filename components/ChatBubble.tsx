
import React, { useState } from 'react';
import { Copy, Check, User, Bot } from 'lucide-react';
import ReactMarkdown from 'https://esm.sh/react-markdown';

interface ChatBubbleProps {
  role: 'user' | 'assistant';
  content: string;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ role, content }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isAssistant = role === 'assistant';

  return (
    <div className={`flex w-full mb-6 ${isAssistant ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] md:max-w-[70%] ${isAssistant ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 ${
          isAssistant ? 'bg-indigo-600 mr-3' : 'bg-slate-200 ml-3'
        }`}>
          {isAssistant ? <Bot className="w-5 h-5 text-white" /> : <User className="w-5 h-5 text-slate-600" />}
        </div>

        <div className="relative group">
          <div className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
            isAssistant 
              ? 'bg-white text-slate-800 border border-slate-200' 
              : 'bg-indigo-600 text-white'
          }`}>
            <div className="prose prose-slate max-w-none">
              <ReactMarkdown 
                components={{
                  h1: ({node, ...props}) => <h1 className="text-lg font-bold mb-2" {...props} />,
                  h2: ({node, ...props}) => <h2 className="text-md font-bold mb-2 mt-4" {...props} />,
                  p: ({node, ...props}) => <p className="mb-3 last:mb-0" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc ml-4 mb-3" {...props} />,
                  li: ({node, ...props}) => <li className="mb-1" {...props} />,
                  code: ({node, ...props}) => <code className="bg-slate-100 text-indigo-700 px-1 rounded" {...props} />
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
            
            <button
              onClick={handleCopy}
              className={`absolute -top-2 ${isAssistant ? '-right-2' : '-left-2'} p-1.5 rounded-lg bg-white shadow-md border border-slate-100 text-slate-400 hover:text-indigo-600 transition-all opacity-0 group-hover:opacity-100`}
              title="Copy to clipboard"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <span className={`text-[10px] mt-1 block font-medium uppercase tracking-wider ${
            isAssistant ? 'text-slate-400 text-left' : 'text-slate-400 text-right'
          }`}>
            {isAssistant ? 'Nyay.AI Assistant' : 'You'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
