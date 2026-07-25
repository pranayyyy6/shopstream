import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { getProductImage } from '../utils/productImages'

export default function Cart() {
  const { items, removeFromCart, updateQuantity, totalPrice } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0
    }).format(price)

  const handleProceedToPayment = () => {
    if (!user) {
      navigate('/login')
      return
    }
    navigate('/payment')
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center">
        <div className="bg-white p-12">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="font-serif text-2xl font-light text-gray-700 mb-2">
            Your cart is empty
          </h2>
          <Link
            to="/products"
            className="inline-block mt-4 bg-black text-white text-xs
                       tracking-widest uppercase px-8 py-4
                       hover:bg-gray-800 transition-colors"
          >
            Shop Now
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-8 py-10 flex gap-8">

      {/* Cart items */}
      <div className="flex-1">
        <h1 className="font-serif text-2xl font-light text-gray-800 mb-6">
          My Cart ({items.length} items)
        </h1>

        <div className="bg-white">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`p-5 flex gap-5 ${idx < items.length - 1 ? 'border-b border-gray-100' : ''}`}
            >
              <img
                src={getProductImage(item, 200)}
                alt={item.name}
                className="w-24 h-24 object-cover"
              onError={e => {
                e.target.src = `https://picsum.photos/seed/${item.id}/200/200`
              }}
              />  

              <div className="flex-1">
                <h3 className="font-medium text-gray-800">{item.name}</h3>
                <p className="text-xs text-gray-400 mt-1">{item.category}</p>
                <p className="text-green-600 text-xs mt-1">In Stock</p>

                <div className="flex items-center gap-3 mt-3">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-8 h-8 border border-gray-300
                               flex items-center justify-center font-bold
                               hover:bg-gray-50"
                  >−</button>
                  <span className="font-medium w-6 text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-8 h-8 border border-gray-300
                               flex items-center justify-center font-bold
                               hover:bg-gray-50"
                  >+</button>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-xs tracking-widest uppercase
                               text-gray-400 hover:text-black ml-4"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="text-right">
                <p className="text-lg font-light text-gray-900">
                  {formatPrice(item.price * item.quantity)}
                </p>
                <p className="text-xs text-gray-400">
                  {formatPrice(item.price)} each
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Price summary */}
      <div className="w-80 flex-shrink-0">
        <div className="bg-white p-5 sticky top-20">
          <h3 className="text-xs tracking-widest uppercase text-gray-400
                         border-b border-gray-100 pb-3 mb-3">
            Price Details
          </h3>

          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span>Price ({items.length} items)</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Delivery Charges</span>
              <span className="text-green-600">FREE</span>
            </div>
          </div>

          <div className="border-t border-gray-100 mt-3 pt-3 flex
                          justify-between font-medium text-lg">
            <span>Total Amount</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>

          <p className="text-green-600 text-xs mt-2">
            You will save {formatPrice(totalPrice * 0.15)} on this order
          </p>

          {/* THIS IS THE BUTTON THAT WAS MISSING */}
          <button
            onClick={handleProceedToPayment}
            className="w-full mt-5 bg-black text-white text-xs
                       tracking-widest uppercase py-4
                       hover:bg-gray-800 transition-colors"
          >
            Proceed to Payment
          </button>
        </div>
      </div>
    </div>
  )
}