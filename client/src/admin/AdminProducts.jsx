import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, FolderPlus } from 'lucide-react';
import api, { formatINR, resolveImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import SEO from '../components/SEO';

const EMPTY_PRODUCT = {
  name: '',
  shortDescription: '',
  description: '',
  category: '',
  origin: '',
  ingredients: '',
  preparationInstructions: '',
  tastingNotes: '',
  tags: '',
  imageUrls: '',
  defaultWeight: '250g',
  lowStockThreshold: 10,
  isBestSeller: false,
  isNewArrival: true,
  isActive: true,
  variants: [
    { weight: '100g', price: 110, stock: 20 },
    { weight: '250g', price: 210, stock: 25 },
    { weight: '500g', price: 390, stock: 15 },
    { weight: '1kg', price: 750, stock: 8 },
  ],
};

export default function AdminProducts() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [imageFiles, setImageFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products?includeInactive=true&limit=100'),
        api.get('/categories'),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PRODUCT, category: categories[0]?._id || '' });
    setImageFiles([]);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      shortDescription: product.shortDescription,
      description: product.description,
      category: product.category?._id || product.category || '',
      origin: product.origin || '',
      ingredients: product.ingredients || '',
      preparationInstructions: product.preparationInstructions || '',
      tastingNotes: (product.tastingNotes || []).join(', '),
      tags: (product.tags || []).join(', '),
      imageUrls: (product.images || []).join(', '),
      defaultWeight: product.defaultWeight || '250g',
      lowStockThreshold: product.lowStockThreshold ?? 10,
      isBestSeller: Boolean(product.isBestSeller),
      isNewArrival: Boolean(product.isNewArrival),
      isActive: product.isActive !== false,
      variants: product.variants?.length
        ? product.variants.map((v) => ({ weight: v.weight, price: v.price, stock: v.stock }))
        : [{ weight: product.defaultWeight || '250g', price: product.basePrice, stock: product.stock }],
    });
    setImageFiles([]);
    setModalOpen(true);
  };

  const updateVariant = (idx, field, value) => {
    setForm((prev) => {
      const next = [...prev.variants];
      next[idx] = { ...next[idx], [field]: field === 'weight' ? value : Number(value) };
      return { ...prev, variants: next };
    });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('shortDescription', form.shortDescription);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('origin', form.origin);
      fd.append('ingredients', form.ingredients);
      fd.append('preparationInstructions', form.preparationInstructions);
      fd.append('tastingNotes', form.tastingNotes);
      fd.append('tags', form.tags);
      fd.append('imageUrls', form.imageUrls);
      fd.append('defaultWeight', form.defaultWeight);
      fd.append('lowStockThreshold', String(form.lowStockThreshold));
      fd.append('isBestSeller', String(form.isBestSeller));
      fd.append('isNewArrival', String(form.isNewArrival));
      fd.append('isActive', String(form.isActive));
      fd.append('variants', JSON.stringify(form.variants));
      imageFiles.forEach((file) => fd.append('images', file));

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editingId) {
        await api.put(`/products/${editingId}`, fd, config);
        showToast('Product updated.');
      } else {
        await api.post('/products', fd, config);
        showToast('Product created.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    try {
      await api.delete(`/products/${id}`);
      showToast('Product deleted.', 'info');
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await api.post('/categories', { name: catName.trim(), description: catDesc.trim() });
      showToast('Category added.');
      setCatName('');
      setCatDesc('');
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <SEO title="Manage Products" />
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl font-medium text-forest dark:text-cream">
              Products &amp; Categories
            </h1>
            <p className="mt-1 text-sm text-espresso/65 dark:text-cream/70">
              Manage pricing, weights, imagery, stock levels, and categories.
            </p>
          </div>
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Product
          </button>
        </div>

        {/* Categories bar */}
        <div className="card-surface p-6">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-medium text-forest dark:text-cream">
            <FolderPlus className="h-5 w-5 text-gold" /> Categories ({categories.length})
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span
                key={cat._id}
                className="rounded-full bg-cream px-3.5 py-1.5 text-xs font-medium text-espresso dark:bg-forest-800 dark:text-cream"
              >
                {cat.name} ({cat.productCount || 0})
              </span>
            ))}
          </div>
          <form onSubmit={handleCreateCategory} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="New category name"
              className="input-lux sm:max-w-xs"
            />
            <input
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Short description"
              className="input-lux"
            />
            <button type="submit" className="btn-outline shrink-0">
              Add Category
            </button>
          </form>
        </div>

        {/* Products Table */}
        {loading ? (
          <Loader />
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead className="bg-cream/60 text-xs uppercase tracking-wider text-espresso/60 dark:bg-forest-800 dark:text-cream/65">
                  <tr>
                    <th className="px-6 py-3">Product</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">Default Price</th>
                    <th className="px-6 py-3">Total Stock</th>
                    <th className="px-6 py-3">Flags</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-espresso/10 dark:divide-cream/10">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-cream/40 dark:hover:bg-forest-800/40">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveImageUrl(product.images?.[0])}
                            alt={product.name}
                            className="h-12 w-12 rounded-xl object-cover"
                          />
                          <div>
                            <p className="font-semibold text-forest dark:text-cream">{product.name}</p>
                            <p className="text-xs text-espresso/55 dark:text-cream/55">
                              {product.defaultWeight} · {product.variants?.length || 1} variant(s)
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">{product.category?.name || '—'}</td>
                      <td className="px-6 py-4 font-semibold text-forest dark:text-gold">
                        {formatINR(product.basePrice)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            product.stock <= product.lowStockThreshold
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                              : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4 space-x-1">
                        {product.isBestSeller && (
                          <span className="rounded bg-forest/10 px-2 py-0.5 text-[10px] font-semibold text-forest dark:bg-gold/20 dark:text-gold">
                            Best
                          </span>
                        )}
                        {product.isNewArrival && (
                          <span className="rounded bg-gold/25 px-2 py-0.5 text-[10px] font-semibold text-espresso-900 dark:text-gold-200">
                            New
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => openEdit(product)}
                            aria-label={`Edit ${product.name}`}
                            className="rounded-lg border border-espresso/15 p-2 text-espresso hover:border-forest hover:text-forest dark:border-cream/15 dark:text-cream"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(product._id, product.name)}
                            aria-label={`Delete ${product.name}`}
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-espresso-900/65 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-cream p-6 shadow-2xl sm:p-8 dark:bg-forest-900">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-serif text-3xl font-medium text-forest dark:text-cream">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="rounded-full p-2 hover:bg-forest/10">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-lux" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Category *</label>
                  <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-lux">
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Short Description *</label>
                <input required value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className="input-lux" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Full Description *</label>
                <textarea rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-lux" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Image URLs (comma-separated)</label>
                  <input value={form.imageUrls} onChange={(e) => setForm({ ...form, imageUrls: e.target.value })} placeholder="/images/assam-tea.jpg" className="input-lux" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider">Upload Images</label>
                  <input type="file" accept="image/*" multiple onChange={(e) => setImageFiles(Array.from(e.target.files || []))} className="input-lux py-2" />
                </div>
              </div>

              {/* Variants */}
              <div className="rounded-2xl border border-espresso/10 bg-white p-4 dark:border-cream/10 dark:bg-forest-950">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider">Weight Variants &amp; Pricing (INR)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        variants: [...prev.variants, { weight: '', price: 200, stock: 10 }],
                      }))
                    }
                    className="text-xs font-semibold text-forest dark:text-gold"
                  >
                    + Add Variant
                  </button>
                </div>
                <div className="space-y-2">
                  {form.variants.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2">
                      <input
                        placeholder="Weight (e.g. 250g)"
                        value={v.weight}
                        onChange={(e) => updateVariant(idx, 'weight', e.target.value)}
                        className="input-lux col-span-5 py-2"
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="Price"
                        value={v.price}
                        onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                        className="input-lux col-span-3 py-2"
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="Stock"
                        value={v.stock}
                        onChange={(e) => updateVariant(idx, 'stock', e.target.value)}
                        className="input-lux col-span-3 py-2"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            variants: prev.variants.filter((_, i) => i !== idx),
                          }))
                        }
                        className="col-span-1 flex items-center justify-center text-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <input placeholder="Ingredients" value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} className="input-lux" />
                <input placeholder="Preparation instructions" value={form.preparationInstructions} onChange={(e) => setForm({ ...form, preparationInstructions: e.target.value })} className="input-lux" />
              </div>

              <div className="flex flex-wrap gap-5 pt-2 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={form.isBestSeller} onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })} className="accent-[#244B35]" /> Best Seller
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={form.isNewArrival} onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })} className="accent-[#244B35]" /> New Arrival
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-[#244B35]" /> Active on Store
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
