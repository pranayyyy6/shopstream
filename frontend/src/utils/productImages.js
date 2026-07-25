// Each keyword maps to a POOL of 4 distinct real photos —
// used as a fake "gallery" since we don't have multi-angle
// shoots for every product.
const keywordPools = [
  { keys: ['iphone', 'phone', 'smartphone'], pool: [
    'photo-1592750475338-74b7b21085ab', 'photo-1511707171634-5f897ff02aa9',
    'photo-1605236453806-6ff36851218e', 'photo-1556656793-08538906a9f8'
  ]},
  { keys: ['macbook', 'laptop', 'notebook'], pool: [
    'photo-1517336714731-489689fd1ca8', 'photo-1496181133206-80ce9b88a853',
    'photo-1531297484001-80022131f5a1', 'photo-1611186871348-b1ce696e52c9'
  ]},
  { keys: ['headphone', 'earphone', 'earbud', 'airpods'], pool: [
    'photo-1505740420928-5e560c06d30e', 'photo-1484704849700-f032a568e944',
    'photo-1583394838336-acd977736f90', 'photo-1546435770-a3e426bf472b'
  ]},
  { keys: ['watch', 'smartwatch'], pool: [
    'photo-1523275335684-37898b6baf30', 'photo-1434056886845-dac89ffe9b56',
    'photo-1546868871-7041f2a55e12', 'photo-1508685096489-7aacd43bd3b1'
  ]},
  { keys: ['shoe', 'sneaker', 'nike', 'adidas', 'puma'], pool: [
    'photo-1542291026-7eec264c27ff', 'photo-1465453869711-7e174808ace9',
    'photo-1525966222134-fcfa99b8ae77', 'photo-1549298916-b41d501d3772'
  ]},
  { keys: ['blazer', 'suit', 'jacket', 'coat'], pool: [
    'photo-1591047139829-d91aecb6caea', 'photo-1591195853828-11db59a44f6b',
    'photo-1521223890158-f9f7c3d5d504', 'photo-1551028719-00167b16eac5'
  ]},
  { keys: ['shirt', 't-shirt', 'tshirt'], pool: [
    'photo-1620799140408-edc6dcb6d633', 'photo-1576566588028-4147f3842f27',
    'photo-1503341504253-dff4815485f1', 'photo-1521572163474-6864f9cf17ab'
  ]},
  { keys: ['jeans', 'denim', 'trouser', 'pant'], pool: [
    'photo-1542272604-787c3835535d', 'photo-1475178626620-a4d074967452',
    'photo-1473966968600-fa801b869a1a', 'photo-1582552938357-32b906df40cb'
  ]},
  { keys: ['dress'], pool: [
    'photo-1496747611176-843222e1e57c', 'photo-1595777457583-95e059d581b8',
    'photo-1490481651871-ab68de25d43d', 'photo-1539109136881-3be0616acf4b'
  ]},
  { keys: ['mixer', 'blender', 'grinder', 'cooker', 'pan', 'cookware'], pool: [
    'photo-1570222094114-d054a817e56b', 'photo-1584990347449-a9b3f7a5e2a2',
    'photo-1585442060195-89e8f7b6e0c5', 'photo-1556909114-f6e7ad7d3136'
  ]},
  { keys: ['bottle', 'flask'], pool: [
    'photo-1602143407151-7111542de6e8', 'photo-1523362628745-0c100150b504',
    'photo-1523275335684-37898b6baf30', 'photo-1571167530149-c72f2dba7d1c'
  ]},
  { keys: ['book', 'novel', 'textbook', 'guide'], pool: [
    'photo-1512820790803-83ca734da794', 'photo-1495446815901-a7297e633e8d',
    'photo-1532012197267-da84d127e765', 'photo-1474932430478-367dbb6832c1'
  ]},
  { keys: ['dumbbell', 'weight', 'yoga', 'mat'], pool: [
    'photo-1638536532686-d610adfc8e5c', 'photo-1592432678016-e16a256935ed',
    'photo-1517836357463-d25dfeac3438', 'photo-1571019613454-1cb2f99b2d8b'
  ]},
  { keys: ['cricket', 'bat', 'football', 'soccer', 'cycle', 'bicycle'], pool: [
    'photo-1593766787879-e8c3736e0e0d', 'photo-1551958219-acbc608c6377',
    'photo-1485965120184-e220f721d03e', 'photo-1517649763962-0c623066013b'
  ]},
  { keys: ['lipstick', 'makeup', 'cosmetic', 'perfume', 'cream', 'shampoo'], pool: [
    'photo-1631730486572-226d1f595b68', 'photo-1592945403244-b3fbafd7f539',
    'photo-1556228720-195a672e8a03', 'photo-1571781926291-c477ebfd024b'
  ]},
]

const categoryPools = {
  'Electronics': ['photo-1498049794561-7780e7231661', 'photo-1518770660439-4636190af475',
    'photo-1550009158-9ebf69173e03', 'photo-1525547719571-a2d4ac8945e2'],
  'Footwear': ['photo-1542291026-7eec264c27ff', 'photo-1525966222134-fcfa99b8ae77',
    'photo-1465453869711-7e174808ace9', 'photo-1549298916-b41d501d3772'],
  'Clothing': ['photo-1490481651871-ab68de25d43d', 'photo-1576566588028-4147f3842f27',
    'photo-1521572163474-6864f9cf17ab', 'photo-1503341504253-dff4815485f1'],
  'Kitchen': ['photo-1556909114-f6e7ad7d3136', 'photo-1570222094114-d054a817e56b',
    'photo-1584990347449-a9b3f7a5e2a2', 'photo-1585442060195-89e8f7b6e0c5'],
  'Books': ['photo-1512820790803-83ca734da794', 'photo-1495446815901-a7297e633e8d',
    'photo-1532012197267-da84d127e765', 'photo-1474932430478-367dbb6832c1'],
  'Sports': ['photo-1517836357463-d25dfeac3438', 'photo-1593766787879-e8c3736e0e0d',
    'photo-1551958219-acbc608c6377', 'photo-1485965120184-e220f721d03e'],
  'Beauty': ['photo-1596462502278-27bfdc403348', 'photo-1631730486572-226d1f595b68',
    'photo-1592945403244-b3fbafd7f539', 'photo-1556228720-195a672e8a03'],
}

function buildUrls(pool, size) {
  return pool.map(id => `https://images.unsplash.com/${id}?w=${size}&h=${size}&fit=crop`)
}

// Returns ONE image — used by ProductCard grid
export function getProductImage(product, size = 600) {
  return getProductImages(product, size)[0]
}

// Returns an ARRAY of 4 distinct images — used by ProductDetail gallery
export function getProductImages(product, size = 600) {
  if (!product?.name) {
    return Array(4).fill(`https://picsum.photos/seed/default/${size}/${size}`)
  }

  const name = product.name.toLowerCase()

  for (const entry of keywordPools) {
    if (entry.keys.some(k => name.includes(k))) {
      return buildUrls(entry.pool, size)
    }
  }

  const catPool = categoryPools[product.category]
  if (catPool) {
    return buildUrls(catPool, size)
  }

  // Guaranteed fallback — 4 unique seeded placeholders, never broken
  const seed = product.id || product.name
  return [0, 1, 2, 3].map(i =>
    `https://picsum.photos/seed/${seed}-${i}/${size}/${size}`
  )
}