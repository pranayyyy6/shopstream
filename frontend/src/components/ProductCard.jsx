import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { getProductImage } from '../utils/productImages'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const image = getProductImage(product, 600)

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0
    }).format(price)

  const originalPrice = Math.round(product.price * 1.25)
  const discount = Math.round((1 - product.price / originalPrice) * 100)

  return (
    <div className="group hover-lift">
      <div className="relative overflow-hidden bg-gray-50 img-zoom"
           style={{aspectRatio: '3/4'}}>
        <Link to={`/products/${product.id}`}>
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={e => {
              e.target.src = `https://picsum.photos/seed/${product.id}/600/600`
            }}
          />
        </Link>

        {discount > 0 && (
          <div className="absolute top-3 left-3 bg-white text-black text-xs
                          px-2 py-1 tracking-wider">
            -{discount}%
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 bg-black text-white
                        text-xs tracking-widest uppercase py-3 text-center
                        translate-y-full group-hover:translate-y-0
                        transition-transform duration-300 cursor-pointer"
             onClick={() => addToCart(product)}>
          Quick add
        </div>
      </div>

      <div className="mt-3 px-1">
        <Link to={`/products/${product.id}`}>
          <h3 className="text-sm text-gray-800 font-light line-clamp-1
                         hover:text-gray-500 transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center justify-between mt-1">
          <span className="text-sm font-light text-gray-900">
            {formatPrice(product.price)}
          </span>
          <span className="text-xs text-gray-400 line-through">
            {formatPrice(originalPrice)}
          </span>
        </div>
        {product.stockQuantity > 0 && product.stockQuantity <= 5 && (
          <p className="text-xs text-red-400 mt-1">
            Only {product.stockQuantity} left
          </p>
        )}
      </div>
    </div>
  )
}