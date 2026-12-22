import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const ConfigContext = createContext();

const DEFAULT_CONFIG = {
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || 'hello@tealeaf.example',
  freeShippingThreshold: 499,
  standardShippingCharge: 49,
  razorpayConfigured: false,
};

export const ConfigProvider = ({ children }) => {
  const [config, setConfig] = useState(DEFAULT_CONFIG);

  const refreshConfig = async () => {
    try {
      const { data } = await api.get('/config/public');
      setConfig((prev) => ({
        ...prev,
        ...data,
        whatsappNumber: data.whatsappNumber || import.meta.env.VITE_WHATSAPP_NUMBER || '',
        supportEmail:
          data.supportEmail || import.meta.env.VITE_SUPPORT_EMAIL || 'hello@tealeaf.example',
      }));
    } catch {
      // Keep env fallback gracefully when backend isn't reachable
    }
  };

  useEffect(() => {
    refreshConfig();
  }, []);

  return (
    <ConfigContext.Provider value={{ config, refreshConfig }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => useContext(ConfigContext);
