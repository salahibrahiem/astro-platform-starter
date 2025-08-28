// ===== Product Details Page JavaScript =====

// Get products data from main.js
const products = window.productsData || [];
let currentProduct = null;
let selectedSize = 'm';
let selectedColor = 'black';
let selectedQuantity = 1;

// DOM Elements
const productTitle = document.getElementById('product-title');
const productPrice = document.getElementById('product-price');
const originalPrice = document.getElementById('original-price');
const productDescription = document.getElementById('product-description');
const productBreadcrumb = document.getElementById('product-breadcrumb');
const mainProductImage = document.getElementById('main-product-image');
const thumbnailImages = document.querySelector('.thumbnail-images');
const quantityInput = document.getElementById('quantity');
const addToCartBtn = document.getElementById('add-to-cart-btn');
const relatedProductsGrid = document.getElementById('related-products-grid');

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    loadProduct();
    setupEventListeners();
    updateCartCount();
});

// ===== Load Product =====
function loadProduct() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    
    if (!productId) {
        window.location.href = 'products.html';
        return;
    }
    
    currentProduct = products.find(p => p.id === productId);
    
    if (!currentProduct) {
        window.location.href = 'products.html';
        return;
    }
    
    displayProductDetails();
    loadRelatedProducts();
}

// ===== Display Product Details =====
function displayProductDetails() {
    if (!currentProduct) return;
    
    // Update page title
    document.title = `متجر الملابس - ${currentProduct.name}`;
    
    // Update breadcrumb
    if (productBreadcrumb) {
        productBreadcrumb.textContent = currentProduct.name;
    }
    
    // Update product title
    if (productTitle) {
        productTitle.textContent = currentProduct.name;
    }
    
    // Update prices
    if (productPrice) {
        productPrice.textContent = `${currentProduct.price} ريال`;
    }
    
    if (originalPrice) {
        if (currentProduct.originalPrice && currentProduct.originalPrice !== currentProduct.price) {
            originalPrice.textContent = `${currentProduct.originalPrice} ريال`;
            originalPrice.style.display = 'inline';
            
            // Show discount badge
            const discountPercentage = Math.round(((currentProduct.originalPrice - currentProduct.price) / currentProduct.originalPrice) * 100);
            const discountBadge = document.querySelector('.discount-badge');
            if (discountBadge) {
                discountBadge.textContent = `${discountPercentage}% خصم`;
                discountBadge.style.display = 'inline';
            }
        } else {
            originalPrice.style.display = 'none';
            const discountBadge = document.querySelector('.discount-badge');
            if (discountBadge) {
                discountBadge.style.display = 'none';
            }
        }
    }
    
    // Update description
    if (productDescription) {
        productDescription.textContent = currentProduct.description;
    }
    
    // Update main image
    if (mainProductImage) {
        mainProductImage.src = currentProduct.image;
        mainProductImage.alt = currentProduct.name;
        mainProductImage.onerror = function() {
            this.src = 'images/product-placeholder.jpg';
        };
    }
    
    // Update thumbnail images
    updateThumbnailImages();
    
    // Update rating
    updateProductRating();
    
    // Setup size options
    setupSizeOptions();
    
    // Setup color options
    setupColorOptions();
    
    // Set default selections
    selectedSize = currentProduct.sizes[0] || 'm';
    selectedColor = currentProduct.colors[0] || 'black';
    
    // Update selected options UI
    updateSelectedOptions();
}

// ===== Update Thumbnail Images =====
function updateThumbnailImages() {
    if (!thumbnailImages) return;
    
    // For demo purposes, show the same image multiple times
    // In a real application, you would have multiple product images
    const imageUrls = [
        currentProduct.image,
        currentProduct.image,
        currentProduct.image,
        currentProduct.image
    ];
    
    thumbnailImages.innerHTML = '';
    
    imageUrls.forEach((url, index) => {
        const thumbnail = document.createElement('div');
        thumbnail.className = `thumbnail ${index === 0 ? 'active' : ''}`;
        thumbnail.innerHTML = `<img src="${url}" alt="صورة ${index + 1}" onerror="this.src='images/product-placeholder.jpg'">`;
        
        thumbnail.addEventListener('click', function() {
            // Update main image
            if (mainProductImage) {
                mainProductImage.src = url;
            }
            
            // Update active thumbnail
            document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
        });
        
        thumbnailImages.appendChild(thumbnail);
    });
}

// ===== Update Product Rating =====
function updateProductRating() {
    const starsContainer = document.querySelector('.product-rating .stars');
    const ratingCount = document.querySelector('.rating-count');
    
    if (starsContainer && currentProduct) {
        starsContainer.innerHTML = generateStars(currentProduct.rating);
    }
    
    if (ratingCount && currentProduct) {
        ratingCount.textContent = `(${currentProduct.reviews} تقييم)`;
    }
}

// ===== Setup Size Options =====
function setupSizeOptions() {
    const sizeOptions = document.querySelectorAll('.size-options input[type="radio"]');
    
    // Hide sizes not available for this product
    sizeOptions.forEach(option => {
        const sizeLabel = option.closest('.size-option');
        if (currentProduct.sizes.includes(option.value)) {
            sizeLabel.style.display = 'inline-block';
        } else {
            sizeLabel.style.display = 'none';
        }
    });
    
    // Set default selection
    const defaultSizeOption = document.querySelector(`input[name="size"][value="${currentProduct.sizes[0]}"]`);
    if (defaultSizeOption) {
        defaultSizeOption.checked = true;
    }
    
    // Add event listeners
    sizeOptions.forEach(option => {
        option.addEventListener('change', function() {
            if (this.checked) {
                selectedSize = this.value;
            }
        });
    });
}

// ===== Setup Color Options =====
function setupColorOptions() {
    const colorOptions = document.querySelectorAll('.color-options input[type="radio"]');
    
    // Hide colors not available for this product
    colorOptions.forEach(option => {
        const colorLabel = option.closest('.color-option');
        if (currentProduct.colors.includes(option.value)) {
            colorLabel.style.display = 'flex';
        } else {
            colorLabel.style.display = 'none';
        }
    });
    
    // Set default selection
    const defaultColorOption = document.querySelector(`input[name="color"][value="${currentProduct.colors[0]}"]`);
    if (defaultColorOption) {
        defaultColorOption.checked = true;
    }
    
    // Add event listeners
    colorOptions.forEach(option => {
        option.addEventListener('change', function() {
            if (this.checked) {
                selectedColor = this.value;
            }
        });
    });
}

// ===== Update Selected Options =====
function updateSelectedOptions() {
    // Update size selection
    const sizeOption = document.querySelector(`input[name="size"][value="${selectedSize}"]`);
    if (sizeOption) {
        sizeOption.checked = true;
    }
    
    // Update color selection
    const colorOption = document.querySelector(`input[name="color"][value="${selectedColor}"]`);
    if (colorOption) {
        colorOption.checked = true;
    }
    
    // Update quantity
    if (quantityInput) {
        quantityInput.value = selectedQuantity;
    }
}

// ===== Setup Event Listeners =====
function setupEventListeners() {
    // Quantity controls
    const minusBtn = document.querySelector('.quantity-btn.minus');
    const plusBtn = document.querySelector('.quantity-btn.plus');
    
    if (minusBtn) {
        minusBtn.addEventListener('click', function() {
            const currentValue = parseInt(quantityInput.value);
            if (currentValue > 1) {
                quantityInput.value = currentValue - 1;
                selectedQuantity = currentValue - 1;
            }
        });
    }
    
    if (plusBtn) {
        plusBtn.addEventListener('click', function() {
            const currentValue = parseInt(quantityInput.value);
            const maxValue = parseInt(quantityInput.max) || 10;
            if (currentValue < maxValue) {
                quantityInput.value = currentValue + 1;
                selectedQuantity = currentValue + 1;
            }
        });
    }
    
    if (quantityInput) {
        quantityInput.addEventListener('change', function() {
            const value = parseInt(this.value);
            const min = parseInt(this.min) || 1;
            const max = parseInt(this.max) || 10;
            
            if (value < min) {
                this.value = min;
                selectedQuantity = min;
            } else if (value > max) {
                this.value = max;
                selectedQuantity = max;
            } else {
                selectedQuantity = value;
            }
        });
    }
    
    // Add to cart button
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', function() {
            addToCart();
        });
    }
    
    // Wishlist button
    const wishlistBtn = document.querySelector('.wishlist-btn');
    if (wishlistBtn) {
        wishlistBtn.addEventListener('click', function() {
            toggleWishlist();
        });
    }
    
    // Share button
    const shareBtn = document.querySelector('.share-btn');
    if (shareBtn) {
        shareBtn.addEventListener('click', function() {
            shareProduct();
        });
    }
    
    // Tab navigation
    setupTabs();
    
    // Image zoom
    setupImageZoom();
}

// ===== Add to Cart =====
function addToCart() {
    if (!currentProduct) return;
    
    // Get selected size and color
    const selectedSizeEl = document.querySelector('input[name="size"]:checked');
    const selectedColorEl = document.querySelector('input[name="color"]:checked');
    
    if (selectedSizeEl) selectedSize = selectedSizeEl.value;
    if (selectedColorEl) selectedColor = selectedColorEl.value;
    
    // Add to cart using the global function
    if (window.addToCart) {
        window.addToCart(currentProduct.id, selectedSize, selectedColor, selectedQuantity);
    }
}

// ===== Toggle Wishlist =====
function toggleWishlist() {
    if (window.showNotification) {
        window.showNotification('تمت إضافة المنتج إلى المفضلة!', 'success');
    }
    
    // Toggle heart icon
    const wishlistIcon = document.querySelector('.wishlist-btn i');
    if (wishlistIcon) {
        if (wishlistIcon.classList.contains('far')) {
            wishlistIcon.classList.remove('far');
            wishlistIcon.classList.add('fas');
        } else {
            wishlistIcon.classList.remove('fas');
            wishlistIcon.classList.add('far');
        }
    }
}

// ===== Share Product =====
function shareProduct() {
    if (navigator.share) {
        navigator.share({
            title: currentProduct.name,
            text: currentProduct.description,
            url: window.location.href
        });
    } else {
        // Fallback: copy URL to clipboard
        navigator.clipboard.writeText(window.location.href).then(() => {
            if (window.showNotification) {
                window.showNotification('تم نسخ رابط المنتج!', 'success');
            }
        });
    }
}

// ===== Setup Tabs =====
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetTab = this.dataset.tab;
            
            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button and corresponding content
            this.classList.add('active');
            const targetContent = document.getElementById(`${targetTab}-tab`);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
}

// ===== Setup Image Zoom =====
function setupImageZoom() {
    const imageZoom = document.querySelector('.image-zoom');
    if (imageZoom) {
        imageZoom.addEventListener('click', function() {
            openImageModal();
        });
    }
}

// ===== Open Image Modal =====
function openImageModal() {
    // Create modal for image zoom
    const modal = document.createElement('div');
    modal.className = 'image-modal';
    modal.innerHTML = `
        <div class="image-modal-content">
            <button class="close-modal">&times;</button>
            <img src="${mainProductImage.src}" alt="${currentProduct.name}">
        </div>
    `;
    
    // Style the modal
    Object.assign(modal.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0,0,0,0.9)',
        zIndex: '9999',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    });
    
    const modalContent = modal.querySelector('.image-modal-content');
    Object.assign(modalContent.style, {
        position: 'relative',
        maxWidth: '90%',
        maxHeight: '90%'
    });
    
    const modalImage = modal.querySelector('img');
    Object.assign(modalImage.style, {
        width: '100%',
        height: 'auto',
        maxHeight: '90vh',
        objectFit: 'contain'
    });
    
    const closeButton = modal.querySelector('.close-modal');
    Object.assign(closeButton.style, {
        position: 'absolute',
        top: '-40px',
        right: '0',
        background: 'none',
        border: 'none',
        color: 'white',
        fontSize: '30px',
        cursor: 'pointer'
    });
    
    // Add event listeners
    closeButton.addEventListener('click', () => document.body.removeChild(modal));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
    
    // Add to body
    document.body.appendChild(modal);
}

// ===== Load Related Products =====
function loadRelatedProducts() {
    if (!relatedProductsGrid || !currentProduct) return;
    
    // Get products from the same category
    const relatedProducts = products
        .filter(p => p.id !== currentProduct.id && p.category === currentProduct.category)
        .slice(0, 4);
    
    relatedProductsGrid.innerHTML = '';
    
    if (relatedProducts.length === 0) {
        relatedProductsGrid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: #6c757d;">لا توجد منتجات ذات صلة</p>';
        return;
    }
    
    relatedProducts.forEach(product => {
        const productCard = createProductCard(product);
        relatedProductsGrid.appendChild(productCard);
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
                <button class="btn btn-primary add-to-cart" onclick="quickAddToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i>
                    إضافة للسلة
                </button>
                <button class="wishlist-btn" onclick="quickToggleWishlist(${product.id})">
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

// ===== Quick Add to Cart (for related products) =====
function quickAddToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    if (window.addToCart) {
        window.addToCart(productId, product.sizes[0] || 'm', product.colors[0] || 'black', 1);
    }
}

// ===== Quick Toggle Wishlist (for related products) =====
function quickToggleWishlist(productId) {
    if (window.showNotification) {
        window.showNotification('تمت إضافة المنتج إلى المفضلة!', 'success');
    }
}

// ===== Update Cart Count =====
function updateCartCount() {
    if (window.updateCartCount) {
        window.updateCartCount();
    }
}

// Make functions globally available
window.quickAddToCart = quickAddToCart;
window.quickToggleWishlist = quickToggleWishlist;