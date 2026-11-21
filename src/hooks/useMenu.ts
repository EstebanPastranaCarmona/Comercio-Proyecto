import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, type CreatePedidoPayload, type CreatePedidoResponse } from '../lib/api';
import type { Category, Dish, KitchenOrder, OrderStatus } from '../types/database';

const DEFAULT_PRODUCTS: Dish[] = [
  {
    id: '1',
    name: 'Ceviche Mixto Casa Tamarindo',
    description: 'Pescado fresco del Pacífico, camarones, cebolla morada, cilantro, maíz dulce y marinada en leche de tigre con infusión de tamarindo.',
    priceCRC: 6500,
    priceUSD: 12.62,
    categoryId: 'Entradas',
    isAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1535400255456-984241443b29?w=600&auto=format&fit=crop&q=80',
    tags: ['Recomendado', 'Mariscos'],
  },
  {
    id: '2',
    name: 'Patacones con Mechada y Guacamole',
    description: 'Cuatro patacones crocantes acompañados de carne mechada cocinada a fuego lento, frijoles molidos y guacamole artesanal.',
    priceCRC: 5200,
    priceUSD: 10.10,
    categoryId: 'Entradas',
    isAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=600&auto=format&fit=crop&q=80',
    tags: ['Típico', 'Favorito'],
  },
  {
    id: '3',
    name: 'Ribeye Steak en Mantequilla de Romero',
    description: 'Corte Premium de 350g a la parrilla con mantequilla aromatizada de hierbas, puré rústico de papa y vegetales salteados.',
    priceCRC: 14500,
    priceUSD: 28.16,
    categoryId: 'Platos Fuertes',
    isAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1558030006-450675393462?w=600&auto=format&fit=crop&q=80',
    tags: ['Cortes', 'Chef'],
  },
  {
    id: '4',
    name: 'Salmón Glaseado al Maracuyá',
    description: 'Filete de salmón fresco a la plancha con glaseado agridulce de maracuyá, servido con arroz con coco y ensalada verde.',
    priceCRC: 12800,
    priceUSD: 24.85,
    categoryId: 'Platos Fuertes',
    isAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&auto=format&fit=crop&q=80',
    tags: ['Pescados', 'Gourmet'],
  },
  {
    id: '5',
    name: 'Hamburguesa Tamarindo Prime',
    description: '200g de carne de res Angus, queso provolone ahumado, tocineta crujiente, cebolla caramelizada y salsa BBQ de tamarindo.',
    priceCRC: 8200,
    priceUSD: 15.92,
    categoryId: 'Platos Fuertes',
    isAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    tags: ['Bestseller'],
  },
  {
    id: '6',
    name: 'Risotto de Hongos Portobello',
    description: 'Arroz arborio cocido al dente en caldo de hongos, queso parmesano reggiano y aceite de trufas blancas.',
    priceCRC: 9800,
    priceUSD: 19.03,
    categoryId: 'Platos Fuertes',
    isAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=600&auto=format&fit=crop&q=80',
    tags: ['Vegetariano'],
  },
  {
    id: '7',
    name: 'Cheesecake de Frutos Rojos',
    description: 'Clásico cheesecake estilo New York con base de galleta crocante y coulis casero de frutos silvestres.',
    priceCRC: 3800,
    priceUSD: 7.38,
    categoryId: 'Postres',
    isAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&auto=format&fit=crop&q=80',
    tags: ['Dulce'],
  },
  {
    id: '8',
    name: 'Limonada de Hierbabuena y Jengibre',
    description: 'Bebida artesanal refrescante con jugo natural de limón criollo, hierbabuena fresca y un toque sutil de jengibre.',
    priceCRC: 2200,
    priceUSD: 4.27,
    categoryId: 'Bebidas',
    isAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80',
    tags: ['Artesanal'],
  },
];

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async (): Promise<Category[]> => {
      try {
        const catStrings = await api.getCategorias();
        if (catStrings.length > 0) {
          return catStrings.map((cat) => ({
            id: cat,
            name: cat,
            slug: cat.toLowerCase(),
          }));
        }
      } catch (err) {
        console.warn('Usando categorías predeterminadas:', err);
      }
      return [
        { id: 'Entradas', name: 'Entradas' },
        { id: 'Platos Fuertes', name: 'Platos Fuertes' },
        { id: 'Postres', name: 'Postres' },
        { id: 'Bebidas', name: 'Bebidas' },
      ];
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useDishes(options?: { categoryId?: string; onlyAvailable?: boolean }) {
  const { categoryId } = options || {};

  return useQuery({
    queryKey: ['dishes', { categoryId }],
    queryFn: async (): Promise<Dish[]> => {
      try {
        const productos = await api.getProductos(categoryId);
        if (productos.length > 0) {
          return productos.map((p) => ({
            id: String(p.id),
            name: p.name,
            description: p.description,
            priceCRC: p.priceCRC,
            priceUSD: p.priceUSD,
            imageUrl: p.imageUrl,
            categoryId: p.category,
            isAvailable: p.stock > 0,
            tags: [],
          }));
        }
      } catch (err) {
        console.warn('Usando catálogo predeterminado de respaldo:', err);
      }

      if (categoryId && categoryId !== 'todos') {
        return DEFAULT_PRODUCTS.filter((d) => d.categoryId === categoryId);
      }
      return DEFAULT_PRODUCTS;
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreatePedidoPayload): Promise<CreatePedidoResponse> => {
      return await api.crearPedido(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
    },
  });
}

// Hooks auxiliares para soporte del panel admin / compatibilidad
export function useUpsertDish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dish: Partial<Dish>) => {
      return dish;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
    },
  });
}

export function useDeleteDish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
    },
  });
}

export function useActiveClientOrder(orderId: string | null) {
  return useQuery({
    queryKey: ['activeOrder', orderId],
    queryFn: async (): Promise<KitchenOrder | null> => {
      return null;
    },
    enabled: Boolean(orderId),
  });
}

export function useKitchenOrders() {
  return useQuery({
    queryKey: ['kitchenOrders'],
    queryFn: async (): Promise<KitchenOrder[]> => {
      return [];
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: OrderStatus }) => {
      return { orderId, status };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kitchenOrders'] });
    },
  });
}

export function useDeleteOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orderId: string) => {
      return orderId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kitchenOrders'] });
    },
  });
}

export function useAdminOrders() {
  return useQuery({
    queryKey: ['adminOrders'],
    queryFn: async () => {
      return await api.getPedidos();
    },
    refetchInterval: 5000, // Refrescar automáticamente cada 5 segundos
  });
}

export function useUpdateAdminOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, estado }: { id: number; estado: string }) => {
      return await api.actualizarEstadoPedido(id, estado);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
    },
  });
}
