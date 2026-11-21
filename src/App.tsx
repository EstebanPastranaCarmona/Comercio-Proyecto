import { useEffect, useState } from 'react';
import { useMenuStore } from './store/useMenuStore';
import { useAuth } from './hooks/useAuth';
import { useCategories, useDishes, useUpsertDish, useDeleteDish, useActiveClientOrder } from './hooks/useMenu';
import { TopHeader } from './components/layout/TopHeader';
import { HomeHero } from './components/menu/HomeHero';
import { FeaturedDishes } from './components/menu/FeaturedDishes';
import { DishCard } from './components/menu/DishCard';
import { DishDetailModal } from './components/menu/DishDetailModal';
import { CartDrawer } from './components/menu/CartDrawer';
import { ClientAuthModal } from './components/auth/ClientAuthModal';
import { OrderStatusBanner } from './components/menu/OrderStatusBanner';
import { ContactSection } from './components/menu/ContactSection';
import { Footer } from './components/layout/Footer';
import { SecurityPolicyModal } from './components/menu/SecurityPolicyModal';
import { FloatingBar } from './components/layout/FloatingBar';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminSidebar, type AdminSection } from './components/admin/AdminSidebar';
import { KitchenDisplaySystem } from './components/admin/KitchenDisplaySystem';
import { QrGenerator } from './components/admin/QrGenerator';
import { OrdersTable } from './components/admin/OrdersTable';
import { DishTable } from './components/admin/DishTable';
import { DishEditModal } from './components/admin/DishEditModal';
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
  } = useMenuStore();

  const { data: remoteActiveOrder } = useActiveClientOrder(activeOrderId);

  // Sincronizar store local cuando Supabase actualice el pedido en tiempo real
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

  const [adminSection, setAdminSection] = useState<AdminSection>('pedidos');

  const { data: dbCategories = [], isLoading: isLoadingCategories } = useCategories();
  const { data: dbDishes = [], isLoading: isLoadingDishes } = useDishes({ onlyAvailable: false });
  const upsertDishMutation = useUpsertDish();
  const deleteDishMutation = useDeleteDish();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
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

  useEffect(() => {
    if (dbCategories.length > 0 && !selectedCategory) {
      setSelectedCategory(dbCategories[0].id);
    }
  }, [dbCategories, selectedCategory]);

  // Recalcular USD de cada plato dinámicamente según la tasa activa de la casa
  const dishesWithCalculatedUSD = dbDishes.map((d) => ({
    ...d,
    priceUSD: Number((d.priceCRC / (exchangeRate || 515)).toFixed(2)),
  }));

  const availableDishes = dishesWithCalculatedUSD.filter((d) => d.isAvailable);
  const currentCategoryDishes = selectedCategory
    ? availableDishes.filter((d) => d.categoryId === selectedCategory)
    : availableDishes;

  const scrollToMenu = () => {
    const element = document.getElementById('menu-catalog');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleAvailability = (dish: Dish) => {
    upsertDishMutation.mutate({
      ...dish,
      isAvailable: !dish.isAvailable,
    });
  };

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setIsAdminRoute(path.startsWith('/admin'));
  };

  // ========================================================
  // RUTA PRIVADA: /admin (DESKTOP PANEL COMPLETO)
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
              ← Volver al Menú de Comensales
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
      <div className="min-h-screen bg-[#FBFBF9] flex">
        <AdminSidebar
          currentSection={adminSection}
          onSelectSection={setAdminSection}
          onGoToRestaurant={() => navigateTo('/')}
          onLogout={() => signOut()}
        />

        <main className="flex-1 p-8 overflow-y-auto max-h-screen">
          {adminSection === 'cocina' && <KitchenDisplaySystem />}

          {adminSection === 'carta' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-black/[0.05] shadow-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-1">
                    CARTA DEL RESTAURANTE
                  </span>
                  <h2 className="font-serif text-3xl font-bold text-gray-900">
                    Platillos y Categorías
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    {dbDishes.length} platillos registrados
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {/* Ajuste rápido de la tasa de cambio de la casa */}
                  <div className="flex items-center gap-2 bg-stone-50 border border-black/[0.06] px-3.5 py-2 rounded-2xl text-xs">
                    <span className="text-gray-500 font-medium">Tasa Casa: $1 USD =</span>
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
                    className="inline-flex items-center gap-2 bg-[#1C3F32] hover:bg-[#152e25] text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-transform duration-100 active:scale-[0.98] border border-white/10"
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

          {adminSection === 'pedidos' && <OrdersTable />}

          {adminSection === 'qr' && <QrGenerator />}

          {['resumen', 'promociones', 'sugerencias', 'apariencia'].includes(
            adminSection
          ) && (
            <div className="bg-white p-12 rounded-3xl border border-gray-100 text-center space-y-2">
              <h3 className="font-serif text-2xl font-bold text-gray-900 capitalize">
                Módulo de {adminSection}
              </h3>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                Este módulo está listo para enlazar más configuraciones de tu restaurante.
              </p>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ========================================================
  // RUTA PÚBLICA (/): MENÚ CLIENTES & TIENDA VIRTUAL
  // ========================================================
  return (
    <div className="min-h-screen bg-[#FBFBF9] text-gray-900 pb-20">
      <TopHeader onOpenSecurity={() => setIsSecurityOpen(true)} />

      <main className="max-w-4xl mx-auto px-4 space-y-6">
        <HomeHero onExplore={scrollToMenu} />

        {/* Sección de Platillos Destacados (Actividad 3) */}
        <div id="destacados">
          <FeaturedDishes
            dishes={availableDishes}
            currency={currency}
            onSelectDish={(d) => setSelectedDish(d)}
            onAddToCart={(d) => addItemToDiner(d)}
          />
        </div>

        {/* Catálogo de Productos (Actividades 3 y 4) */}
        <section id="menu-catalog" className="pt-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
              {isLoadingCategories ? (
                <span className="text-xs text-gray-400 py-1">Cargando categorías...</span>
              ) : dbCategories.length === 0 ? (
                <span className="text-xs text-gray-400 py-1">No hay categorías registradas</span>
              ) : (
                dbCategories.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`font-serif text-lg sm:text-xl font-bold transition-all px-1 capitalize whitespace-nowrap ${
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

            <div className="flex items-center bg-white border border-gray-200 rounded-xl p-0.5 shadow-2xs">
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

          {isLoadingDishes ? (
            <div className="py-12 text-center text-xs text-gray-400">
              Cargando carta...
            </div>
          ) : currentCategoryDishes.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-400 bg-white rounded-3xl border border-gray-100 p-6">
              No hay platos disponibles en esta categoría.
            </div>
          ) : (
            <div
              className={`grid gap-3.5 ${
                isLargeView ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
              }`}
            >
              {currentCategoryDishes.map((dish) => (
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

        {/* Sección de Información de Contacto (Actividad 3) */}
        <ContactSection />

        <DishDetailModal
          dish={selectedDish}
          onClose={() => setSelectedDish(null)}
        />

        <CartDrawer />

        <ClientAuthModal />

        <SecurityPolicyModal
          isOpen={isSecurityOpen}
          onClose={() => setIsSecurityOpen(false)}
        />

        <OrderStatusBanner order={activeOrder} />

        <FloatingBar
          isLargeView={isLargeView}
          onToggleLargeView={() => setIsLargeView(!isLargeView)}
          hasActiveOrder={hasActiveOrder}
        />
      </main>

      {/* Pie de página (Actividad 3) */}
      <Footer onOpenSecurity={() => setIsSecurityOpen(true)} />
    </div>
  );
}
