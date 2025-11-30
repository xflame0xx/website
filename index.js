// База продуктов
const products = [
    {
        id: 1,
        name: "Яблоки",
        icon: "fa-apple-whole",
        category: "Фрукты",
        price: "90 ₽/кг",
        organic: true,
        calories: "52 ккал/100г",
        origin: "Россия"
    },
    {
        id: 2,
        name: "Молоко",
        icon: "fa-cart-plus",
        category: "Молочка",
        price: "85 ₽/л",
        organic: false,
        calories: "60 ккал/100мл",
        origin: "Беларусь"
    },
    {
        id: 3,
        name: "Хлеб цельнозерновой",
        icon: "fa-bread-slice",
        category: "Выпечка",
        price: "65 ₽/шт",
        organic: true,
        calories: "240 ккал/100г",
        origin: "Россия"
    },
    {
        id: 4,
        name: "Авокадо",
        icon: "fa-leaf",
        category: "Фрукты",
        price: "180 ₽/шт",
        organic: true,
        calories: "160 ккал/100г",
        origin: "Перу"
    }
];

// Функция отображения списка продуктов
function renderProductList() {
    const container = document.getElementById('productsContainer');
    if (!container) return;

    container.innerHTML = products.map(p => `
    <div class="product-card" onclick="viewProduct(${p.id})">
      <i class="product-icon fas ${p.icon}"></i>
      <div class="product-name">${p.name}</div>
      <div class="product-price">${p.price}</div>
    </div>
  `).join('');
}

// Функция перехода на страницу продукта
function viewProduct(id) {
    localStorage.setItem('selectedProductId', id);
    window.location.href = 'product.html';
}

// Функция отображения деталей продукта
function renderProductDetail() {
    const id = localStorage.getItem('selectedProductId');
    const product = products.find(p => p.id == id);
    const nameEl = document.getElementById('productName');
    const infoEl = document.getElementById('productInfo');

    if (!product || !nameEl || !infoEl) return;

    nameEl.textContent = product.name;

    const features = [
        { icon: "fa-tag", text: `Цена: ${product.price}` },
        { icon: "fa-fire", text: `Калории: ${product.calories}` },
        { icon: "fa-globe", text: `Происхождение: ${product.origin}` },
        { icon: product.organic ? "fa-check-circle" : "fa-times-circle",
            text: product.organic ? "Органический продукт" : "Не органический" }
    ];

    infoEl.innerHTML = features.map(f => `
    <div class="feature">
      <i class="fas ${f.icon}"></i>
      <span>${f.text}</span>
    </div>
  `).join('');
}

// Автоматический рендер в зависимости от страницы
if (document.getElementById('productsContainer')) {
    renderProductList();
} else if (document.getElementById('productInfo')) {
    renderProductDetail();
}