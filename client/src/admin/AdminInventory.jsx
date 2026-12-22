import { useEffect, useState } from 'react';
import { Save, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import SEO from '../components/SEO';

export default function AdminInventory() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products?includeInactive=true&limit=100');
      setProducts(data.products || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateVariantStock = (productId, idx, stockVal) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p._id !== productId) return p;
        const nextVariants = [...p.variants];
        nextVariants[idx] = { ...nextVariants[idx], stock: Math.max(0, Number(stockVal) || 0) };
        return {
          ...p,
          variants: nextVariants,
          stock: nextVariants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0),
        };
      })
    );
  };

  const saveProductInventory = async (product) => {
    try {
      await api.put(`/admin/inventory/${product._id}`, {
        variants: product.variants,
        stock: product.stock,
        lowStockThreshold: product.lowStockThreshold,
      });
      showToast(`Saved inventory for ${product.name}.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <SEO title="Inventory" />
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-4xl font-medium text-forest dark:text-cream">
            Inventory Management
          </h1>
          <p className="mt-1 text-sm text-espresso/65 dark:text-cream/70">
            Track stock across pack weights and quickly restock low-inventory items.
          </p>
        </div>

        {loading ? (
          <Loader />
        ) : (
          <div className="space-y-4">
            {products.map((product) => {
              const isLow = product.stock <= product.lowStockThreshold;
              return (
                <div key={product._id} className="card-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-espresso/10 pb-4 dark:border-cream/10">
                    <div>
                      <h2 className="font-serif text-2xl font-medium text-forest dark:text-cream">
                        {product.name}
                      </h2>
                      <p className="text-xs text-espresso/60 dark:text-cream/60">
                        Total stock: <strong>{product.stock}</strong> · Alert threshold:{' '}
                        {product.lowStockThreshold}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {isLow && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-900/30 dark:text-red-300">
                          <AlertTriangle className="h-3.5 w-3.5" /> Low Stock
                        </span>
                      )}
                      <button
                        onClick={() => saveProductInventory(product)}
                        className="btn-primary px-4 py-2"
                      >
                        <Save className="h-3.5 w-3.5" /> Save
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {(product.variants || []).map((v, idx) => (
                      <div key={idx} className="rounded-xl border border-espresso/10 p-3 dark:border-cream/10">
                        <p className="text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                          {v.weight}
                        </p>
                        <input
                          type="number"
                          min="0"
                          value={v.stock}
                          onChange={(e) => updateVariantStock(product._id, idx, e.target.value)}
                          className="input-lux mt-2 py-2"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
