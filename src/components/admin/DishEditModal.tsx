import React, { useState, useEffect, useRef } from 'react';
import type { Dish, Category } from '../../types/database';
import { useMenuStore } from '../../store/useMenuStore';
import { formatPrice, uploadDishImage } from '../../lib/utils';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface DishEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (dishData: Partial<Dish>) => Promise<void>;
  dish?: Dish | null;
  categories: Category[];
  isLoading?: boolean;
}

export const DishEditModal: React.FC<DishEditModalProps> = ({
  isOpen,
  onClose,
  onSave,
  dish,
  categories,
  isLoading,
}) => {
  const { exchangeRate } = useMenuStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    priceCRC: 0,
    stock: 25,
    imageUrl: '',
    categoryId: 'Platos Fuertes',
    isAvailable: true,
  });

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');

  useEffect(() => {
    if (dish) {
      setFormData({
        name: dish.name || '',
        description: dish.description || '',
        priceCRC: dish.priceCRC || 0,
        stock: dish.stock ?? 25,
        imageUrl: dish.imageUrl || '',
        categoryId: dish.categoryId || (categories[0]?.id ?? 'Platos Fuertes'),
        isAvailable: dish.isAvailable ?? true,
      });
      setImagePreview(dish.imageUrl || '');
    } else {
      setFormData({
        name: '',
        description: '',
        priceCRC: 0,
        stock: 25,
        imageUrl: '',
        categoryId: categories[0]?.id ?? 'Platos Fuertes',
        isAvailable: true,
      });
      setImagePreview('');
    }
  }, [dish, categories, isOpen]);

  const calculatedUSD = Number((formData.priceCRC / (exchangeRate || 515)).toFixed(2));

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingImage(true);
      const dataUrl = await uploadDishImage(file);
      setFormData((prev) => ({ ...prev, imageUrl: dataUrl }));
      setImagePreview(dataUrl);
    } catch (err: any) {
      alert(`Error al procesar la imagen: ${err?.message || 'Error desconocido'}`);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const stockFinal = formData.isAvailable ? Math.max(0, Number(formData.stock)) : 0;
    await onSave({
      ...(dish?.id ? { id: dish.id } : {}),
      name: formData.name,
      description: formData.description,
      priceCRC: Number(formData.priceCRC),
      priceUSD: calculatedUSD,
      stock: stockFinal,
      imageUrl: formData.imageUrl,
      categoryId: formData.categoryId,
      isAvailable: stockFinal > 0,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={dish ? 'Editar Platillo e Inventario' : 'Nuevo Platillo'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre *</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full rounded-2xl border border-gray-200 px-3.5 py-2 text-xs focus:border-[#1C3F32] focus:outline-none"
            placeholder="Ej: Casado con Carne en Salsa"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Descripción</label>
          <textarea
            rows={2}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full rounded-2xl border border-gray-200 px-3.5 py-2 text-xs focus:border-[#1C3F32] focus:outline-none"
            placeholder="Detalles, acompañamientos o ingredientes..."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Precio (₡ CRC) *
            </label>
            <input
              type="number"
              required
              step="50"
              min="100"
              value={formData.priceCRC || ''}
              onChange={(e) => setFormData({ ...formData, priceCRC: parseFloat(e.target.value) || 0 })}
              className="w-full rounded-2xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">
              USD (Auto)
            </label>
            <div className="w-full rounded-2xl bg-gray-50 border border-gray-200 px-3 py-2 text-xs font-bold text-gray-700">
              {formatPrice(calculatedUSD, 'USD')}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Existencia (uds) *
            </label>
            <input
              type="number"
              required
              min="0"
              value={formData.stock}
              onChange={(e) => {
                const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                setFormData({ ...formData, stock: val, isAvailable: val > 0 });
              }}
              className="w-full rounded-2xl border border-gray-200 px-3 py-2 text-xs font-bold font-mono text-[#1C3F32]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Categoría</label>
          <select
            value={formData.categoryId}
            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            className="w-full rounded-2xl border border-gray-200 px-3.5 py-2 text-xs"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Imagen del platillo (URL o archivo local WebP)
          </label>
          <input
            type="text"
            value={formData.imageUrl}
            onChange={(e) => {
              setFormData({ ...formData, imageUrl: e.target.value });
              setImagePreview(e.target.value);
            }}
            placeholder="https://images.unsplash.com/..."
            className="w-full rounded-2xl border border-gray-200 px-3.5 py-2 text-xs mb-2 focus:border-[#1C3F32] focus:outline-none"
          />

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageFileChange}
            accept="image/*"
            className="hidden"
          />

          <div className="flex items-center gap-3">
            {imagePreview ? (
              <div className="w-16 h-16 rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 shrink-0">
                <img src={imagePreview} alt="Vista previa" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center text-gray-300 shrink-0 text-xs">
                Sin foto
              </div>
            )}

            <button
              type="button"
              disabled={isUploadingImage}
              onClick={() => fileInputRef.current?.click()}
              className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all"
            >
              {isUploadingImage ? 'Optimizando WebP...' : 'Subir archivo local'}
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isLoading || isUploadingImage}
            className="bg-[#1C3F32] hover:bg-[#142e25] text-white"
          >
            Guardar en SQLite
          </Button>
        </div>
      </form>
    </Modal>
  );
};
