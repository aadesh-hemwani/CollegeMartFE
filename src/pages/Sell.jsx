import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, CheckCircle, Plus } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../components/ui/Toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Chip from '../components/ui/Chip';
import './Sell.css';

const CATEGORIES = [
  { value: 'Academics', label: 'Academics', icon: '📚' },
  { value: 'Apparel', label: 'Apparel', icon: '👕' },
  { value: 'Dorm Life', label: 'Dorm Life', icon: '🏠' },
];

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];

export default function Sell() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const toast = useToast();

  const handleImageAdd = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 5) {
      toast.warning('Maximum 5 images allowed');
      return;
    }
    const newImages = files.map(f => ({ file: f, preview: URL.createObjectURL(f) }));
    setImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (idx) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!category || !condition) {
      toast.error('Please select category and condition');
      return;
    }

    setLoading(true);
    try {
      let imageUrls = [];
      if (images.length > 0) {
        imageUrls = await api.uploadImages(images.map(img => img.file));
      }

      await api.createListing({
        title,
        description,
        price: parseFloat(price),
        category,
        condition,
        image_urls: imageUrls,
      });

      setSuccess(true);
      toast.success('Listing created successfully!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="sell-page">
        <motion.div
          className="sell-success"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <motion.div
            className="sell-success-icon"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.2 }}
          >
            <CheckCircle size={40} />
          </motion.div>
          <h2>Your listing is live!</h2>
          <p>Students on your campus can now see it.</p>
          <Button onClick={() => { setSuccess(false); setTitle(''); setDescription(''); setPrice(''); setCategory(''); setCondition(''); setImages([]); }}>
            List Another Item
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="sell-page">
      <h1 className="sell-title">Create Listing</h1>
      <p className="sell-subtitle">List your item for students on your campus</p>

      <form className="sell-form" onSubmit={handleSubmit}>
        {/* Images */}
        <div className="sell-images">
          <div className="sell-images-label">Photos (up to 5)</div>
          <div className="sell-images-grid">
            {images.map((img, i) => (
              <div key={i} className="sell-image-slot">
                <img src={img.preview} alt={`Upload ${i + 1}`} />
                <button type="button" className="sell-image-remove" onClick={() => removeImage(i)}>
                  <X size={10} />
                </button>
              </div>
            ))}
            {images.length < 5 && (
              <label className="sell-image-slot">
                <Plus size={24} />
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageAdd}
                  style={{ display: 'none' }}
                />
              </label>
            )}
          </div>
        </div>

        <Input label="Title" placeholder="What are you selling?" value={title} onChange={e => setTitle(e.target.value)} required minLength={3} maxLength={100} />
        <Input label="Description" type="textarea" placeholder="Describe your item..." value={description} onChange={e => setDescription(e.target.value)} required minLength={10} maxLength={1000} />
        <Input label="Price" type="number" prefix="₹" placeholder="0.00" value={price} onChange={e => setPrice(e.target.value)} required min="0.01" step="0.01" />

        {/* Category */}
        <div>
          <div className="sell-section-label">Category</div>
          <div className="sell-options">
            {CATEGORIES.map(cat => (
              <div
                key={cat.value}
                className={`sell-option ${category === cat.value ? 'sell-option-active' : ''}`}
                onClick={() => setCategory(cat.value)}
              >
                <div className="sell-option-icon">{cat.icon}</div>
                <div className="sell-option-label">{cat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Condition */}
        <div>
          <div className="sell-section-label">Condition</div>
          <div className="sell-conditions">
            {CONDITIONS.map(c => (
              <Chip key={c} active={condition === c} onClick={() => setCondition(c)}>{c}</Chip>
            ))}
          </div>
        </div>

        <Button type="submit" fullWidth loading={loading} size="lg">
          {price ? `List for ₹${parseFloat(price || 0).toFixed(2)}` : 'Create Listing'}
        </Button>
      </form>
    </div>
  );
}
