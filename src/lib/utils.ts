import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Currency } from '../types/database';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number, currency: Currency): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  if (currency === 'CRC') {
    const formatted = new Intl.NumberFormat('es-CR', {
      maximumFractionDigits: 0,
    }).format(safeAmount);
    return `₡${formatted}`;
  }

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
  return `$${formatted}`;
}

/**
 * Convierte cualquier archivo de imagen a formato WebP optimizado en el navegador
 * y retorna un DataURL compacto listo para guardar localmente sin depender de almacenamiento externo.
 */
export async function convertToWebPDataUrl(file: File, maxWidth = 720, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.src = objectUrl;

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('No se pudo inicializar canvas para procesar imagen.'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/webp', quality);
      resolve(dataUrl);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Error al cargar archivo de imagen.'));
    };
  });
}

// Alias compatible con llamadas existentes
export async function uploadDishImage(file: File): Promise<string> {
  return await convertToWebPDataUrl(file);
}
