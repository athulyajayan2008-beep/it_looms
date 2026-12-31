import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, CATEGORY_IMAGES } from '../data/seedData';
import { CategoryId, OrderStatus, Product } from '../types/store';
import { formatINR, formatShortDate } from '../utils/format';
import { SmartImage } from '../components/common/SmartImage';

type AdminTab = 'products' | 'orders';

const ORDER_STATUSES: OrderStatus[] = [
  'Placed',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

interface ProductFormState {
  name: string;
  sku: string;
  category: CategoryId;
  price: string;
  originalPrice: string;
  stock: string;
  fabric: string;
  fit: string;
  care: string;
  description: string;
  sizes: string;
  featured: boolean;
  tag: string;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  sku: '',
  category: 'shirts',
  price: '',
  originalPrice: '',
  stock: '10',
  fabric: '100% Organic Cotton',
  fit: 'Relaxed regular fit',
  care: 'Machine wash cold. Dry in shade.',
  description: '',
  sizes: 'S, M, L, XL',
  featured: false,
  tag: '',
};

export const AdminPage: React.FC = () => {
  const { products, orders, addProduct, updateProduct, deleteProduct, updateOrderStatus } =
    useStore();

  const [tab, setTab] = useState<AdminTab>('products');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');

  // Product modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const activeOrders = orders.filter(
      (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
    ).length;
    const lowStock = products.filter((p) => p.stock <= 5).length;
    return { revenue, activeOrders, totalProducts: products.length, lowStock };
  }, [products, orders]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, search]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (q) {
        const hay = `${o.id} ${o.address.fullName} ${o.address.city} ${o.address.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sku: `KL-NW-${Math.floor(600 + Math.random() * 390)}`,
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      stock: String(product.stock),
      fabric: product.fabric,
      fit: product.fit,
      care: product.care,
      description: product.description,
      sizes: product.sizes.join(', '),
      featured: Boolean(product.featured),
      tag: product.tag || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(form.price);
    const stock = Number(form.stock);
    const orig = form.originalPrice ? Number(form.originalPrice) : undefined;

    if (!form.name.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError('Enter a valid price greater than ₹0.');
      return;
    }
    if (!Number.isFinite(stock) || stock < 0) {
      setFormError('Stock must be 0 or higher.');
      return;
    }
    if (orig !== undefined && (!Number.isFinite(orig) || orig <= price)) {
      setFormError('MRP (original price) must be higher than selling price.');
      return;
    }

    const sizes = form.sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim() || `KL-${Date.now().toString().slice(-4)}`,
      category: form.category,
      price: Math.round(price),
      originalPrice: orig ? Math.round(orig) : undefined,
      stock: Math.round(stock),
      fabric: form.fabric.trim() || 'Natural woven fabric',
      fit: form.fit.trim() || 'Regular fit',
      care: form.care.trim() || 'Cold gentle wash',
      description:
        form.description.trim() || 'Crafted in small batches by Kora & Loom from natural fibres.',
      sizes: sizes.length > 0 ? sizes : ['One Size'],
      featured: form.featured,
      tag: form.tag.trim() || undefined,
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct({
        ...payload,
        image: CATEGORY_IMAGES[form.category],
        imageAlt: `${payload.name} studio photograph`,
        colors: [{ name: 'Forest Pine', hex: '#1B4332' }],
      });
    }

    setModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E6E2] mb-8">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141815]">
            Admin workspace
          </h1>
          <p className="text-sm text-[#56605A] mt-1">
            Add, edit, or remove catalog items and update simulated order statuses.
          </p>
        </div>
        {tab === 'products' && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add product</span>
          </button>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-[#E2E6E2] rounded-xl p-5">
          <p className="text-xs text-[#56605A]">Gross revenue</p>
          <p className="font-serif text-2xl font-semibold text-[#141815] mt-1 tabular-nums">
            {formatINR(stats.revenue)}
          </p>
        </div>
        <div className="bg-white border border-[#E2E6E2] rounded-xl p-5">
          <p className="text-xs text-[#56605A]">Active orders</p>
          <p className="font-serif text-2xl font-semibold text-[#141815] mt-1 tabular-nums">
            {stats.activeOrders}
          </p>
        </div>
        <div className="bg-white border border-[#E2E6E2] rounded-xl p-5">
          <p className="text-xs text-[#56605A]">Catalog products</p>
          <p className="font-serif text-2xl font-semibold text-[#141815] mt-1 tabular-nums">
            {stats.totalProducts}
          </p>
        </div>
        <div className="bg-white border border-[#E2E6E2] rounded-xl p-5">
          <p className="text-xs text-[#56605A]">Low / out of stock</p>
          <p className="font-serif text-2xl font-semibold text-[#141815] mt-1 tabular-nums">
            {stats.lowStock}
          </p>
        </div>
      </div>

      {/* Tabs + search toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-6 border-b border-[#E2E6E2] sm:border-0" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'products'}
            onClick={() => {
              setTab('products');
              setSearch('');
            }}
            className={`pb-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              tab === 'products'
                ? 'border-[#1B4332] text-[#1B4332]'
                : 'border-transparent text-[#56605A] hover:text-[#141815]'
            }`}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'orders'}
            onClick={() => {
              setTab('orders');
              setSearch('');
            }}
            className={`pb-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              tab === 'orders'
                ? 'border-[#1B4332] text-[#1B4332]'
                : 'border-transparent text-[#56605A] hover:text-[#141815]'
            }`}
          >
            Orders ({orders.length})
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-[#56605A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="admin-search" className="sr-only">
              Search {tab}
            </label>
            <input
              id="admin-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tab === 'products' ? 'Search name or SKU...' : 'Search order or buyer...'}
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
            />
          </div>

          {tab === 'orders' && (
            <select
              aria-label="Filter orders by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'all')}
              className="py-2 pl-3 pr-8 text-sm bg-white border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
            >
              <option value="all">All statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Table views */}
      {tab === 'products' ? (
        <div className="bg-white border border-[#E2E6E2] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E6E2] text-xs font-medium text-[#56605A] bg-[#FAFBF9]">
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4 text-right">Price</th>
                <th className="py-3.5 px-4 text-right">Stock</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F1]">
              {filteredProducts.map((product) => {
                const catName =
                  CATEGORIES.find((c) => c.id === product.category)?.name || product.category;
                const confirming = confirmDeleteId === product.id;
                return (
                  <tr key={product.id} className="hover:bg-[#FAFBF9] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="w-12 h-10 rounded overflow-hidden bg-[#F3F4F1] border border-[#E2E6E2] shrink-0">
                          <SmartImage
                            src={product.image}
                            alt={product.name}
                            objectPosition={product.imagePosition}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#141815] truncate">{product.name}</p>
                          <p className="text-xs text-[#56605A] font-mono">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#56605A] whitespace-nowrap">{catName}</td>
                    <td className="py-3.5 px-4 text-right font-medium text-[#141815] tabular-nums whitespace-nowrap">
                      {formatINR(product.price)}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums whitespace-nowrap">
                      <span
                        className={
                          product.stock === 0
                            ? 'text-red-700 font-medium'
                            : product.stock <= 5
                            ? 'text-amber-700 font-medium'
                            : 'text-[#1B4332]'
                        }
                      >
                        {product.stock === 0 ? 'Out of stock' : `${product.stock} left`}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {confirming ? (
                        <div className="inline-flex items-center gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(product.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1 text-white bg-red-700 hover:bg-red-800 rounded font-medium"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 text-[#56605A] hover:text-[#141815]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            aria-label={`Edit ${product.name}`}
                            className="p-2 text-[#56605A] hover:text-[#1B4332] hover:bg-[#F1F6F3] rounded-lg transition-colors"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="p-2 text-[#56605A] hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-[#56605A]">
                    No products match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E6E2] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E6E2] text-xs font-medium text-[#56605A] bg-[#FAFBF9]">
                <th className="py-3.5 px-4">Order ID</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Items</th>
                <th className="py-3.5 px-4 text-right">Total</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F1]">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAFBF9] transition-colors">
                  <td className="py-3.5 px-4 font-mono font-medium text-[#141815] whitespace-nowrap">
                    {order.id}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#141815]">{order.address.fullName}</p>
                    <p className="text-xs text-[#56605A]">
                      {order.address.city}, {order.address.state}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-[#56605A] tabular-nums whitespace-nowrap">
                    {formatShortDate(order.createdAt)}
                  </td>
                  <td className="py-3.5 px-4 text-[#56605A] max-w-[200px] truncate">
                    {order.items.map((it) => `${it.name} (×${it.quantity})`).join(', ')}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-[#141815] tabular-nums whitespace-nowrap">
                    {formatINR(order.total)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <select
                      aria-label={`Update status for order ${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="py-1.5 pl-2.5 pr-7 text-xs font-medium bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#56605A]">
                    No orders match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit product' : 'Add new product'}
        >
          <div className="fixed inset-0 bg-black/45" onClick={() => setModalOpen(false)} />
          <div className="relative bg-white rounded-2xl border border-[#E2E6E2] shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 animate-fade-slide-up">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E6E2] mb-5">
              <h2 className="font-serif text-2xl font-semibold text-[#141815]">
                {editingId ? 'Edit product' : 'Add new product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-[#56605A] hover:text-[#141815] rounded-lg"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <p
                role="alert"
                className="mb-4 px-3 py-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg"
              >
                {formError}
              </p>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="adm-name" className="block text-xs font-medium text-[#141815] mb-1">
                    Product name
                  </label>
                  <input
                    id="adm-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="adm-sku" className="block text-xs font-medium text-[#141815] mb-1">
                    SKU
                  </label>
                  <input
                    id="adm-sku"
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg font-mono focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="adm-cat" className="block text-xs font-medium text-[#141815] mb-1">
                    Category
                  </label>
                  <select
                    id="adm-cat"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as CategoryId })}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="adm-price" className="block text-xs font-medium text-[#141815] mb-1">
                    Selling price (₹)
                  </label>
                  <input
                    id="adm-price"
                    type="number"
                    min="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg tabular-nums focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="adm-orig" className="block text-xs font-medium text-[#141815] mb-1">
                    Original MRP (₹, optional)
                  </label>
                  <input
                    id="adm-orig"
                    type="number"
                    min="1"
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg tabular-nums focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="adm-stock" className="block text-xs font-medium text-[#141815] mb-1">
                    Stock count
                  </label>
                  <input
                    id="adm-stock"
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg tabular-nums focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="adm-sizes" className="block text-xs font-medium text-[#141815] mb-1">
                    Sizes (comma-separated)
                  </label>
                  <input
                    id="adm-sizes"
                    type="text"
                    value={form.sizes}
                    onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="adm-fabric" className="block text-xs font-medium text-[#141815] mb-1">
                    Fabric composition
                  </label>
                  <input
                    id="adm-fabric"
                    type="text"
                    value={form.fabric}
                    onChange={(e) => setForm({ ...form, fabric: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="adm-desc" className="block text-xs font-medium text-[#141815] mb-1">
                    Description
                  </label>
                  <textarea
                    id="adm-desc"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="adm-tag" className="block text-xs font-medium text-[#141815] mb-1">
                    Label (optional)
                  </label>
                  <input
                    id="adm-tag"
                    type="text"
                    value={form.tag}
                    onChange={(e) => setForm({ ...form, tag: e.target.value })}
                    placeholder="e.g., New Season"
                    className="w-full px-3 py-2 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-sm text-[#141815] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      className="accent-[#1B4332] w-4 h-4 rounded"
                    />
                    <span>Show in featured collection</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E6E2]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#56605A] hover:text-[#141815]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors"
                >
                  {editingId ? 'Save changes' : 'Create product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
