import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  FileText, 
  Users, 
  Truck, 
  BarChart3, 
  Plus, 
  Search, 
  Bell, 
  Settings,
  Menu,
  X,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  ChevronRight,
  Download,
  Printer,
  Save,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Customer, Supplier, Invoice, DashboardSummary } from './types';

// --- Components ---

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message }: { isOpen: boolean, onClose: () => void, onConfirm: () => void, title: string, message: string }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-3xl w-full max-w-sm p-8 relative shadow-2xl text-center">
          <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trash2 size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
          <p className="text-slate-500 mb-8">{message}</p>
          <div className="flex gap-3">
            <button onClick={onConfirm} className="flex-1 bg-rose-600 text-white py-3 rounded-xl font-bold hover:bg-rose-700 transition-colors">حذف</button>
            <button onClick={onClose} className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold hover:bg-slate-200 transition-colors">إلغاء</button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
        : 'text-slate-500 hover:bg-blue-50 hover:text-blue-600'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ title, value, icon: Icon, trend, color }: { title: string, value: string, icon: any, trend?: string, color: string }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
        <Icon className={color.replace('bg-', 'text-')} size={24} />
      </div>
      {trend && (
        <span className={`flex items-center text-xs font-bold ${trend.startsWith('+') ? 'text-emerald-500' : 'text-rose-500'}`}>
          {trend}
          {trend.startsWith('+') ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        </span>
      )}
    </div>
    <h3 className="text-slate-500 text-sm font-medium mb-1">{title}</h3>
    <p className="text-2xl font-bold text-slate-900">{value}</p>
  </div>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [summaryRes, productsRes, invoicesRes] = await Promise.all([
        fetch('/api/reports/summary'),
        fetch('/api/products'),
        fetch('/api/invoices')
      ]);
      
      setSummary(await summaryRes.json());
      setProducts(await productsRes.json());
      setInvoices(await invoicesRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard 
                title="إجمالي المبيعات" 
                value={`${summary?.totalSales.toLocaleString()} $`} 
                icon={BarChart3} 
                trend="+12%" 
                color="bg-blue-600" 
              />
              <StatCard 
                title="إجمالي المشتريات" 
                value={`${summary?.totalPurchases.toLocaleString()} $`} 
                icon={Truck} 
                trend="-5%" 
                color="bg-indigo-600" 
              />
              <StatCard 
                title="قيمة المخزون" 
                value={`${summary?.stockValue.toLocaleString()} $`} 
                icon={Package} 
                color="bg-emerald-600" 
              />
              <StatCard 
                title="تنبيهات المخزون" 
                value={`${summary?.lowStockCount}`} 
                icon={AlertTriangle} 
                color="bg-amber-500" 
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold text-slate-900">أحدث الفواتير</h2>
                  <button onClick={() => setActiveTab('invoices')} className="text-blue-600 text-sm font-medium hover:underline">عرض الكل</button>
                </div>
                <div className="space-y-4">
                  {invoices.slice(0, 5).map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-lg ${inv.type === 'sales' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}`}>
                          <FileText size={18} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{inv.type === 'sales' ? inv.customer_name : inv.supplier_name}</p>
                          <p className="text-xs text-slate-500">{new Date(inv.date).toLocaleDateString('ar-SA')}</p>
                        </div>
                      </div>
                      <p className="font-bold text-slate-900">{inv.total.toLocaleString()} $</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold text-slate-900">المنتجات الأكثر مبيعاً</h2>
                  <button onClick={() => setActiveTab('inventory')} className="text-blue-600 text-sm font-medium hover:underline">عرض المخزون</button>
                </div>
                <div className="space-y-4">
                  {products.slice(0, 5).map((prod) => (
                    <div key={prod.id} className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                          <Package size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{prod.name}</p>
                          <p className="text-xs text-slate-500">الكمية: {prod.stock}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-900">{prod.price.toLocaleString()} $</p>
                        {prod.stock <= prod.min_stock && (
                          <span className="text-[10px] bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full font-bold">مخزون منخفض</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 'inventory':
        return <InventoryView products={products} onRefresh={fetchData} onBack={() => setActiveTab('dashboard')} />;
      case 'invoices':
        return <InvoicesView invoices={invoices} products={products} onRefresh={fetchData} onBack={() => setActiveTab('dashboard')} />;
      case 'customers':
        return <EntityView type="customer" onRefresh={fetchData} onBack={() => setActiveTab('dashboard')} />;
      case 'suppliers':
        return <EntityView type="supplier" onRefresh={fetchData} onBack={() => setActiveTab('dashboard')} />;
      case 'reports':
        return <ReportsView onBack={() => setActiveTab('dashboard')} />;
      case 'settings':
        return <SettingsView onBack={() => setActiveTab('dashboard')} />;
      case 'notifications':
        return <NotificationsView products={products} onBack={() => setActiveTab('dashboard')} />;
      default:
        return <div className="p-8 text-center text-slate-500">قريباً...</div>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-right" dir="rtl">
      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 right-0 z-50 w-64 bg-white border-l border-slate-100 transition-transform duration-300 transform ${
          isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
        } lg:translate-x-0 lg:static`}
      >
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <BarChart3 size={24} />
            </div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">الموارد</h1>
          </div>

          <nav className="flex-1 space-y-2">
            <SidebarItem icon={LayoutDashboard} label="لوحة التحكم" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
            <SidebarItem icon={Package} label="المستودع" active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} />
            <SidebarItem icon={FileText} label="الفواتير" active={activeTab === 'invoices'} onClick={() => setActiveTab('invoices')} />
            <SidebarItem icon={Users} label="العملاء" active={activeTab === 'customers'} onClick={() => setActiveTab('customers')} />
            <SidebarItem icon={Truck} label="الموردين" active={activeTab === 'suppliers'} onClick={() => setActiveTab('suppliers')} />
            <SidebarItem icon={BarChart3} label="التقارير" active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} />
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-100">
            <SidebarItem icon={Settings} label="الإعدادات" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <div className="relative hidden sm:block">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="بحث..." 
                className="bg-slate-50 border-none rounded-xl pr-10 pl-4 py-2 w-64 focus:ring-2 focus:ring-blue-500 transition-all outline-none text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setActiveTab('notifications')}
              className={`p-2 rounded-xl relative transition-colors ${activeTab === 'notifications' ? 'bg-blue-100 text-blue-600' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <Bell size={20} />
              {summary && summary.lowStockCount > 0 && (
                <span className="absolute top-2 left-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
              )}
            </button>
            <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
              KA
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : renderContent()}
        </div>
      </main>
    </div>
  );
}

const NotificationsView = ({ products, onBack }: { products: Product[], onBack: () => void }) => {
  const lowStockProducts = products.filter(p => p.stock <= p.min_stock);

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors">
          <ArrowUpRight className="rotate-90" size={24} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">مركز التنبيهات</h2>
          <p className="text-slate-500 text-sm">متابعة التنبيهات الهامة وحالة النظام</p>
        </div>
      </div>

      <div className="space-y-4">
        {lowStockProducts.length > 0 ? (
          lowStockProducts.map(product => (
            <div key={product.id} className="bg-white p-6 rounded-2xl border-r-4 border-r-amber-500 border border-slate-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">تنبيه مخزون منخفض: {product.name}</h4>
                  <p className="text-sm text-slate-500">الكمية الحالية ({product.stock}) أقل من الحد الأدنى ({product.min_stock})</p>
                </div>
              </div>
              <button className="text-blue-600 font-bold text-sm hover:underline">طلب توريد</button>
            </div>
          ))
        ) : (
          <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-200 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
              <Bell size={32} />
            </div>
            <p className="text-slate-500 font-medium">لا توجد تنبيهات جديدة حالياً</p>
          </div>
        )}

        <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white">
            <BarChart3 size={20} />
          </div>
          <div>
            <h4 className="font-bold text-blue-900">مرحباً بك في نظام الموارد</h4>
            <p className="text-sm text-blue-700">تم تحديث النظام بنجاح وتفعيل كافة الميزات المطلوبة.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReportsView = ({ onBack }: { onBack: () => void }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reports/detailed')
      .then(res => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="h-full flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors">
          <ArrowUpRight className="rotate-90" size={24} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">التقارير المالية</h2>
          <p className="text-slate-500 text-sm">تحليل المبيعات والمخزون والأداء العام</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-6">المبيعات الشهرية</h3>
          <div className="space-y-4">
            {data?.salesByMonth.map((item: any) => (
              <div key={item.month} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600 font-medium">{item.month}</span>
                  <span className="font-bold text-slate-900">{item.total.toLocaleString()} $</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-blue-600 h-full rounded-full transition-all duration-1000" 
                    style={{ width: `${Math.min(100, (item.total / (data.salesByMonth[0]?.total || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-6">المنتجات الأكثر مبيعاً (بالقيمة)</h3>
          <div className="space-y-4">
            {data?.topProducts.map((item: any) => (
              <div key={item.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                    <Package size={16} />
                  </div>
                  <span className="font-bold text-slate-900">{item.name}</span>
                </div>
                <div className="text-left">
                  <p className="font-bold text-slate-900">{item.total_sales.toLocaleString()} $</p>
                  <p className="text-[10px] text-slate-500">{item.total_qty} وحدة مباعة</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2">
          <h3 className="font-bold text-slate-900 mb-6">توزيع المخزون حسب الفئة</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {data?.inventoryByCategory.map((item: any) => (
              <div key={item.category} className="p-4 rounded-xl border border-slate-100 bg-slate-50">
                <p className="text-slate-500 text-xs mb-1">{item.category || 'بدون فئة'}</p>
                <p className="text-lg font-bold text-slate-900">{item.total_value.toLocaleString()} $</p>
                <p className="text-[10px] text-slate-500">{item.total_stock} وحدة في المخزن</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const SettingsView = ({ onBack }: { onBack: () => void }) => {
  const [settings, setSettings] = useState({ company_name: '', currency: '$' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => setSettings({ ...data }))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      alert('تم حفظ الإعدادات بنجاح');
    } catch (err) {
      alert('حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-full flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors">
          <ArrowUpRight className="rotate-90" size={24} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">إعدادات النظام</h2>
          <p className="text-slate-500 text-sm">تخصيص معلومات الشركة والخيارات العامة</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">اسم الشركة</label>
          <input 
            type="text" 
            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            value={settings.company_name}
            onChange={e => setSettings({ ...settings, company_name: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">العملة الافتراضية</label>
          <input 
            type="text" 
            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            value={settings.currency}
            onChange={e => setSettings({ ...settings, currency: e.target.value })}
          />
        </div>

        <button 
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold mt-4 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 disabled:opacity-50"
        >
          {saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
        </button>
      </div>
    </div>
  );
};

const InventoryView = ({ products, onRefresh, onBack }: { products: Product[], onRefresh: () => void, onBack: () => void }) => {
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '', sku: '', category: '', price: 0, cost: 0, stock: 0, min_stock: 5
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
    const method = editingProduct ? 'PUT' : 'POST';
    
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Failed to save');
      setShowModal(false);
      setEditingProduct(null);
      onRefresh();
    } catch (err) {
      alert('حدث خطأ أثناء الحفظ');
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      const res = await fetch(`/api/products/${selectedId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');
      
      setShowConfirm(false);
      setSelectedId(null);
      onRefresh();
    } catch (err: any) {
      alert(`حدث خطأ أثناء الحذف: ${err.message}`);
    }
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: product.price,
      cost: product.cost,
      stock: product.stock,
      min_stock: product.min_stock
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors">
            <ArrowUpRight className="rotate-90" size={24} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">إدارة المستودع</h2>
            <p className="text-slate-500 text-sm">إدارة المخزون والمنتجات والكميات</p>
          </div>
        </div>
        <button 
          onClick={() => { setEditingProduct(null); setFormData({ name: '', sku: '', category: '', price: 0, cost: 0, stock: 0, min_stock: 5 }); setShowModal(true); }}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
        >
          <Plus size={20} />
          إضافة منتج
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">المنتج</th>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">SKU</th>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">الفئة</th>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">السعر</th>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">المخزون</th>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center text-blue-600">
                      <Package size={16} />
                    </div>
                    <span className="font-bold text-slate-900">{product.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600 text-sm">{product.sku}</td>
                <td className="px-6 py-4 text-slate-600 text-sm">{product.category}</td>
                <td className="px-6 py-4 font-bold text-slate-900">{product.price} $</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    product.stock <= product.min_stock ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'
                  }`}>
                    {product.stock} وحدة
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(product)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                      <Settings size={18} />
                    </button>
                    <button onClick={() => { setSelectedId(product.id); setShowConfirm(true); }} className="p-2 text-slate-400 hover:text-rose-600 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal 
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title="حذف منتج"
        message="هل أنت متأكد من حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء."
      />

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-lg p-8 relative shadow-2xl"
            >
              <h3 className="text-xl font-bold mb-6">{editingProduct ? 'تعديل منتج' : 'إضافة منتج جديد'}</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">اسم المنتج</label>
                    <input type="text" required className="w-full bg-slate-50 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">SKU</label>
                    <input type="text" className="w-full bg-slate-50 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={formData.sku}
                      onChange={e => setFormData({...formData, sku: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">الفئة</label>
                    <input type="text" className="w-full bg-slate-50 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={formData.category}
                      onChange={e => setFormData({...formData, category: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">سعر البيع</label>
                    <input type="number" className="w-full bg-slate-50 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={formData.price}
                      onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">التكلفة</label>
                    <input type="number" className="w-full bg-slate-50 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={formData.cost}
                      onChange={e => setFormData({...formData, cost: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">الكمية الحالية</label>
                    <input type="number" className="w-full bg-slate-50 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={formData.stock}
                      onChange={e => setFormData({...formData, stock: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">الحد الأدنى</label>
                    <input type="number" className="w-full bg-slate-50 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                      value={formData.min_stock}
                      onChange={e => setFormData({...formData, min_stock: Number(e.target.value)})} />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors">حفظ</button>
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold hover:bg-slate-200 transition-colors">إلغاء</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const InvoicesView = ({ invoices, products, onRefresh, onBack }: { invoices: Invoice[], products: Product[], onRefresh: () => void, onBack: () => void }) => {
  const [showCreate, setShowCreate] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [type, setType] = useState<'sales' | 'purchase'>('sales');
  const [selectedItems, setSelectedItems] = useState<{product_id: number, quantity: number, price: number}[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedEntityId, setSelectedEntityId] = useState<number | ''>('');

  useEffect(() => {
    fetch('/api/customers').then(res => res.json()).then(setCustomers);
    fetch('/api/suppliers').then(res => res.json()).then(setSuppliers);
  }, []);

  const handleAddItem = (productId: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    setSelectedItems([...selectedItems, { product_id: productId, quantity: 1, price: type === 'sales' ? product.price : product.cost }]);
  };

  const calculateTotal = () => selectedItems.reduce((acc, item) => acc + (item.quantity * item.price), 0);

  const handleSubmit = async () => {
    if (!selectedEntityId) return alert('يرجى اختيار العميل/المورد');
    const invoiceData = {
      type,
      customer_id: type === 'sales' ? selectedEntityId : null,
      supplier_id: type === 'purchase' ? selectedEntityId : null,
      total: calculateTotal(),
      items: selectedItems.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.price,
        subtotal: item.quantity * item.price
      }))
    };

    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invoiceData)
      });
      if (!res.ok) throw new Error('Failed to save');
      setShowCreate(false);
      onRefresh();
    } catch (err) {
      alert('حدث خطأ أثناء حفظ الفاتورة');
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      const res = await fetch(`/api/invoices/${selectedId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');
      
      setShowConfirm(false);
      setSelectedId(null);
      onRefresh();
    } catch (err: any) {
      alert(`حدث خطأ أثناء حذف الفاتورة: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors">
            <ArrowUpRight className="rotate-90" size={24} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">إدارة الفواتير</h2>
            <p className="text-slate-500 text-sm">إنشاء ومتابعة فواتير المبيعات والمشتريات</p>
          </div>
        </div>
        <button 
          onClick={() => setShowCreate(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
        >
          <Plus size={20} />
          فاتورة جديدة
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">رقم الفاتورة</th>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">النوع</th>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">الطرف الآخر</th>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">التاريخ</th>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">الإجمالي</th>
              <th className="px-6 py-4 text-slate-500 font-medium text-sm">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-bold text-slate-900">#{inv.id}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    inv.type === 'sales' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    {inv.type === 'sales' ? 'مبيعات' : 'مشتريات'}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-900 font-medium">{inv.type === 'sales' ? inv.customer_name : inv.supplier_name}</td>
                <td className="px-6 py-4 text-slate-600 text-sm">{new Date(inv.date).toLocaleDateString('ar-SA')}</td>
                <td className="px-6 py-4 font-bold text-slate-900">{inv.total.toLocaleString()} $</td>
                <td className="px-6 py-4">
                  <button onClick={() => { setSelectedId(inv.id); setShowConfirm(true); }} className="p-2 text-slate-400 hover:text-rose-600 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal 
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title="حذف الفاتورة"
        message="هل أنت متأكد من حذف هذه الفاتورة؟ سيتم استرجاع الكميات للمخزون تلقائياً."
      />

      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCreate(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col relative shadow-2xl">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-xl font-bold">إنشاء فاتورة جديدة</h3>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  <button onClick={() => {setType('sales'); setSelectedEntityId(''); setSelectedItems([]);}} className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${type === 'sales' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>مبيعات</button>
                  <button onClick={() => {setType('purchase'); setSelectedEntityId(''); setSelectedItems([]);}} className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${type === 'purchase' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>مشتريات</button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">{type === 'sales' ? 'العميل' : 'المورد'}</label>
                    <select 
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                      value={selectedEntityId}
                      onChange={e => setSelectedEntityId(Number(e.target.value))}
                    >
                      <option value="">اختر {type === 'sales' ? 'العميل' : 'المورد'}</option>
                      {(type === 'sales' ? customers : suppliers).map(e => (
                        <option key={e.id} value={e.id}>{e.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-slate-900">الأصناف</h4>
                      <div className="relative">
                        <Plus className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <select 
                          className="bg-blue-50 text-blue-600 border-none rounded-xl pr-10 pl-4 py-2 text-sm font-bold outline-none cursor-pointer"
                          onChange={e => handleAddItem(Number(e.target.value))}
                          value=""
                        >
                          <option value="">إضافة صنف...</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name} ({p.stock})</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {selectedItems.map((item, idx) => {
                        const product = products.find(p => p.id === item.product_id);
                        return (
                          <div key={idx} className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl">
                            <div className="flex-1">
                              <p className="font-bold text-slate-900">{product?.name}</p>
                              <p className="text-xs text-slate-500">السعر: {item.price} $</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <input 
                                type="number" 
                                min="1"
                                value={item.quantity}
                                onChange={e => {
                                  const newItems = [...selectedItems];
                                  newItems[idx].quantity = Number(e.target.value);
                                  setSelectedItems(newItems);
                                }}
                                className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-1 text-center outline-none"
                              />
                            </div>
                            <div className="w-24 text-left font-bold text-slate-900">
                              {(item.quantity * item.price).toLocaleString()} $
                            </div>
                            <button 
                              onClick={() => setSelectedItems(selectedItems.filter((_, i) => i !== idx))}
                              className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-6 flex flex-col h-fit sticky top-0">
                  <h4 className="font-bold text-slate-900 mb-2">ملخص الفاتورة</h4>
                  {selectedEntityId && (
                    <p className="text-sm text-blue-600 font-bold mb-6">
                      {type === 'sales' ? 'العميل: ' : 'المورد: '}
                      {(type === 'sales' ? customers : suppliers).find(e => e.id === selectedEntityId)?.name}
                    </p>
                  )}
                  <div className="space-y-4 flex-1">
                    <div className="flex justify-between text-slate-500">
                      <span>المجموع الفرعي</span>
                      <span>{calculateTotal().toLocaleString()} $</span>
                    </div>
                <div className="pt-4 border-t border-slate-200 flex justify-between font-black text-xl text-slate-900">
                      <span>الإجمالي</span>
                      <span>{calculateTotal().toLocaleString()} $</span>
                    </div>
                  </div>
                  <button 
                    onClick={handleSubmit}
                    className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold mt-8 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                  >
                    إصدار الفاتورة
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const EntityView = ({ type, onRefresh, onBack }: { type: 'customer' | 'supplier', onRefresh: () => void, onBack: () => void }) => {
  const [entities, setEntities] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editingEntity, setEditingEntity] = useState<any | null>(null);
  const [formData, setFormData] = useState({ name: '', phone: '' });

  useEffect(() => {
    fetch(`/api/${type}s`).then(res => res.json()).then(setEntities);
  }, [type]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingEntity ? `/api/${type}s/${editingEntity.id}` : `/api/${type}s`;
    const method = editingEntity ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Failed to save');
      setShowModal(false);
      setEditingEntity(null);
      onRefresh();
      fetch(`/api/${type}s`).then(res => res.json()).then(setEntities);
    } catch (err) {
      alert('حدث خطأ أثناء الحفظ');
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      const res = await fetch(`/api/${type}s/${selectedId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');
      
      setShowConfirm(false);
      setSelectedId(null);
      fetch(`/api/${type}s`).then(res => res.json()).then(setEntities);
      onRefresh();
    } catch (err: any) {
      alert(`حدث خطأ أثناء الحذف: ${err.message}`);
    }
  };

  const openEdit = (entity: any) => {
    setEditingEntity(entity);
    setFormData({ name: entity.name, phone: entity.phone });
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors">
            <ArrowUpRight className="rotate-90" size={24} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{type === 'customer' ? 'إدارة العملاء' : 'إدارة الموردين'}</h2>
            <p className="text-slate-500 text-sm">متابعة بيانات {type === 'customer' ? 'العملاء' : 'الموردين'} والمعاملات</p>
          </div>
        </div>
        <button 
          onClick={() => { setEditingEntity(null); setFormData({ name: '', phone: '' }); setShowModal(true); }}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
        >
          <Plus size={20} />
          إضافة {type === 'customer' ? 'عميل' : 'مورد'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {entities.map((entity) => (
          <div key={entity.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative">
            <div className="absolute top-4 left-4 flex gap-2">
              <button onClick={() => openEdit(entity)} className="p-2 bg-slate-50 text-slate-400 hover:text-blue-600 rounded-lg transition-colors">
                <Settings size={16} />
              </button>
              <button onClick={() => { setSelectedId(entity.id); setShowConfirm(true); }} className="p-2 bg-slate-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors">
                <Trash2 size={16} />
              </button>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-lg">
                {entity.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-slate-900">{entity.name}</h3>
                <p className="text-xs text-slate-500">{type === 'customer' ? 'عميل نشط' : 'مورد معتمد'}</p>
              </div>
            </div>
            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Bell size={14} />
                <span>{entity.phone || 'لا يوجد هاتف'}</span>
              </div>
            </div>
            <button className="w-full py-2 rounded-lg border border-slate-100 text-slate-600 text-sm font-bold hover:bg-slate-50 transition-colors">
              عرض السجل
            </button>
          </div>
        ))}
      </div>

      <ConfirmModal 
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title={`حذف ${type === 'customer' ? 'عميل' : 'مورد'}`}
        message={`هل أنت متأكد من حذف هذا ${type === 'customer' ? 'العميل' : 'المورد'}؟ لا يمكن التراجع عن هذا الإجراء.`}
      />

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-3xl w-full max-w-lg p-8 relative shadow-2xl">
              <h3 className="text-xl font-bold mb-6">{editingEntity ? 'تعديل' : 'إضافة'} {type === 'customer' ? 'عميل' : 'مورد'} جديد</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">الاسم</label>
                  <input type="text" required className="w-full bg-slate-50 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">رقم الهاتف</label>
                  <input type="text" className="w-full bg-slate-50 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors">حفظ</button>
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold hover:bg-slate-200 transition-colors">إلغاء</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
