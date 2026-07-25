import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { orderAPI } from '../services/api'
import api from '../services/api'
import { getProductImage } from '../utils/productImages'

export default function Payment() {
  const { items, totalPrice, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState('address')
  const [processing, setProcessing] = useState(false)
  const [orderId, setOrderId] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('CARD')
  const [orderConfirmed, setOrderConfirmed] = useState(false)
  const [transactionId, setTransactionId] = useState(null)

  const [address, setAddress] = useState({
    name: user?.name || '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pin: ''
  })

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0
    }).format(price)

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    document.body.appendChild(script)
    return () => document.body.removeChild(script)
  }, [])

  const placeOrder = async () => {
    setProcessing(true)
    try {
      // Step 1 — Create ShopStream order
      const orderRes = await orderAPI.create({
        customerEmail: user.email,
        customerName: user.name,
        shippingAddress: `${address.line1}, ${address.city},
                          ${address.state} - ${address.pin}`,
        items: items.map(item => ({
          productId: item.id,
          productName: item.name,
          quantity: item.quantity,
          unitPrice: item.price
        }))
      })

      const shopstreamOrderId = orderRes.data.id
      setOrderId(shopstreamOrderId)

      // Handle COD
      if (paymentMethod === 'COD') {
        await api.post('/api/payments/verify', {
          orderId: shopstreamOrderId,
          paymentMethod: 'COD'
        })
        clearCart()
        setOrderConfirmed(true)
        setProcessing(false)
        return
      }

      // Step 2 — Create Razorpay order
      const paymentRes = await api.post('/api/payments/create-order', {
        orderId: shopstreamOrderId,
        amount: totalPrice,
        customerEmail: user.email,
        currency: 'INR'
      })

      const { razorpayOrderId, amount, keyId } = paymentRes.data

      // Step 3 — Open Razorpay checkout
      const options = {
        key: keyId,
        amount: amount,
        currency: 'INR',
        name: 'ShopStream',
        description: `Order #${shopstreamOrderId}`,
        order_id: razorpayOrderId,
        prefill: {
          name: user.name,
          email: user.email,
          contact: address.phone
        },
        theme: { color: '#000000' },

        // Payment success callback
        handler: async (response) => {
          try {
            // Step 4 — Verify payment with backend
            const verifyRes = await api.post('/api/payments/verify', {
              orderId: shopstreamOrderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              paymentMethod: paymentMethod
            })

            setTransactionId(verifyRes.data.razorpayPaymentId)
            clearCart()
            setOrderConfirmed(true)

          } catch {
            alert('Payment verification failed. Contact support.')
          } finally {
            setProcessing(false)
          }
        },

        modal: {
          ondismiss: () => {
            setProcessing(false)
          }
        }
      }

      const rzp = new window.Razorpay(options)
      rzp.open()

    } catch (err) {
      alert('Failed to place order. Please try again.')
      setProcessing(false)
    }
  }

  // Order confirmed screen
  if (orderConfirmed) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white max-w-md w-full mx-4 p-12 text-center">
          <div className="w-16 h-16 bg-black rounded-full flex items-center
                          justify-center mx-auto mb-6">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                 stroke="white" strokeWidth="2">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">
            Thank you
          </p>
          <h1 className="font-serif text-3xl font-light mb-4">
            {paymentMethod === 'COD'
              ? 'Order placed!'
              : 'Payment successful!'}
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            {paymentMethod === 'COD'
              ? 'Your order will be delivered and payment collected at doorstep.'
              : 'Your payment has been verified and order is confirmed.'}
          </p>
          <div className="bg-gray-50 p-4 rounded mb-6 text-left space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Order ID</span>
              <span className="font-mono text-gray-700">
                {orderId?.slice(0,8).toUpperCase()}
              </span>
            </div>
            {transactionId && (
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Transaction</span>
                <span className="font-mono text-gray-700">
                  {transactionId}
                </span>
              </div>
            )}
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Amount</span>
              <span className="text-gray-700">{formatPrice(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Payment</span>
              <span className="text-gray-700">{paymentMethod}</span>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-black text-white text-xs tracking-widest
                       uppercase py-4 hover:bg-gray-800 transition-colors"
          >
            Continue shopping
          </button>
          <button
            onClick={() => navigate('/account')}
            className="w-full mt-3 border border-black text-black text-xs
                       tracking-widest uppercase py-4 hover:bg-gray-50
                       transition-colors"
          >
            View my orders
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Steps */}
        <div className="flex items-center justify-center gap-6 mb-12">
          {['Address', 'Payment', 'Review'].map((s, i) => {
            const steps = ['address', 'payment', 'review']
            const current = steps.indexOf(step)
            return (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center
                                justify-center text-xs font-medium
                                ${i <= current
                                  ? 'bg-black text-white'
                                  : 'bg-gray-200 text-gray-400'}`}>
                  {i < current ? '✓' : i + 1}
                </div>
                <span className={`text-xs tracking-widest uppercase
                  ${i === current ? 'text-black' : 'text-gray-400'}`}>
                  {s}
                </span>
                {i < 2 && (
                  <div className={`w-12 h-px ml-2
                    ${i < current ? 'bg-black' : 'bg-gray-200'}`}/>
                )}
              </div>
            )
          })}
        </div>

        <div className="flex gap-8">
          <div className="flex-1">

            {/* Step 1: Address */}
            {step === 'address' && (
              <div className="bg-white p-8">
                <h2 className="font-serif text-2xl font-light mb-8">
                  Delivery address
                </h2>
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-xs tracking-widest uppercase
                                        text-gray-400 block mb-2">
                        Full name
                      </label>
                      <input value={address.name}
                        onChange={e => setAddress({...address, name: e.target.value})}
                        style={{borderBottom:'1px solid #e8e8e8'}}
                        className="w-full pb-2 text-sm outline-none bg-transparent"/>
                    </div>
                    <div>
                      <label className="text-xs tracking-widest uppercase
                                        text-gray-400 block mb-2">
                        Phone number
                      </label>
                      <input value={address.phone}
                        onChange={e => setAddress({...address, phone: e.target.value})}
                        placeholder="+91 98765 43210"
                        style={{borderBottom:'1px solid #e8e8e8'}}
                        className="w-full pb-2 text-sm outline-none bg-transparent"/>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs tracking-widest uppercase
                                      text-gray-400 block mb-2">
                      Street address
                    </label>
                    <input value={address.line1}
                      onChange={e => setAddress({...address, line1: e.target.value})}
                      placeholder="House no, Street, Area"
                      style={{borderBottom:'1px solid #e8e8e8'}}
                      className="w-full pb-2 text-sm outline-none bg-transparent"/>
                  </div>
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <label className="text-xs tracking-widest uppercase
                                        text-gray-400 block mb-2">City</label>
                      <input value={address.city}
                        onChange={e => setAddress({...address, city: e.target.value})}
                        style={{borderBottom:'1px solid #e8e8e8'}}
                        className="w-full pb-2 text-sm outline-none bg-transparent"/>
                    </div>
                    <div>
                      <label className="text-xs tracking-widest uppercase
                                        text-gray-400 block mb-2">State</label>
                      <input value={address.state}
                        onChange={e => setAddress({...address, state: e.target.value})}
                        style={{borderBottom:'1px solid #e8e8e8'}}
                        className="w-full pb-2 text-sm outline-none bg-transparent"/>
                    </div>
                    <div>
                      <label className="text-xs tracking-widest uppercase
                                        text-gray-400 block mb-2">PIN</label>
                      <input value={address.pin}
                        onChange={e => setAddress({...address, pin: e.target.value})}
                        style={{borderBottom:'1px solid #e8e8e8'}}
                        className="w-full pb-2 text-sm outline-none bg-transparent"/>
                    </div>
                  </div>
                </div>
                <button onClick={() => setStep('payment')}
                  className="mt-10 w-full bg-black text-white text-xs
                             tracking-widest uppercase py-4 hover:bg-gray-800
                             transition-colors">
                  Continue to payment
                </button>
              </div>
            )}

            {/* Step 2: Payment method selection */}
            {step === 'payment' && (
              <div className="bg-white p-8">
                <h2 className="font-serif text-2xl font-light mb-8">
                  Payment method
                </h2>

                {/* Payment options */}
                <div className="space-y-3 mb-8">
                  {[
                    { id: 'CARD', label: 'Credit / Debit Card',
                      sub: 'Visa, Mastercard, RuPay', icon: '💳' },
                    { id: 'UPI', label: 'UPI',
                      sub: 'Google Pay, PhonePe, Paytm', icon: '📱' },
                    { id: 'NETBANKING', label: 'Net Banking',
                      sub: 'All major banks supported', icon: '🏦' },
                    { id: 'WALLET', label: 'Wallets',
                      sub: 'Paytm, Amazon Pay, Freecharge', icon: '👛' },
                    { id: 'COD', label: 'Cash on Delivery',
                      sub: 'Pay when your order arrives', icon: '🏠' },
                  ].map(method => (
                    <label key={method.id}
                      className={`flex items-center gap-4 p-4 cursor-pointer
                                  border transition-colors
                                  ${paymentMethod === method.id
                                    ? 'border-black bg-gray-50'
                                    : 'border-gray-100 hover:border-gray-300'}`}>
                      <input
                        type="radio"
                        name="payment"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={() => setPaymentMethod(method.id)}
                        className="accent-black"
                      />
                      <span className="text-xl">{method.icon}</span>
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {method.label}
                        </p>
                        <p className="text-xs text-gray-400">{method.sub}</p>
                      </div>
                    </label>
                  ))}
                </div>

                {/* Test card info for demo */}
                {paymentMethod === 'CARD' && (
                  <div className="bg-blue-50 border border-blue-100
                                  rounded p-4 mb-6">
                    <p className="text-xs font-medium text-blue-700 mb-2">
                      🧪 Test mode — use these test card details:
                    </p>
                    <p className="font-mono text-xs text-blue-600">
                      Card: 4111 1111 1111 1111
                    </p>
                    <p className="font-mono text-xs text-blue-600">
                      Expiry: Any future date | CVV: Any 3 digits
                    </p>
                  </div>
                )}

                {paymentMethod === 'UPI' && (
                  <div className="bg-blue-50 border border-blue-100
                                  rounded p-4 mb-6">
                    <p className="text-xs font-medium text-blue-700 mb-2">
                      🧪 Test mode — use this UPI ID:
                    </p>
                    <p className="font-mono text-xs text-blue-600">
                      success@razorpay
                    </p>
                  </div>
                )}

                <div className="flex gap-4">
                  <button onClick={() => setStep('address')}
                    className="flex-1 border border-black text-black text-xs
                               tracking-widest uppercase py-4 hover:bg-gray-50
                               transition-colors">
                    Back
                  </button>
                  <button onClick={() => setStep('review')}
                    className="flex-1 bg-black text-white text-xs tracking-widest
                               uppercase py-4 hover:bg-gray-800 transition-colors">
                    Review order
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 'review' && (
              <div className="bg-white p-8">
                <h2 className="font-serif text-2xl font-light mb-8">
                  Review your order
                </h2>

                <div style={{borderBottom:'1px solid #e8e8e8'}}
                     className="pb-6 mb-6">
                  <p className="text-xs tracking-widest uppercase
                                text-gray-400 mb-3">Delivering to</p>
                  <p className="text-sm font-medium">{address.name}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {address.line1}, {address.city},
                    {address.state} - {address.pin}
                  </p>
                  <p className="text-sm text-gray-500">{address.phone}</p>
                </div>

                <div style={{borderBottom:'1px solid #e8e8e8'}}
                     className="pb-6 mb-6">
                  <p className="text-xs tracking-widest uppercase
                                text-gray-400 mb-3">Payment method</p>
                  <p className="text-sm font-medium">{paymentMethod}</p>
                  {paymentMethod === 'COD' && (
                    <p className="text-xs text-gray-400 mt-1">
                      Pay ₹{totalPrice.toLocaleString('en-IN')} when order arrives
                    </p>
                  )}
                </div>

                <div className="space-y-3 mb-8">
                  {items.map(item => (
                    <div key={item.id}
                         className="flex justify-between text-sm">
                      <span className="text-gray-700">
                        {item.name}
                        <span className="text-gray-400 ml-2">
                          ×{item.quantity}
                        </span>
                      </span>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setStep('payment')}
                    className="flex-1 border border-black text-black text-xs
                               tracking-widest uppercase py-4 hover:bg-gray-50
                               transition-colors">
                    Back
                  </button>
                  <button
                    onClick={placeOrder}
                    disabled={processing}
                    className="flex-1 bg-black text-white text-xs tracking-widest
                               uppercase py-4 hover:bg-gray-800 transition-colors
                               disabled:bg-gray-300"
                  >
                    {processing
                      ? 'Processing...'
                      : paymentMethod === 'COD'
                        ? 'Place order (COD)'
                        : `Pay ${formatPrice(totalPrice)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order summary sidebar */}
          <div className="w-80 flex-shrink-0">
            <div className="bg-white p-6 sticky top-20">
              <h3 className="font-serif text-lg font-light mb-6">
                Order summary
              </h3>
              <div className="space-y-4 mb-6">
                {items.map(item => (
                  <div key={item.id} className="flex gap-3">
                   <img
                      src={getProductImage(item, 100)}
                      alt={item.name}
                      className="w-16 h-16 object-cover flex-shrink-0"
                      onError={e => {
                        e.target.src = `https://picsum.photos/seed/${item.id}/100/100`
                      }}
                    /> 
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-700 line-clamp-2">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-light flex-shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
              <div style={{borderTop:'1px solid #e8e8e8'}}
                   className="pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Delivery</span>
                  <span className="text-green-600">Free</span>
                </div>
                {paymentMethod !== 'COD' && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Payment</span>
                    <span>{paymentMethod}</span>
                  </div>
                )}
                <div className="flex justify-between font-medium pt-2"
                     style={{borderTop:'1px solid #e8e8e8'}}>
                  <span>Total</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}