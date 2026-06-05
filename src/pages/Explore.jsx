import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Package, X, MessageCircle, Clock } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../components/ui/Toast';
import Chip from '../components/ui/Chip';
import Button from '../components/ui/Button';
import './Explore.css';

const CATEGORIES = [
  { value: null, label: 'All', icon: '✦' },
  { value: 'Academics', label: 'Academics', icon: '📚' },
  { value: 'Apparel', label: 'Apparel', icon: '👕' },
  { value: 'Dorm Life', label: 'Dorm Life', icon: '🏠' },
];

const conditionClass = (c) => {
  const map = { 'New': 'condition-new', 'Like New': 'condition-like-new', 'Good': 'condition-good', 'Fair': 'condition-fair' };
  return map[c] || '';
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function Explore() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(null);
  const [selected, setSelected] = useState(null);
  const toast = useToast();

  useEffect(() => {
    loadListings();
  }, [category]);

  async function loadListings() {
    setLoading(true);
    try {
      const params = {};
      if (category) params.category = category;
      const data = await api.getListings(params);
      setListings(data);
    } catch {
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  }

  async function handleMessage(listingId) {
    try {
      await api.createConversation(listingId);
      toast.success('Conversation started! Check your inbox.');
      setSelected(null);
    } catch (_err) {
      toast.error(_err.message);
    }
  }

  return (
    <div className="explore-page">
      <div className="explore-header">
        <div>
          <h1 className="explore-title">Explore</h1>
          <div className="explore-campus">
            <span className="explore-campus-badge"><ShieldCheck size={12} /> Verified</span>
            Campus Marketplace
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="explore-filters">
        {CATEGORIES.map(cat => (
          <Chip
            key={cat.label}
            active={category === cat.value}
            icon={cat.icon}
            onClick={() => setCategory(cat.value)}
          >
            {cat.label}
          </Chip>
        ))}
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="listings-grid">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="listing-card listing-skeleton">
              <div className="listing-card-image skeleton" />
              <div className="listing-card-body">
                <div className="listing-card-title skeleton" style={{ width: '80%', marginBottom: 8 }}>&nbsp;</div>
                <div className="listing-card-price skeleton" style={{ width: '40%' }}>&nbsp;</div>
              </div>
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="explore-empty">
          <div className="explore-empty-icon"><Package size={36} /></div>
          <h3>No listings yet</h3>
          <p>Be the first to sell something on your campus!</p>
          <Button onClick={() => window.location.href = '/sell'}>Create a Listing</Button>
        </div>
      ) : (
        <motion.div
          className="listings-grid"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.05 } } }}
        >
          {listings.map(listing => (
            <motion.div
              key={listing.id}
              className="listing-card"
              onClick={() => setSelected(listing)}
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }
              }}
            >
              <div className="listing-card-image">
                {listing.images?.[0] ? (
                  <img src={listing.images[0].image_url} alt={listing.title} loading="lazy" />
                ) : (
                  <Package size={32} />
                )}
                <span className={`listing-card-condition ${conditionClass(listing.condition)}`}>
                  {listing.condition}
                </span>
                {listing.status === 'sold' && <div className="listing-card-sold">SOLD</div>}
              </div>
              <div className="listing-card-body">
                <div className="listing-card-title">{listing.title}</div>
                <div className="listing-card-price">₹{Number(listing.price).toFixed(2)}</div>
                <div className="listing-card-seller">
                  <span className="listing-card-seller-avatar">S</span>
                  Verified Student
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Listing Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="listing-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              className="listing-modal"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="listing-modal-image">
                {selected.images?.[0] ? (
                  <img src={selected.images[0].image_url} alt={selected.title} />
                ) : (
                  <Package size={48} />
                )}
              </div>
              <div className="listing-modal-body">
                <div className="listing-modal-header">
                  <h2 className="listing-modal-title">{selected.title}</h2>
                  <button className="btn btn-icon" onClick={() => setSelected(null)} aria-label="Close">
                    <X size={20} />
                  </button>
                </div>
                <div className="listing-modal-price">₹{Number(selected.price).toFixed(2)}</div>

                <div className="listing-modal-badges">
                  <Chip>{selected.category}</Chip>
                  <Chip>{selected.condition}</Chip>
                </div>

                <p className="listing-modal-desc">{selected.description}</p>

                <div className="listing-modal-seller">
                  <div className="listing-modal-seller-avatar">S</div>
                  <div className="listing-modal-seller-info">
                    <div className="listing-modal-seller-name">Verified Student</div>
                    <div className="listing-modal-seller-verified">
                      <ShieldCheck size={12} /> Campus Verified
                    </div>
                  </div>
                </div>

                <div className="listing-modal-time">
                  <Clock size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                  Listed {timeAgo(selected.created_at)}
                </div>

                {selected.status !== 'sold' && (
                  <Button fullWidth onClick={() => handleMessage(selected.id)}>
                    <MessageCircle size={18} /> Message Seller
                  </Button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
