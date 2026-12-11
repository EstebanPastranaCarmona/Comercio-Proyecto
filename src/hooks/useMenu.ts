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
    stock: 25,
    isAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1535400255456-984241443b29?w=600&auto=format&fit=crop&q=80',
    tags: ['Recomendado', 'Mariscos'],
  },
  {
    id: '2',
    name: 'Patacones con Mechada y Guacamole',
    description: 'Cuatro patacones crocantes acompañados de carne mechada cocinada a fuego lento, frijoles molidos y guacamole artesanal.',
    priceCRC: 5200,
    priceUSD: 10.1,
    categoryId: 'Entradas',
    stock: 30,
    isAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=600&auto=format&fit=crop&q=80',
    tags: ['Típico', 'Favorito'],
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

export function useDishes(options?: { categoryId?: string; onlyAvailable?: boolean; search?: string }) {
  const { categoryId, onlyAvailable = false, search } = options || {};

  return useQuery({
    queryKey: ['dishes', { categoryId, onlyAvailable, search }],
    queryFn: async (): Promise<Dish[]> => {
      try {
        const productos = await api.getProductos(categoryId, search, !onlyAvailable);
        return productos.map((p) => ({
          id: String(p.id),
          name: p.name,
          description: p.description,
          priceCRC: p.priceCRC,
          priceUSD: p.priceUSD,
          imageUrl: p.imageUrl,
          categoryId: p.category,
          stock: p.stock,
          isAvailable: p.stock > 0,
          tags: p.stock <= 5 && p.stock > 0 ? ['Últimas unidades'] : [],
        }));
      } catch (err) {
        console.warn('Usando catálogo predeterminado de respaldo:', err);
      }

      if (categoryId && categoryId !== 'todos' && categoryId !== 'Todos') {
        return DEFAULT_PRODUCTS.filter((d) => d.categoryId === categoryId);
      }
      return DEFAULT_PRODUCTS;
    },
    staleTime: 1000 * 30,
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
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
      queryClient.invalidateQueries({ queryKey: ['adminMetrics'] });
      queryClient.invalidateQueries({ queryKey: ['clientOrders'] });
    },
  });
}

export function useUpsertDish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dish: Partial<Dish>) => {
      const payload = {
        name: dish.name || '',
        description: dish.description || '',
        priceCRC: Number(dish.priceCRC || 0),
        categoryId: dish.categoryId || 'Platos Fuertes',
        stock: dish.stock !== undefined ? Number(dish.stock) : (dish.isAvailable === false ? 0 : 25),
        isAvailable: dish.isAvailable,
        imageUrl: dish.imageUrl || '',
      };

      if (dish.id) {
        return await api.actualizarProducto(dish.id, payload);
      }
      return await api.crearProducto(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['adminMetrics'] });
    },
  });
}

export function useDeleteDish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return await api.eliminarProducto(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dishes'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['adminMetrics'] });
    },
  });
}

export function useActiveClientOrder(orderId: string | null) {
  return useQuery({
    queryKey: ['activeOrder', orderId],
    queryFn: async (): Promise<KitchenOrder | null> => {
      if (!orderId) return null;
      try {
        const pedido = await api.getSeguimientoPedido(orderId);
        const statusMap: Record<string, OrderStatus> = {
          confirmado: 'nuevo',
          en_preparacion: 'en_curso',
          en_camino: 'listo',
          entregado: 'entregado',
        };
        return {
          id: String(pedido.id),
          tableNumber: pedido.numeroPedido,
          status: statusMap[pedido.estado] || 'nuevo',
          items: pedido.items.map((it) => ({ quantity: it.quantity, name: it.name })),
          totalCRC: pedido.totalCRC,
          totalUSD: pedido.totalUSD,
          createdAt: pedido.fecha,
        };
      } catch {
        return null;
      }
    },
    enabled: Boolean(orderId),
    refetchInterval: 8000,
  });
}

export function useAdminOrders() {
  return useQuery({
    queryKey: ['adminOrders'],
    queryFn: async () => {
      return await api.getPedidos();
    },
    refetchInterval: 5000,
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
      queryClient.invalidateQueries({ queryKey: ['adminMetrics'] });
      queryClient.invalidateQueries({ queryKey: ['activeOrder'] });
      queryClient.invalidateQueries({ queryKey: ['clientOrders'] });
    },
  });
}

export function useClientOrders(idCliente?: number) {
  return useQuery({
    queryKey: ['clientOrders', idCliente],
    queryFn: async () => {
      if (!idCliente) return [];
      return await api.getPedidosCliente(idCliente);
    },
    enabled: Boolean(idCliente),
  });
}

export function useAdminClients() {
  return useQuery({
    queryKey: ['adminClients'],
    queryFn: async () => await api.getClientesAdmin(),
  });
}

export function useAdminConsultas() {
  return useQuery({
    queryKey: ['adminConsultas'],
    queryFn: async () => await api.getConsultasAdmin(),
    refetchInterval: 8000,
  });
}

export function useRespondConsulta() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, estado, respuesta }: { id: number; estado: 'pendiente' | 'atendida'; respuesta: string }) => {
      return await api.responderConsulta(id, estado, respuesta);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminConsultas'] });
      queryClient.invalidateQueries({ queryKey: ['adminMetrics'] });
    },
  });
}

export function useAdminMetrics() {
  return useQuery({
    queryKey: ['adminMetrics'],
    queryFn: async () => await api.getMetricasAdmin(),
    refetchInterval: 8000,
  });
}
