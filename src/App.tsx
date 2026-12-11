import { useEffect, useState } from 'react';
import { useMenuStore } from './store/useMenuStore';
import { useAuth } from './hooks/useAuth';
import { useClientAuth } from './hooks/useClientAuth';
import { useCategories, useDishes, useUpsertDish, useDeleteDish, useActiveClientOrder } from './hooks/useMenu';
import { TopHeader } from './components/layout/TopHeader';
import { HomeHero } from './components/menu/HomeHero';
import { FeaturedDishes } from './components/menu/FeaturedDishes';
import { DishCard } from './components/menu/DishCard';
import { DishDetailModal } from './components/menu/DishDetailModal';
import { CartDrawer } from './components/menu/CartDrawer';
import { ClientAuthModal } from './components/auth/ClientAuthModal';
import { OrderStatusBanner } from './components/menu/OrderStatusBanner';
import { OrderTrackingModal } from './components/menu/OrderTrackingModal';
import { ContactSection } from './components/menu/ContactSection';
import { Footer } from './components/layout/Footer';
import { SecurityPolicyModal } from './components/menu/SecurityPolicyModal';
import { FloatingBar } from './components/layout/FloatingBar';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminSidebar, type AdminSection } from './components/admin/AdminSidebar';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { KitchenDisplaySystem } from './components/admin/KitchenDisplaySystem';
import { QrGenerator } from './components/admin/QrGenerator';
import { OrdersTable } from './components/admin/OrdersTable';
import { DishTable } from './components/admin/DishTable';
import { DishEditModal } from './components/admin/DishEditModal';
import { AdminClientsAndSupport } from './components/admin/AdminClientsAndSupport';
import type { Dish } from './types/database';

export default function App() {
  const {
    syncTableFromUrl,
    selectedDish,
    setSelectedDish,
    exchangeRate,
    setExchangeRate,
    currency,
    addItemToDiner,
    activeOrderId,
    activeOrder: storeActiveOrder,
    setActiveOrderId,
    setActiveOrder,
    isCartOpen,
    isTrackingOpen,
  } = useMenuStore();

  const { isAuthModalOpen } = useClientAuth();

  const { data: remoteActiveOrder } = useActiveClientOrder(activeOrderId);

  useEffect(() => {
    if (remoteActiveOrder) {
      const isDelivered = remoteActiveOrder.status === 'entregado';
      const isStale = remoteActiveOrder.createdAt
        ? Date.now() - new Date(remoteActiveOrder.createdAt).getTime() > 6 * 60 * 60 * 1000
        : false;

      if (isDelivered || isStale) {
        setActiveOrderId(null);
        setActiveOrder(null);
      } else {
        setActiveOrder(remoteActiveOrder);
      }
    }
  }, [remoteActiveOrder, setActiveOrder, setActiveOrderId]);

  const activeOrder = remoteActiveOrder || storeActiveOrder;
  const hasActiveOrder = Boolean(activeOrder && activeOrder.status !== 'entregado');

  const { isAuthenticated, signIn, signOut } = useAuth();

  const [isAdminRoute, setIsAdminRoute] = useState(() => {
    return window.location.pathname.startsWith('/admin');
  });

  const [adminSection, setAdminSection] = useState<AdminSection>('resumen');

  const { data: dbCategories = [], isLoading: isLoadingCategories } = useCategories();
  const { data: dbDishes = [], isLoading: isLoadingDishes } = useDishes({ onlyAvailable: false });
  const upsertDishMutation = useUpsertDish();
  const deleteDishMutation = useDeleteDish();

  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLargeView, setIsLargeView] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [isSecurityOpen, setIsSecurityOpen] = useState(false);

  useEffect(() => {
    syncTableFromUrl();

    const handlePopState = () => {
      setIsAdminRoute(window.location.pathname.startsWith('/admin'));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [syncTableFromUrl]);

  const dishesWithCalculatedUSD = dbDishes.map((d) => ({
    ...d,
    priceUSD: Number((d.priceCRC / (exchangeRate || 515)).toFixed(2)),
  }));

  const availableDishes = dishesWithCalculatedUSD.filter((d) => d.isAvailable);

  const filteredCatalogDishes = dishesWithCalculatedUSD.filter((d) => {
    const matchesCat = selectedCategory === 'Todos' || d.categoryId === selectedCategory;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q) ||
      d.categoryId.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const scrollToMenu = () => {
    const element = document.getElementById('menu-catalog');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleAvailability = (dish: Dish) => {
    upsertDishMutation.mutate({
      ...dish,
      stock: dish.isAvailable ? 0 : 20,
      isAvailable: !dish.isAvailable,
    });
  };

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setIsAdminRoute(path.startsWith('/admin'));
  };

  // ========================================================
  // RUTA PRIVADA: /admin (PANEL BACK-END COMPLETO)
  // ========================================================
  if (isAdminRoute) {
    if (!isAuthenticated) {
      return (
        <div className="min-h-screen bg-[#FBFBF9] flex flex-col justify-center p-4">
          <div className="mb-4 text-center">
            <button
              onClick={() => navigateTo('/')}
              className="text-xs text-gray-500 hover:text-gray-900 font-semibold"
            >
              ← Volver al Store-Front de Casa Tamarindo
            </button>
          </div>
          <AdminLogin
            onLogin={async (email, pass) => {
              await signIn(email, pass);
            }}
          />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#FBFBF9] flex flex-col lg:flex-row">
        <AdminSidebar
          currentSection={adminSection}
          onSelectSection={setAdminSection}
          onGoToRestaurant={() => navigateTo('/')}
          onLogout={() => signOut()}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 lg:overflow-y-auto lg:max-h-screen">
          {adminSection === 'resumen' && <AdminDashboard />}
          {adminSection === 'pedidos' && <OrdersTable />}
          {adminSection === 'cocina' && <KitchenDisplaySystem />}
          {adminSection === 'clientes' && <AdminClientsAndSupport />}
          {adminSection === 'qr' && <QrGenerator />}

          {adminSection === 'carta' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-black/[0.05] shadow-sm">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#1C3F32] block mb-1">
                    BACK-END DE APROVISIONAMIENTO E INVENTARIO
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-gray-900">
                    Catálogo y Existencias (SQLite)
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    {dbDishes.length} platillos registrados en base de datos
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 bg-stone-50 border border-black/[0.06] px-3.5 py-2 rounded-2xl text-xs">
                    <span className="text-gray-500 font-medium">Tasa Casa: $1 =</span>
                    <span className="font-bold text-gray-900 font-mono">₡</span>
                    <input
                      type="number"
                      step="5"
                      min="100"
                      value={exchangeRate}
                      onChange={(e) => setExchangeRate(parseFloat(e.target.value) || 515)}
                      className="w-16 bg-white border border-gray-200 rounded-xl px-2 py-1 text-xs font-bold font-mono text-gray-900 text-center focus:outline-none focus:ring-1 focus:ring-[#1C3F32]"
                    />
                  </div>

                  <button
                    onClick={() => {
                      setEditingDish(null);
                      setIsEditModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 bg-[#1C3F32] hover:bg-[#152e25] text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-transform duration-100 active:scale-[0.98]"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Nuevo platillo</span>
                  </button>
                </div>
              </div>

              <DishTable
                dishes={dishesWithCalculatedUSD}
                categories={dbCategories}
                onEdit={(dish) => {
                  setEditingDish(dish);
                  setIsEditModalOpen(true);
                }}
                onDelete={(id) => deleteDishMutation.mutate(id)}
                onToggleAvailability={handleToggleAvailability}
              />

              <DishEditModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                categories={dbCategories}
                dish={editingDish}
                isLoading={upsertDishMutation.isPending}
                onSave={async (dishData) => {
                  await upsertDishMutation.mutateAsync(dishData);
                  setIsEditModalOpen(false);
                }}
              />
            </div>
          )}
        </main>
      </div>
    );
  }

  // ========================================================
  // RUTA PÚBLICA (/): STORE-FRONT CASA TAMARINDO
  // ========================================================
  return (
    <div className="min-h-screen bg-[#FBFBF9] text-gray-900 pb-20">
      <TopHeader onOpenSecurity={() => setIsSecurityOpen(true)} />

      <main className="max-w-4xl mx-auto px-4 space-y-6">
        <HomeHero onExplore={scrollToMenu} />

        {/* Franja de Propuesta de Valor y Diferenciadores (Front-End Mercadeo) */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 px-1 text-xs">
          {[
            { icon: '🌿', title: 'Cocina Local', desc: 'Ingredientes frescos del Pacífico' },
            { icon: '🚚', title: 'Envío Gratis', desc: 'En pedidos desde ₡25,000' },
            { icon: '💱', title: 'Bimoneda', desc: 'Precios en ₡ CRC y $ USD' },
            { icon: '🔒', title: 'Compra Segura', desc: 'Ley 8968 y 7472 · Sin guardar CVV' },
          ].map((b) => (
            <div
              key={b.title}
              className="bg-white rounded-2xl border border-black/[0.05] p-3 shadow-sm flex items-start gap-2.5"
            >
              <span className="text-lg shrink-0">{b.icon}</span>
              <div>
                <h3 className="font-bold text-gray-900 text-[11px]">{b.title}</h3>
                <p className="text-[10px] text-gray-500 leading-snug">{b.desc}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Platillos Destacados */}
        <div id="destacados" className="scroll-mt-20">
          <FeaturedDishes
            dishes={availableDishes}
            currency={currency}
            onSelectDish={(d) => setSelectedDish(d)}
            onAddToCart={(d) => addItemToDiner(d)}
          />
        </div>

        {/* Catálogo de Productos con Buscador y Categorías */}
        <section id="menu-catalog" className="scroll-mt-20 pt-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex gap-3 overflow-x-auto no-scrollbar py-1">
              <button
                onClick={() => setSelectedCategory('Todos')}
                className={`shrink-0 font-serif text-base sm:text-xl font-bold transition-all px-1 py-0.5 whitespace-nowrap ${
                  selectedCategory === 'Todos'
                    ? 'text-gray-900 border-b-2 border-gray-900'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                Todos
              </button>
              {isLoadingCategories ? (
                <span className="text-xs text-gray-400 py-1">Cargando...</span>
              ) : (
                dbCategories.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`shrink-0 font-serif text-base sm:text-xl font-bold transition-all px-1 py-0.5 capitalize whitespace-nowrap ${
                        isSelected
                          ? 'text-gray-900 border-b-2 border-gray-900'
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-52">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar platillo..."
                  className="w-full bg-white border border-gray-200 rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#1C3F32]"
                />
                <span className="absolute left-2.5 top-1.5 text-gray-400 text-xs">🔍</span>
              </div>

              <div className="flex items-center bg-white border border-gray-200 rounded-xl p-0.5 shadow-sm shrink-0">
                <button
                  onClick={() => setIsLargeView(false)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    !isLargeView ? 'bg-black text-white' : 'text-gray-400'
                  }`}
                  title="Cuadrícula"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  onClick={() => setIsLargeView(true)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isLargeView ? 'bg-black text-white' : 'text-gray-400'
                  }`}
                  title="Vista Grande"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {isLoadingDishes ? (
            <div className="py-12 text-center text-xs text-gray-400">
              Cargando carta...
            </div>
          ) : filteredCatalogDishes.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-400 bg-white rounded-3xl border border-gray-100 p-6">
              No se encontraron platillos con ese filtro o búsqueda.
            </div>
          ) : (
            <div
              className={`grid gap-3.5 ${
                isLargeView ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
              }`}
            >
              {filteredCatalogDishes.map((dish) => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  isLargeView={isLargeView}
                  onSelect={(d: Dish) => setSelectedDish(d)}
                />
              ))}
            </div>
          )}
        </section>

        <ContactSection />

        <DishDetailModal
          dish={selectedDish}
          onClose={() => setSelectedDish(null)}
        />

        <CartDrawer />

        <ClientAuthModal />

        <OrderTrackingModal />

        <SecurityPolicyModal
          isOpen={isSecurityOpen}
          onClose={() => setIsSecurityOpen(false)}
        />

        <OrderStatusBanner order={activeOrder} />

        <FloatingBar
          isLargeView={isLargeView}
          onToggleLargeView={() => setIsLargeView(!isLargeView)}
          hasActiveOrder={
            hasActiveOrder ||
            isCartOpen ||
            isTrackingOpen ||
            isSecurityOpen ||
            isAuthModalOpen ||
            Boolean(selectedDish)
          }
        />
      </main>

      <Footer onOpenSecurity={() => setIsSecurityOpen(true)} />
    </div>
  );
}
