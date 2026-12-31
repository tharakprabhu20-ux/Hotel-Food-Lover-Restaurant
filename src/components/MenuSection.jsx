import React, { useMemo, useState } from 'react';
import { Flame, Info, Plus, Search, Utensils, X } from 'lucide-react';
import { MENU_CATEGORIES, MENU_ITEMS } from '../data/restaurantData';

export default function MenuSection({ cart, onAdd, onDecrement }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [spiceFilter, setSpiceFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDish, setSelectedDish] = useState(null);

  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchCat = activeCategory === 'All' || item.category === activeCategory;
      const matchSpice = spiceFilter === 'All' || item.spice === spiceFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchSpice && matchSearch;
    });
  }, [activeCategory, spiceFilter, searchQuery]);

  const getQty = (id) => cart[id] || 0;

  return (
    <section id="menu" className="section-block menu-section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow menu-eyebrow">
            <Utensils size={14} />
            <span>The Village Parchment Menu</span>
          </div>
          <h2 className="section-title">Handpicked Starters, Dum &amp; Clay-Pot Classics</h2>
          <p className="section-subtitle">
            Featuring our signature ₹149 Dum Biryani, crispy starters, and whole charcoal Tandoori
            Chicken — freshly prepared to order.
          </p>
        </div>

        {/* Menu-specific interactive feature: Category Tabs, Spice Filter & Search */}
        <div className="menu-controls">
          <div className="category-tabs" role="tablist" aria-label="Menu categories">
            {MENU_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`cat-tab ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="menu-filters-right">
            <div className="menu-search">
              <Search size={16} color="var(--menu-muted)" />
              <input
                type="text"
                placeholder="Search biryani, chilli..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search menu dishes"
              />
            </div>

            <select
              className="spice-select"
              value={spiceFilter}
              onChange={(e) => setSpiceFilter(e.target.value)}
              aria-label="Filter by spice level"
            >
              <option value="All">All Spice Levels</option>
              <option value="Mild">Mild</option>
              <option value="Medium">Medium</option>
              <option value="Fiery Village">Fiery Village</option>
            </select>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '48px 20px',
              background: 'var(--menu-surface)',
              borderRadius: '18px',
              border: '1px dashed var(--menu-border)',
            }}
          >
            <p style={{ margin: '0 0 12px', fontWeight: 600 }}>
              No dishes matched your current filter.
            </p>
            <button
              type="button"
              className="cat-tab active"
              onClick={() => {
                setActiveCategory('All');
                setSpiceFilter('All');
                setSearchQuery('');
              }}
            >
              Reset Menu Filters
            </button>
          </div>
        ) : (
          <div className="menu-grid">
            {filteredItems.map((dish) => {
              const qty = getQty(dish.id);
              return (
                <article key={dish.id} className="dish-card">
                  <div className="dish-img-wrap">
                    <img src={dish.image} alt={dish.name} loading="lazy" />
                    {dish.posterSpecial && <span className="poster-badge">Festival Special</span>}
                    <span className="veg-badge">{dish.veg ? '● Veg' : '▲ Non-Veg'}</span>
                  </div>

                  <div className="dish-body">
                    <div className="dish-meta">
                      <span>{dish.category}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Flame size={13} color="var(--menu-accent)" />
                        {dish.spice}
                      </span>
                    </div>

                    <h3>{dish.name}</h3>
                    <p>{dish.description}</p>

                    <div className="dish-footer">
                      <span className="dish-price">₹{dish.price}</span>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedDish(dish)}
                          aria-label={`Details for ${dish.name}`}
                          style={{
                            border: '1px solid var(--menu-border)',
                            background: 'transparent',
                            color: 'var(--menu-ink)',
                            borderRadius: '10px',
                            padding: '8px',
                            cursor: 'pointer',
                            display: 'grid',
                            placeItems: 'center',
                          }}
                        >
                          <Info size={16} />
                        </button>

                        {qty === 0 ? (
                          <button type="button" className="add-btn" onClick={() => onAdd(dish.id)}>
                            <Plus size={16} />
                            <span>Add</span>
                          </button>
                        ) : (
                          <div className="qty-stepper">
                            <button
                              type="button"
                              aria-label={`Decrease ${dish.name}`}
                              onClick={() => onDecrement(dish.id)}
                            >
                              -
                            </button>
                            <span>{qty}</span>
                            <button
                              type="button"
                              aria-label={`Increase ${dish.name}`}
                              onClick={() => onAdd(dish.id)}
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Dish Detail Modal */}
      {selectedDish && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedDish(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ position: 'relative', height: '230px' }}>
              <img
                src={selectedDish.image}
                alt={selectedDish.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <button
                type="button"
                aria-label="Close dish details"
                onClick={() => setSelectedDish(null)}
                style={{
                  position: 'absolute',
                  top: '14px',
                  right: '14px',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: 'none',
                  background: 'rgba(18, 16, 13, 0.85)',
                  color: '#fff',
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '22px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '8px',
                }}
              >
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--menu-accent)' }}>
                  {selectedDish.category} • {selectedDish.spice}
                </span>
                <span style={{ fontSize: '0.82rem', color: 'var(--menu-muted)' }}>
                  Prep: {selectedDish.prepTime} • Serves {selectedDish.serves}
                </span>
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.7rem', margin: '0 0 10px' }}>
                {selectedDish.name}
              </h3>
              <p style={{ margin: '0 0 18px', color: 'var(--menu-muted)' }}>
                {selectedDish.description}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong className="dish-price" style={{ fontSize: '1.5rem' }}>
                  ₹{selectedDish.price}
                </strong>
                <button
                  type="button"
                  className="add-btn"
                  onClick={() => {
                    onAdd(selectedDish.id);
                    setSelectedDish(null);
                  }}
                >
                  <Plus size={16} />
                  <span>Add to Plate</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
