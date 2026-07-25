import { useState, useEffect } from 'react'
import { productAPI } from '../services/api'
import ProductCard from '../components/ProductCard'

const womenCollections = [
  {
    title: 'Evening wear',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&h=700&fit=crop'
  },
  {
  title: 'Workwear',
  image: 'https://unsplash.com/photos/a-woman-standing-in-front-of-a-tall-building-Wb-yv82VldA?w=600&h=700&fit=crop'
  },
  {
    title: 'Accessories',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&h=700&fit=crop'
  },
]

export default function Women() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productAPI.getByCategory('Beauty')
      .then(res => setProducts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="bg-white min-h-screen">

      {/* Hero */}
      <div className="relative h-96 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1400&h=500&fit=crop"
          alt="women"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-black/20"/>
        <div className="absolute bottom-12 left-16 text-white">
          <p className="text-xs tracking-widest uppercase mb-3 opacity-70">
            New season
          </p>
          <h1 className="font-serif text-6xl font-light">Women</h1>
        </div>
      </div>

      {/* Collections */}
      <div className="max-w-7xl mx-auto px-8 py-16">
        <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">
          Explore
        </p>
        <h2 className="font-serif text-3xl font-light mb-8">Collections</h2>
        <div className="grid grid-cols-3 gap-6 mb-20">
          {womenCollections.map(col => (
            <div key={col.title} className="group cursor-pointer">
              <div className="overflow-hidden" style={{aspectRatio:'3/4'}}>
                <img
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover group-hover:scale-105
                             transition-transform duration-500"
                />
              </div>
              <p className="mt-3 text-sm font-light text-gray-700">
                {col.title}
              </p>
            </div>
          ))}
        </div>

        {/* Products */}
        <div style={{borderTop:'1px solid #e8e8e8'}} className="pt-16">
          <h2 className="font-serif text-3xl font-light mb-8">
            All womenswear
          </h2>
          {loading ? (
            <div className="grid grid-cols-4 gap-8">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-100" style={{aspectRatio:'3/4'}}/>
                  <div className="mt-3 bg-gray-100 h-4 rounded w-3/4"/>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-8">
              {products.map(p => <ProductCard key={p.id} product={p}/>)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}