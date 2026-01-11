
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface LegalDocument {
  id: string;
  title: string;
  category: string;
  content: string;
  details: string;
  formatType: 'Contract' | 'Notice' | 'Affidavit' | 'Agreement' | 'Letter';
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  documents: LegalDocument[];
  createdAt: Date;
}
