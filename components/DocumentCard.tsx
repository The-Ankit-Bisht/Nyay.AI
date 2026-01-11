
import React from 'react';
import { Download, ExternalLink, FileText, Info } from 'lucide-react';
import { LegalDocument } from '../types';

interface DocumentCardProps {
  doc: LegalDocument;
  onView: (doc: LegalDocument) => void;
}

const DocumentCard: React.FC<DocumentCardProps> = ({ doc, onView }) => {
  const downloadDoc = () => {
    const element = document.createElement("a");
    const file = new Blob([doc.content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${doc.title.replace(/\s+/g, '_').toLowerCase()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'Contract': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Notice': return 'bg-rose-50 text-rose-700 border-rose-100';
      case 'Agreement': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow group flex flex-col h-full">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-xl bg-indigo-50 text-indigo-600`}>
          <FileText className="w-6 h-6" />
        </div>
        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full border ${getBadgeColor(doc.formatType)}`}>
          {doc.formatType}
        </span>
      </div>

      <h3 className="text-lg font-bold text-slate-800 mb-1 group-hover:text-indigo-600 transition-colors line-clamp-1">{doc.title}</h3>
      <p className="text-xs text-slate-500 mb-4 line-clamp-1">{doc.category}</p>

      <div className="bg-slate-50 rounded-lg p-3 mb-5 flex-1">
        <div className="flex items-start space-x-2">
          <Info className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
            {doc.details}
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-2 mt-auto">
        <button
          onClick={() => onView(doc)}
          className="flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-xl bg-slate-100 text-slate-700 font-medium text-sm hover:bg-slate-200 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          <span>View</span>
        </button>
        <button
          onClick={downloadDoc}
          className="flex-shrink-0 p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm"
          title="Download Document"
        >
          <Download className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default DocumentCard;
