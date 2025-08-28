// ===== Cart Page JavaScript =====

// Get data from main.js and localStorage
const products = window.productsData || [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Cart totals
let subtotal = 0;
let shippingCost = 0;
let taxRate = 0.15; // 15% VAT
let taxAmount = 0;
let discountAmount = 0;
let totalAmount = 0;

// DOM Elements
const cartItemsList = document.getElementById('cart-items-list');
const emptyCartDiv = document.getElementById('empty-cart');
const subtotalElement = document.getElementById('subtotal');
const shippingCostElement = document.getElementById('shipping-cost');
const taxAmountElement = document.getElementById('tax-amount');
const totalAmountElement = document.getElementById('total-amount');
const clearCartBtn = document.getElementById('clear-cart');
const checkoutBtn = document.getElementById('checkout-btn');
const couponCodeInput = document.getElementById('coupon-code');
const applyCouponBtn = document.getElementById('apply-coupon');
const couponMessage = document.getElementById('coupon-message');
const recommendedProductsGrid = document.getElementById('recommended-products-grid');

// Checkout Modal Elements
const checkoutModal = document.getElementById('checkout-modal');
const closeCheckoutModal = document.getElementById('close-checkout-modal');
const cancelCheckout = document.getElementById('cancel-checkout');
const checkoutForm = document.getElementById('checkout-form');

// Modal summary elements
const modalSubtotal = document.getElementById('modal-subtotal');
const modalShipping = document.getElementById('modal-shipping');
const modalTax = document.getElementById('modal-tax');
const modalTotal = document.getElementById('modal-total');

// Valid coupon codes
const validCoupons = {
    'WELCOME10': { discount: 10, type: 'percentage', description: 'خصم 10%' },
    'SAVE50': { discount: 50, type: 'fixed', description: 'خصم 50 ريال' },
    'NEWUSER': { discount: 15, type: 'percentage', description: 'خصم 15% للعملاء الجدد' }
};

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    displayCartItems();
    calculateTotals();
    loadRecommendedProducts();
    setupEventListeners();
    updateCartCount();
});

// ===== Display Cart Items =====
function displayCartItems() {
    if (!cartItemsList) return;
    
    // Clear existing items
    cartItemsList.innerHTML = '';
    
    if (cart.length === 0) {
        showEmptyCart();
        return;
    }
    
    hideEmptyCart();
    
    cart.forEach((item, index) => {
        const cartItem = createCartItemElement(item, index);
        cartItemsList.appendChild(cartItem);
    });
}

// ===== Create Cart Item Element =====
function createCartItemElement(item, index) {
    const product = products.find(p => p.id === item.id);
    const itemTotal = item.price * item.quantity;
    
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.innerHTML = `
        <div class="item-image">
            <img src="${item.image}" alt="${item.name}" onerror="this.src='images/product-placeholder.jpg'">
        </div>
        <div class="item-details">
            <h3 class="item-title">${item.name}</h3>
            <div class="item-options">
                <span>الحجم: ${item.size.toUpperCase()}</span>
                <span>اللون: ${getColorName(item.color)}</span>
            </div>
            <div class="item-price">${item.price} ريال</div>
        </div>
        <div class="item-quantity">
            <button class="quantity-btn minus" onclick="updateQuantity(${index}, ${item.quantity - 1})">-</button>
            <input type="number" value="${item.quantity}" min="1" max="10" onchange="updateQuantity(${index}, this.value)">
            <button class="quantity-btn plus" onclick="updateQuantity(${index}, ${item.quantity + 1})">+</button>
        </div>
        <div class="item-total">${itemTotal} ريال</div>
        <button class="remove-item" onclick="removeFromCart(${index})" title="حذف من السلة">
            <i class="fas fa-trash"></i>
        </button>
    `;
    
    return cartItem;
}

// ===== Get Color Name in Arabic =====
function getColorName(color) {
    const colorNames = {
        'black': 'أسود',
        'white': 'أبيض',
        'blue': 'أزرق',
        'red': 'أحمر',
        'green': 'أخضر',
        'brown': 'بني',
        'gray': 'رمادي',
        'yellow': 'أصفر',
        'pink': 'وردي',
        'purple': 'بنفسجي'
    };
    
    return colorNames[color] || color;
}

// ===== Update Quantity =====
function updateQuantity(index, newQuantity) {
    newQuantity = parseInt(newQuantity);
    
    if (newQuantity < 1) {
        removeFromCart(index);
        return;
    }
    
    if (newQuantity > 10) {
        newQuantity = 10;
    }
    
    cart[index].quantity = newQuantity;
    saveCart();
    displayCartItems();
    calculateTotals();
    updateCartCount();
}

// ===== Remove from Cart =====
function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    displayCartItems();
    calculateTotals();
    updateCartCount();
    
    if (window.showNotification) {
        window.showNotification('تم حذف المنتج من السلة', 'success');
    }
}

// ===== Clear Cart =====
function clearCart() {
    if (confirm('هل أنت متأكد من حذف جميع المنتجات من السلة؟')) {
        cart = [];
        saveCart();
        displayCartItems();
        calculateTotals();
        updateCartCount();
        
        if (window.showNotification) {
            window.showNotification('تم مسح السلة بالكامل', 'success');
        }
    }
}

// ===== Save Cart to localStorage =====
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// ===== Show/Hide Empty Cart =====
function showEmptyCart() {
    if (emptyCartDiv) {
        emptyCartDiv.style.display = 'block';
    }
    
    // Disable checkout button
    if (checkoutBtn) {
        checkoutBtn.disabled = true;
    }
}

function hideEmptyCart() {
    if (emptyCartDiv) {
        emptyCartDiv.style.display = 'none';
    }
    
    // Enable checkout button
    if (checkoutBtn) {
        checkoutBtn.disabled = false;
    }
}

// ===== Calculate Totals =====
function calculateTotals() {
    // Calculate subtotal
    subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Calculate shipping cost
    shippingCost = subtotal >= 200 ? 0 : 25; // Free shipping for orders over 200 SAR
    
    // Calculate tax
    taxAmount = Math.round((subtotal - discountAmount) * taxRate * 100) / 100;
    
    // Calculate total
    totalAmount = subtotal + shippingCost + taxAmount - discountAmount;
    
    // Update UI
    updateTotalsUI();
}

// ===== Update Totals UI =====
function updateTotalsUI() {
    if (subtotalElement) {
        subtotalElement.textContent = `${subtotal} ريال`;
    }
    
    if (shippingCostElement) {
        shippingCostElement.textContent = shippingCost === 0 ? 'مجاني' : `${shippingCost} ريال`;
    }
    
    if (taxAmountElement) {
        taxAmountElement.textContent = `${taxAmount} ريال`;
    }
    
    if (totalAmountElement) {
        totalAmountElement.textContent = `${totalAmount} ريال`;
    }
    
    // Update modal totals
    if (modalSubtotal) {
        modalSubtotal.textContent = `${subtotal} ريال`;
    }
    
    if (modalShipping) {
        modalShipping.textContent = shippingCost === 0 ? 'مجاني' : `${shippingCost} ريال`;
    }
    
    if (modalTax) {
        modalTax.textContent = `${taxAmount} ريال`;
    }
    
    if (modalTotal) {
        modalTotal.textContent = `${totalAmount} ريال`;
    }
}

// ===== Apply Coupon =====
function applyCoupon() {
    const couponCode = couponCodeInput.value.trim().toUpperCase();
    
    if (!couponCode) {
        showCouponMessage('يرجى إدخال كود الخصم', 'error');
        return;
    }
    
    if (validCoupons[couponCode]) {
        const coupon = validCoupons[couponCode];
        
        if (coupon.type === 'percentage') {
            discountAmount = Math.round((subtotal * coupon.discount / 100) * 100) / 100;
        } else {
            discountAmount = Math.min(coupon.discount, subtotal);
        }
        
        showCouponMessage(`تم تطبيق الكوبون: ${coupon.description}`, 'success');
        
        // Add discount row to summary
        addDiscountRow();
        
        // Disable coupon input
        couponCodeInput.disabled = true;
        applyCouponBtn.disabled = true;
        applyCouponBtn.textContent = 'مُطبق';
        
    } else {
        showCouponMessage('كود خصم غير صالح', 'error');
        discountAmount = 0;
    }
    
    calculateTotals();
}

// ===== Show Coupon Message =====
function showCouponMessage(message, type) {
    if (couponMessage) {
        couponMessage.textContent = message;
        couponMessage.className = `coupon-message ${type}`;
    }
}

// ===== Add Discount Row =====
function addDiscountRow() {
    const summaryCard = document.querySelector('.summary-card');
    if (!summaryCard) return;
    
    // Remove existing discount row
    const existingDiscountRow = summaryCard.querySelector('.discount-row');
    if (existingDiscountRow) {
        existingDiscountRow.remove();
    }
    
    // Add new discount row
    const discountRow = document.createElement('div');
    discountRow.className = 'summary-row discount-row';
    discountRow.innerHTML = `
        <span>الخصم:</span>
        <span style="color: #28a745;">-${discountAmount} ريال</span>
    `;
    
    // Insert before the divider
    const divider = summaryCard.querySelector('.summary-divider');
    if (divider) {
        divider.parentNode.insertBefore(discountRow, divider);
    }
}

// ===== Load Recommended Products =====
function loadRecommendedProducts() {
    if (!recommendedProductsGrid) return;
    
    // Get random products (excluding items already in cart)
    const cartProductIds = cart.map(item => item.id);
    const availableProducts = products.filter(p => !cartProductIds.includes(p.id));
    const recommendedProducts = getRandomProducts(availableProducts, 4);
    
    recommendedProductsGrid.innerHTML = '';
    
    if (recommendedProducts.length === 0) {
        const section = document.querySelector('.recommended-products');
        if (section) {
            section.style.display = 'none';
        }
        return;
    }
    
    recommendedProducts.forEach(product => {
        const productCard = createRecommendedProductCard(product);
        recommendedProductsGrid.appendChild(productCard);
    });
}

// ===== Get Random Products =====
function getRandomProducts(products, count) {
    const shuffled = [...products].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

// ===== Create Recommended Product Card =====
function createRecommendedProductCard(product) {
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
                <button class="btn btn-primary add-to-cart" onclick="addRecommendedToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i>
                    إضافة للسلة
                </button>
                <button class="wishlist-btn">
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

// ===== Add Recommended Product to Cart =====
function addRecommendedToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    if (window.addToCart) {
        window.addToCart(productId, product.sizes[0] || 'm', product.colors[0] || 'black', 1);
        // Reload recommended products to exclude newly added item
        setTimeout(() => {
            loadRecommendedProducts();
        }, 500);
    }
}

// ===== Setup Event Listeners =====
function setupEventListeners() {
    // Clear cart button
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }
    
    // Checkout button
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', openCheckoutModal);
    }
    
    // Apply coupon button
    if (applyCouponBtn) {
        applyCouponBtn.addEventListener('click', applyCoupon);
    }
    
    // Coupon input enter key
    if (couponCodeInput) {
        couponCodeInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                applyCoupon();
            }
        });
    }
    
    // Checkout modal events
    if (closeCheckoutModal) {
        closeCheckoutModal.addEventListener('click', closeCheckoutModalFunc);
    }
    
    if (cancelCheckout) {
        cancelCheckout.addEventListener('click', closeCheckoutModalFunc);
    }
    
    if (checkoutModal) {
        checkoutModal.addEventListener('click', function(e) {
            if (e.target === checkoutModal) {
                closeCheckoutModalFunc();
            }
        });
    }
    
    // Checkout form
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckoutSubmit);
    }
}

// ===== Open Checkout Modal =====
function openCheckoutModal() {
    if (cart.length === 0) {
        if (window.showNotification) {
            window.showNotification('السلة فارغة!', 'error');
        }
        return;
    }
    
    if (checkoutModal) {
        checkoutModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

// ===== Close Checkout Modal =====
function closeCheckoutModalFunc() {
    if (checkoutModal) {
        checkoutModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// ===== Handle Checkout Submit =====
function handleCheckoutSubmit(e) {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(checkoutForm);
    const orderData = {
        customer: {
            firstName: formData.get('first-name') || document.getElementById('first-name').value,
            lastName: formData.get('last-name') || document.getElementById('last-name').value,
            email: formData.get('email') || document.getElementById('email').value,
            phone: formData.get('phone') || document.getElementById('phone').value
        },
        shipping: {
            address: formData.get('address') || document.getElementById('address').value,
            city: formData.get('city') || document.getElementById('city').value,
            postalCode: formData.get('postal-code') || document.getElementById('postal-code').value
        },
        payment: {
            method: formData.get('payment') || document.querySelector('input[name="payment"]:checked').value
        },
        items: cart,
        totals: {
            subtotal,
            shippingCost,
            taxAmount,
            discountAmount,
            totalAmount
        },
        orderDate: new Date().toISOString()
    };
    
    // Simulate order processing
    processOrder(orderData);
}

// ===== Process Order =====
function processOrder(orderData) {
    // Show loading state
    const submitBtn = checkoutForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'جاري المعالجة...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Order success
        if (window.showNotification) {
            window.showNotification('تم تأكيد طلبك بنجاح! سيتم التواصل معك قريباً.', 'success');
        }
        
        // Clear cart
        cart = [];
        saveCart();
        
        // Close modal
        closeCheckoutModalFunc();
        
        // Redirect to confirmation page or reload
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        
        // Reset form
        checkoutForm.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        // Save order to localStorage for reference
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orderData.orderId = 'ORD-' + Date.now();
        orders.push(orderData);
        localStorage.setItem('orders', JSON.stringify(orders));
        
    }, 2000);
}

// ===== Update Cart Count =====
function updateCartCount() {
    if (window.updateCartCount) {
        window.updateCartCount();
    }
}

// Make functions globally available
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.addRecommendedToCart = addRecommendedToCart;