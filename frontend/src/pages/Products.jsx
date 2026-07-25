import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { productAPI } from '../services/api'
import ProductCard from '../components/ProductCard'

const categories = ['All', 'Electronics', 'Footwear', 'Clothing',
                    'Kitchen', 'Books', 'Sports', 'Beauty']

export default function Products() {
  const [searchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState('default')

  useEffect(() => { fetchProducts() }, [])

  useEffect(() => {
    const cat = searchParams.get('category')
    if (cat) setSelectedCategory(cat)
  }, [searchParams])

  useEffect(() => { applyFilters() }, [products, selectedCategory, sortBy, searchParams])

  const fetchProducts = async () => {
    try {
      const res = await productAPI.getAll()
      setProducts(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let result = [...products]
    const search = searchParams.get('search')
    if (selectedCategory !== 'All') result = result.filter(p => p.category === selectedCategory)
    if (search) result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    if (sortBy === 'price_asc') result.sort((a, b) => a.price - b.price)
    if (sortBy === 'price_desc') result.sort((a, b) => b.price - a.price)
    setFiltered(result)
  }

  return (
    <div className="bg-white min-h-screen">

      {/* Page header */}
      <div style={{borderBottom: '1px solid #e8e8e8'}}
           className="py-12 px-8 text-center">
        <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">
          ShopStream
        </p>
        <h1 className="font-serif text-5xl font-light">
          {selectedCategory === 'All' ? 'All Products' : selectedCategory}
        </h1>
        {searchParams.get('search') && (
          <p className="text-sm text-gray-400 mt-2">
            Results for "{searchParams.get('search')}"
          </p>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-8 py-10 flex gap-12">

        {/* Sidebar */}
        <div className="w-48 flex-shrink-0">
          <div className="sticky top-20">
            <p className="text-xs tracking-widest uppercase text-gray-400 mb-4">
              Category
            </p>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`block w-full text-left py-2 text-sm transition-colors
                  ${selectedCategory === cat
                    ? 'text-black font-medium'
                    : 'text-gray-400 hover:text-black'}`}
              >
                {cat}
              </button>
            ))}

            <div style={{borderTop: '1px solid #e8e8e8'}} className="mt-8 pt-8">
              <p className="text-xs tracking-widest uppercase text-gray-400 mb-4">
                Sort by
              </p>
              {[
                {label: 'Default', value: 'default'},
                {label: 'Price: Low to High', value: 'price_asc'},
                {label: 'Price: High to Low', value: 'price_desc'},
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setSortBy(opt.value)}
                  className={`block w-full text-left py-2 text-sm transition-colors
                    ${sortBy === opt.value
                      ? 'text-black font-medium'
                      : 'text-gray-400 hover:text-black'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1">
          <p className="text-xs text-gray-400 mb-8">
            {filtered.length} products
          </p>

          {loading ? (
            <div className="grid grid-cols-3 gap-8">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-100" style={{aspectRatio:'3/4'}}/>
                  <div className="mt-3 bg-gray-100 h-4 rounded w-3/4"/>
                  <div className="mt-2 bg-gray-100 h-4 rounded w-1/2"/>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-serif text-3xl font-light text-gray-300 mb-4">
                No products found
              </p>
              <button
                onClick={() => setSelectedCategory('All')}
                className="text-xs tracking-widest uppercase border-b
                           border-black pb-0.5"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-8">
              {filtered.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}