import React from 'react';
import type { Dish, Currency } from '../../types/database';
import { formatPrice } from '../../lib/utils';

interface FeaturedDishesProps {
  dishes: Dish[];
  currency: Currency;
  onSelectDish: (dish: Dish) => void;
  onAddToCart: (dish: Dish) => void;
}

export const FeaturedDishes: React.FC<FeaturedDishesProps> = ({
  dishes,
  currency,
  onSelectDish,
  onAddToCart,
}) => {
  // Tomar hasta 3 platillos destacados (por ejemplo los primeros o los que tengan precio relevante)
  const featured = dishes.slice(0, 3);
  if (featured.length === 0) return null;

  return (
    <section className="py-4">
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#1C3F32]">
            RECOMENDACIONES DEL CHEF
          </span>
          <h2 className="font-serif text-2xl font-bold text-gray-900">
            Platillos Destacados
          </h2>
        </div>
        <span className="hidden sm:inline text-xs text-gray-400 font-medium">Favoritos</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {featured.map((dish) => {
          const price = currency === 'CRC' ? dish.priceCRC : dish.priceUSD;
          return (
            <div
              key={`featured-${dish.id}`}
              className="group bg-white rounded-2xl border border-black/[0.06] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div
                className="relative h-40 sm:h-36 bg-stone-100 overflow-hidden cursor-pointer"
                onClick={() => onSelectDish(dish)}
              >
                {dish.imageUrl ? (
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-300 text-3xl font-serif">
                    CT
                  </div>
                )}
                <span className="absolute top-2 left-2 bg-[#1C3F32] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
                  Destacado
                </span>
              </div>

              <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
                <div>
                  <h3
                    onClick={() => onSelectDish(dish)}
                    className="font-serif font-bold text-sm text-gray-900 group-hover:text-[#1C3F32] transition-colors cursor-pointer line-clamp-1"
                  >
                    {dish.name}
                  </h3>
                  <p className="text-[11px] text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                    {dish.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <span className="font-bold text-xs text-gray-900 font-mono">
                    {formatPrice(price, currency)}
                  </span>
                  <button
                    onClick={() => onAddToCart(dish)}
                    className="bg-[#1C3F32] hover:bg-[#142e25] text-white text-[11px] font-semibold px-3 py-1.5 rounded-xl shadow-sm active:scale-95 transition-all flex items-center gap-1.5"
                  >
                    <span>+ Agregar</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
