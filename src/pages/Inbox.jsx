import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Send, ArrowLeft } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import Button from '../components/ui/Button';
import './Inbox.css';

function timeShort(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now - d;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function Inbox() {
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();
  const toast = useToast();

  useEffect(() => { loadConversations(); }, []);

  async function loadConversations() {
    try {
      const data = await api.getConversations();
      setConversations(data);
    } catch { /* empty is fine */ } finally {
      setLoading(false);
    }
  }

  async function openConversation(convo) {
    setSelected(convo.id);
    try {
      const data = await api.getConversation(convo.id);
      setDetail(data);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch { toast.error('Failed to load conversation'); }
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!message.trim() || !selected) return;
    setSending(true);
    try {
      const msg = await api.sendMessage(selected, message.trim());
      setDetail(prev => ({ ...prev, messages: [...(prev?.messages || []), msg] }));
      setMessage('');
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch { toast.error('Failed to send message'); }
    finally { setSending(false); }
  }

  const userId = user?.id;

  return (
    <div className={`inbox-page ${selected ? 'chat-open' : ''}`}>
      {/* Conversation List */}
      <div className="inbox-list">
        <div className="inbox-list-header">
          <h1>Inbox</h1>
        </div>
        <div className="inbox-list-items">
          {loading ? (
            <div className="inbox-empty">
              <div className="inbox-empty-icon skeleton" style={{ width: 48, height: 48 }} />
            </div>
          ) : conversations.length === 0 ? (
            <div className="inbox-empty">
              <div className="inbox-empty-icon"><MessageCircle size={28} /></div>
              <p style={{ fontSize: 'var(--text-sm)' }}>No conversations yet</p>
            </div>
          ) : conversations.map(convo => (
            <div
              key={convo.id}
              className={`inbox-item ${selected === convo.id ? 'inbox-item-active' : ''}`}
              onClick={() => openConversation(convo)}
            >
              <div className="inbox-item-avatar">
                {convo.buyer_id === userId ? 'S' : 'B'}
              </div>
              <div className="inbox-item-content">
                <div className="inbox-item-name">
                  {convo.buyer_id === userId ? 'Seller' : 'Buyer'}
                </div>
                <div className="inbox-item-preview">
                  {convo.messages?.length > 0
                    ? convo.messages[convo.messages.length - 1].content
                    : 'Start the conversation...'}
                </div>
              </div>
              <span className="inbox-item-time">{timeShort(convo.created_at)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="inbox-chat">
        {detail ? (
          <>
            <div className="inbox-chat-header">
              <button className="btn btn-icon inbox-back-btn" onClick={() => { setSelected(null); setDetail(null); }} aria-label="Back">
                <ArrowLeft size={20} />
              </button>
              <div className="inbox-chat-listing">
                <div className="inbox-chat-listing-title">Conversation</div>
                <div className="inbox-chat-listing-price">Listing #{detail.listing_id?.slice(0, 8)}</div>
              </div>
            </div>

            <div className="inbox-messages">
              {detail.messages?.map(msg => (
                <motion.div
                  key={msg.id}
                  className={`chat-bubble ${msg.sender_id === userId ? 'chat-bubble-sent' : 'chat-bubble-received'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {msg.content}
                  <div className="chat-bubble-time">{timeShort(msg.created_at)}</div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form className="inbox-input" onSubmit={handleSend}>
              <input
                type="text"
                placeholder="Type a message..."
                value={message}
                onChange={e => setMessage(e.target.value)}
              />
              <Button type="submit" loading={sending} disabled={!message.trim()}>
                <Send size={16} />
              </Button>
            </form>
          </>
        ) : (
          <div className="inbox-empty">
            <div className="inbox-empty-icon"><MessageCircle size={28} /></div>
            <p style={{ fontSize: 'var(--text-sm)' }}>Select a conversation</p>
          </div>
        )}
      </div>
    </div>
  );
}
