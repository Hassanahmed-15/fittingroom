// Product catalog — wired to YOUR real photos in /public/assets/products/.
// Each product has a model shot (image) and a flat product shot (imageAlt).
export const products = [
  // ---------- KIDS ----------
  {
    id: "kids-graphic-tee",
    name: "Kids Abstract Graphic Tee",
    price: 24.99,
    discountPrice: 18.99,
    category: "Kids",
    subcategory: "T-Shirts",
    description:
      "Soft cotton crew-neck tee with a hand-painted abstract print. Breathable and built for everyday play.",
    images: [
      "/assets/products/kids-graphic-tee.png",
      "/assets/products/kids-graphic-tee-product.png",
    ],
    colors: ["White"],
    sizes: ["4Y", "6Y", "8Y", "10Y"],
    isNew: true,
    isSale: true,
  },
  {
    id: "kids-check-shirt",
    name: "Kids Checked Flannel Shirt",
    price: 29.99,
    discountPrice: null,
    category: "Kids",
    subcategory: "Shirts",
    description:
      "Warm red-and-navy checked flannel shirt with a button-down front and chest pocket.",
    images: [
      "/assets/products/kids-check-shirt.png",
      "/assets/products/kids-check-shirt-product.png",
    ],
    colors: ["Red"],
    sizes: ["4Y", "6Y", "8Y", "10Y"],
    isNew: true,
    isSale: false,
  },
  {
    id: "kids-denim-set",
    name: "Kids Denim Shirt Set",
    price: 39.99,
    discountPrice: 34.99,
    category: "Kids",
    subcategory: "Shirts",
    description:
      "Classic washed denim overshirt layered over a soft white tee. Easy, cool, and durable.",
    images: [
      "/assets/products/kids-denim-set.png",
      "/assets/products/kids-denim-set-product.png",
    ],
    colors: ["Blue"],
    sizes: ["4Y", "6Y", "8Y", "10Y"],
    isNew: false,
    isSale: true,
  },
  {
    id: "kids-joggers",
    name: "Kids Everyday Joggers",
    price: 26.99,
    discountPrice: null,
    category: "Kids",
    subcategory: "Bottoms",
    description:
      "Heather-grey fleece joggers with an elastic drawstring waist and cuffed ankles.",
    images: [
      "/assets/products/kids-joggers.png",
      "/assets/products/kids-joggers-product.png",
    ],
    colors: ["Grey"],
    sizes: ["4Y", "6Y", "8Y", "10Y"],
    isNew: true,
    isSale: false,
  },

  // ---------- MEN ----------
  {
    id: "men-basic-tee",
    name: "Men Essential Crew Tee",
    price: 19.99,
    discountPrice: null,
    category: "Men",
    subcategory: "T-Shirts",
    description:
      "A clean, midweight cotton crew tee with a regular fit. The everyday staple.",
    images: ["/assets/products/men-basic-tee.png"],
    colors: ["White"],
    sizes: ["S", "M", "L", "XL"],
    isNew: false,
    isSale: false,
  },
  {
    id: "men-cuban-shirt",
    name: "Men Palm Cuban Shirt",
    price: 44.99,
    discountPrice: 36.99,
    category: "Men",
    subcategory: "Shirts",
    description:
      "Relaxed cuban-collar shirt in a tonal black palm print. Perfect for warm evenings.",
    images: ["/assets/products/men-cuban-shirt.png"],
    colors: ["Black"],
    sizes: ["S", "M", "L", "XL"],
    isNew: true,
    isSale: true,
  },
  {
    id: "men-oxford-shirt",
    name: "Men Classic Oxford Shirt",
    price: 39.99,
    discountPrice: null,
    category: "Men",
    subcategory: "Shirts",
    description:
      "Crisp white oxford shirt with a button-down collar. Smart enough for work, easy for weekends.",
    images: ["/assets/products/men-oxford-shirt.png"],
    colors: ["White"],
    sizes: ["S", "M", "L", "XL"],
    isNew: true,
    isSale: false,
  },
  {
    id: "men-linen-shirt",
    name: "Men Linen Blend Shirt",
    price: 42.99,
    discountPrice: 34.99,
    category: "Men",
    subcategory: "Shirts",
    description:
      "Breathable beige linen-blend shirt with a soft drape. Effortless summer layering.",
    images: ["/assets/products/men-linen-shirt.png"],
    colors: ["Beige"],
    sizes: ["S", "M", "L", "XL"],
    isNew: false,
    isSale: true,
  },
];

export default products;
