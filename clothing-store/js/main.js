// ===== Sample Products Data =====
const products = [
    {
        id: 1,
        name: "قميص قطني أنيق",
        price: 299,
        originalPrice: 399,
        image: "images/product1.jpg",
        category: "men",
        sizes: ["s", "m", "l", "xl"],
        colors: ["white", "blue", "black"],
        rating: 4.5,
        reviews: 24,
        description: "قميص قطني عالي الجودة، مريح ومناسب للاستخدام اليومي",
        featured: true
    },
    {
        id: 2,
        name: "فستان صيفي أنيق",
        price: 450,
        originalPrice: 550,
        image: "images/product2.jpg",
        category: "women",
        sizes: ["xs", "s", "m", "l"],
        colors: ["red", "blue", "black"],
        rating: 4.8,
        reviews: 18,
        description: "فستان صيفي خفيف ومريح، مناسب للمناسبات المختلفة",
        featured: true
    },
    {
        id: 3,
        name: "بنطلون جينز كلاسيكي",
        price: 320,
        originalPrice: 420,
        image: "images/product3.jpg",
        category: "men",
        sizes: ["m", "l", "xl", "xxl"],
        colors: ["blue", "black"],
        rating: 4.3,
        reviews: 31,
        description: "بنطلون جينز كلاسيكي بقصة مريحة وخامة عالية الجودة",
        featured: true
    },
    {
        id: 4,
        name: "بلوزة أنيقة للعمل",
        price: 280,
        originalPrice: 350,
        image: "images/product4.jpg",
        category: "women",
        sizes: ["s", "m", "l", "xl"],
        colors: ["white", "black", "blue"],
        rating: 4.6,
        reviews: 22,
        description: "بلوزة أنيقة ومناسبة لبيئة العمل، تتميز بالراحة والأناقة",
        featured: true
    },
    {
        id: 5,
        name: "تيشرت أطفال ملون",
        price: 89,
        originalPrice: 120,
        image: "images/product5.jpg",
        category: "kids",
        sizes: ["xs", "s", "m"],
        colors: ["red", "blue", "green"],
        rating: 4.4,
        reviews: 15,
        description: "تيشرت أطفال ملون ومريح، مصنوع من قطن ناعم وآمن",
        featured: true
    },
    {
        id: 6,
        name: "حقيبة يد أنيقة",
        price: 199,
        originalPrice: 250,
        image: "images/product6.jpg",
        category: "accessories",
        sizes: ["onesize"],
        colors: ["black", "brown", "red"],
        rating: 4.7,
        reviews: 12,
        description: "حقيبة يد أنيقة ومتعددة الاستخدامات، مناسبة للمناسبات المختلفة",
        featured: true
    }
];

// ===== Global Variables =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// ===== DOM Elements =====
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const cartCountElement = document.getElementById('cart-count');

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    loadFeaturedProducts();
    setupEventListeners();
    setupMobileMenu();
    setupCategoryCards();
    setupNewsletterForm();
});

// ===== Mobile Menu Toggle =====
function setupMobileMenu() {
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });

        // Close menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            });
        });
    }
}

// ===== Update Cart Count =====
function updateCartCount() {
    if (cartCountElement) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountElement.textContent = totalItems;
    }
}

// ===== Load Featured Products =====
function loadFeaturedProducts() {
    const featuredProductsGrid = document.getElementById('featured-products-grid');
    if (!featuredProductsGrid) return;

    const featuredProducts = products.filter(product => product.featured);
    
    featuredProductsGrid.innerHTML = '';
    
    featuredProducts.forEach(product => {
        const productCard = createProductCard(product);
        featuredProductsGrid.appendChild(productCard);
    });
}

// ===== Create Product Card =====
function createProductCard(product) {
    const discountPercentage = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    
    const productCard = document.createElement('div');
    productCard.className = 'product-card';
    productCard.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}" onerror="this.src='images/product-placeholder.jpg'">
            ${discountPercentage > 0 ? `<div class="product-badge">${discountPercentage}% خصم</div>` : ''}
        </div>
        <div class="product-info">
            <h3 class="product-title">${product.name}</h3>
            <div class="product-price">
                <span class="current-price">${product.price} ريال</span>
                ${product.originalPrice !== product.price ? `<span class="original-price">${product.originalPrice} ريال</span>` : ''}
            </div>
            <div class="product-rating">
                <div class="stars">
                    ${generateStars(product.rating)}
                </div>
                <span class="rating-count">(${product.reviews} تقييم)</span>
            </div>
            <div class="product-actions">
                <button class="btn btn-primary add-to-cart" onclick="addToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i>
                    إضافة للسلة
                </button>
                <button class="wishlist-btn" onclick="toggleWishlist(${product.id})">
                    <i class="far fa-heart"></i>
                </button>
            </div>
        </div>
    `;

    // Add click event to navigate to product details
    productCard.addEventListener('click', function(e) {
        if (!e.target.closest('.product-actions')) {
            window.location.href = `product.html?id=${product.id}`;
        }
    });

    return productCard;
}

// ===== Generate Stars =====
function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 !== 0;
    const emptyStars = 5 - Math.ceil(rating);
    
    let starsHTML = '';
    
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<i class="fas fa-star"></i>';
    }
    
    if (halfStar) {
        starsHTML += '<i class="fas fa-star-half-alt"></i>';
    }
    
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<i class="far fa-star"></i>';
    }
    
    return starsHTML;
}

// ===== Add to Cart =====
function addToCart(productId, selectedSize = 'm', selectedColor = 'black', quantity = 1) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItemIndex = cart.findIndex(item => 
        item.id === productId && 
        item.size === selectedSize && 
        item.color === selectedColor
    );

    if (existingItemIndex !== -1) {
        cart[existingItemIndex].quantity += quantity;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            image: product.image,
            size: selectedSize,
            color: selectedColor,
            quantity: quantity
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification('تمت إضافة المنتج إلى السلة بنجاح!', 'success');
}

// ===== Toggle Wishlist =====
function toggleWishlist(productId) {
    // This would normally interact with a backend or localStorage for wishlist
    showNotification('تمت إضافة المنتج إلى المفضلة!', 'success');
}

// ===== Show Notification =====
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Style the notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: type === 'success' ? '#d4edda' : '#d1ecf1',
        color: type === 'success' ? '#155724' : '#0c5460',
        padding: '15px 20px',
        borderRadius: '8px',
        border: `1px solid ${type === 'success' ? '#c3e6cb' : '#bee5eb'}`,
        zIndex: '9999',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        transform: 'translateX(100%)',
        transition: 'transform 0.3s ease'
    });
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// ===== Setup Category Cards =====
function setupCategoryCards() {
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.dataset.category;
            window.location.href = `products.html?category=${category}`;
        });
    });
}

// ===== Setup Newsletter Form =====
function setupNewsletterForm() {
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            if (email) {
                showNotification('تم الاشتراك في النشرة الإخبارية بنجاح!', 'success');
                this.querySelector('input[type="email"]').value = '';
            }
        });
    }
}

// ===== Setup Event Listeners =====
function setupEventListeners() {
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===== Utility Functions =====

// Format currency
function formatCurrency(amount) {
    return `${amount} ريال`;
}

// Get product by ID
function getProductById(id) {
    return products.find(product => product.id === parseInt(id));
}

// Filter products
function filterProducts(filters = {}) {
    return products.filter(product => {
        // Category filter
        if (filters.category && filters.category !== 'all' && product.category !== filters.category) {
            return false;
        }
        
        // Price filter
        if (filters.maxPrice && product.price > filters.maxPrice) {
            return false;
        }
        
        // Size filter
        if (filters.sizes && filters.sizes.length > 0) {
            if (!filters.sizes.some(size => product.sizes.includes(size))) {
                return false;
            }
        }
        
        // Color filter
        if (filters.colors && filters.colors.length > 0) {
            if (!filters.colors.some(color => product.colors.includes(color))) {
                return false;
            }
        }
        
        // Search filter
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            if (!product.name.toLowerCase().includes(searchTerm) && 
                !product.description.toLowerCase().includes(searchTerm)) {
                return false;
            }
        }
        
        return true;
    });
}

// Sort products
function sortProducts(products, sortBy) {
    switch (sortBy) {
        case 'price-low':
            return [...products].sort((a, b) => a.price - b.price);
        case 'price-high':
            return [...products].sort((a, b) => b.price - a.price);
        case 'name':
            return [...products].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
        case 'newest':
            return [...products].sort((a, b) => b.id - a.id);
        case 'rating':
            return [...products].sort((a, b) => b.rating - a.rating);
        default:
            return products;
    }
}

// Get URL parameters
function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export products data for other scripts
window.productsData = products;
window.cartData = cart;
window.addToCart = addToCart;
window.updateCartCount = updateCartCount;
window.showNotification = showNotification;
window.getProductById = getProductById;
window.filterProducts = filterProducts;
window.sortProducts = sortProducts;
window.formatCurrency = formatCurrency;