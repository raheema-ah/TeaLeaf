import { useEffect, useState } from 'react';
import api, { formatINR } from '../services/api';
import Loader from '../components/Loader';
import SEO from '../components/SEO';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrders, setSelectedOrders] = useState({});

  useEffect(() => {
    api
      .get('/admin/customers')
      .then(({ data }) => setCustomers(data.customers || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleOrders = async (customerId) => {
    if (selectedOrders[customerId]) {
      setSelectedOrders((prev) => {
        const next = { ...prev };
        delete next[customerId];
        return next;
      });
      return;
    }
    const { data } = await api.get(`/admin/customers/${customerId}/orders`);
    setSelectedOrders((prev) => ({ ...prev, [customerId]: data.orders || [] }));
  };

  return (
    <>
      <SEO title="Customers" />
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-4xl font-medium text-forest dark:text-cream">
            Customers
          </h1>
          <p className="mt-1 text-sm text-espresso/65 dark:text-cream/70">
            Registered TeaLeaf customers and their order activity.
          </p>
        </div>

        {loading ? (
          <Loader />
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-cream/60 text-xs uppercase tracking-wider text-espresso/60 dark:bg-forest-800 dark:text-cream/65">
                  <tr>
                    <th className="px-6 py-3">Customer</th>
                    <th className="px-6 py-3">Phone</th>
                    <th className="px-6 py-3">Orders</th>
                    <th className="px-6 py-3">Total Spent</th>
                    <th className="px-6 py-3 text-right">History</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-espresso/10 dark:divide-cream/10">
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-espresso/60">
                        No registered customers yet.
                      </td>
                    </tr>
                  ) : (
                    customers.map((c) => (
                      <>
                        <tr key={c._id} className="hover:bg-cream/40 dark:hover:bg-forest-800/40">
                          <td className="px-6 py-4">
                            <p className="font-semibold text-forest dark:text-cream">{c.name}</p>
                            <p className="text-xs text-espresso/60 dark:text-cream/60">{c.email}</p>
                          </td>
                          <td className="px-6 py-4">{c.phone || '—'}</td>
                          <td className="px-6 py-4 font-medium">{c.orderCount}</td>
                          <td className="px-6 py-4 font-semibold text-forest dark:text-gold">
                            {formatINR(c.totalSpent)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => toggleOrders(c._id)}
                              className="text-xs font-semibold text-forest hover:text-gold dark:text-gold"
                            >
                              {selectedOrders[c._id] ? 'Hide Orders' : 'View Orders'}
                            </button>
                          </td>
                        </tr>
                        {selectedOrders[c._id] && (
                          <tr key={`${c._id}-orders`} className="bg-cream/40 dark:bg-forest-800/30">
                            <td colSpan={5} className="px-6 py-4">
                              {selectedOrders[c._id].length === 0 ? (
                                <p className="text-xs text-espresso/60">No orders placed by this customer.</p>
                              ) : (
                                <div className="space-y-2">
                                  {selectedOrders[c._id].map((o) => (
                                    <div key={o._id} className="flex justify-between text-xs">
                                      <span className="font-medium">{o.orderNumber} · {o.orderStatus}</span>
                                      <span className="font-semibold">{formatINR(o.totalPrice)}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </td>
                          </tr>
                        )}
                      </>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
