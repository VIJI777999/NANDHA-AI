
import React from 'react';
import { Message } from '../types';

interface ChatBubbleProps {
  message: Message;
}

declare global {
  interface Window {
    marked: any;
  }
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isModel = message.role === 'model';

  const getMarkdownText = () => {
    if (typeof window !== 'undefined' && window.marked) {
      const rawHtml = window.marked.parse(message.text || (message.imageUrl ? "" : "Processing..."));
      return { __html: rawHtml };
    }
    return { __html: message.text.replace(/\n/g, '<br/>') };
  };

  return (
    <div className={`flex w-full mb-6 ${isModel ? 'justify-start' : 'justify-end'} animate-fade-in`}>
      <div className={`flex flex-col max-w-[85%] md:max-w-[75%] ${isModel ? 'items-start' : 'items-end'}`}>
        <div
          className={`px-5 py-4 rounded-2xl shadow-xl transition-all duration-300 ${
            isModel
              ? 'glass-dark text-slate-200 rounded-tl-none border-l-2 border-indigo-500/50'
              : 'bg-indigo-600/90 text-white rounded-tr-none shadow-indigo-900/20'
          }`}
        >
          {message.imageUrl && (
            <div className="mb-4 overflow-hidden rounded-xl border border-white/10 group relative">
              <img 
                src={message.imageUrl} 
                alt="AI Generated Content" 
                className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                <p className="text-[10px] text-white/80 font-medium">Neural Generation Artifact</p>
              </div>
            </div>
          )}
          
          <div 
            className={`text-sm md:text-base prose-content leading-relaxed font-normal`}
            dangerouslySetInnerHTML={getMarkdownText()}
          />
        </div>
        <div
          className={`text-[10px] mt-2 font-medium flex items-center gap-1.5 opacity-40 px-1 ${
            isModel ? 'text-slate-400' : 'text-indigo-300'
          }`}
        >
          <span>{isModel ? 'AI Assistant' : 'You'}</span>
          <span className="w-1 h-1 rounded-full bg-current opacity-30"></span>
          <span>{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
