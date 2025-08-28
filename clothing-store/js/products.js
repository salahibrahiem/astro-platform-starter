// ===== Products Page JavaScript =====

// Get products data from main.js
const products = window.productsData || [];
let filteredProducts = [...products];
let currentPage = 1;
const productsPerPage = 12;
let currentView = 'grid';

// DOM Elements
const productsGrid = document.getElementById('products-grid');
const productsCount = document.getElementById('products-count');
const searchInput = document.getElementById('search-input');
const priceRange = document.getElementById('price-range');
const maxPriceDisplay = document.getElementById('max-price');
const sortSelect = document.getElementById('sort-select');
const clearFiltersBtn = document.querySelector('.clear-filters');
const pagination = document.getElementById('pagination');
const viewButtons = document.querySelectorAll('.view-btn');

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    applyInitialFilters();
    displayProducts();
    updateCartCount();
});

// ===== Setup Event Listeners =====
function setupEventListeners() {
    // Search input
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }

    // Price range
    if (priceRange) {
        priceRange.addEventListener('input', handlePriceRange);
        maxPriceDisplay.textContent = `${priceRange.value} ريال`;
    }

    // Category filters
    const categoryFilters = document.querySelectorAll('input[type="checkbox"][value]');
    categoryFilters.forEach(filter => {
        filter.addEventListener('change', handleFilters);
    });

    // Sort dropdown
    if (sortSelect) {
        sortSelect.addEventListener('change', handleSort);
    }

    // Clear filters button
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }

    // View toggle buttons
    viewButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            currentView = this.dataset.view;
            viewButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            toggleView();
        });
    });

    // Mobile menu toggle for filters
    setupMobileFilters();
}

// ===== Apply Initial Filters =====
function applyInitialFilters() {
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    
    if (category && category !== 'all') {
        // Check the corresponding category checkbox
        const categoryCheckbox = document.querySelector(`input[value="${category}"]`);
        if (categoryCheckbox) {
            // Uncheck "all" and check specific category
            document.querySelector('input[value="all"]').checked = false;
            categoryCheckbox.checked = true;
        }
    }
    
    handleFilters();
}

// ===== Handle Search =====
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    applyFilters();
}

// ===== Handle Price Range =====
function handlePriceRange() {
    const maxPrice = parseInt(priceRange.value);
    maxPriceDisplay.textContent = `${maxPrice} ريال`;
    applyFilters();
}

// ===== Handle Filters =====
function handleFilters() {
    // Handle "all" checkbox logic
    const allCheckbox = document.querySelector('input[value="all"]');
    const categoryCheckboxes = document.querySelectorAll('input[type="checkbox"]:not([value="all"])');
    
    if (event && event.target.value === 'all') {
        if (event.target.checked) {
            categoryCheckboxes.forEach(cb => cb.checked = false);
        }
    } else {
        if (event && event.target.checked) {
            allCheckbox.checked = false;
        }
    }
    
    applyFilters();
}

// ===== Apply Filters =====
function applyFilters() {
    const filters = getActiveFilters();
    filteredProducts = filterProducts(filters);
    currentPage = 1;
    displayProducts();
}

// ===== Get Active Filters =====
function getActiveFilters() {
    const filters = {};
    
    // Search filter
    if (searchInput && searchInput.value.trim()) {
        filters.search = searchInput.value.trim();
    }
    
    // Price filter
    if (priceRange) {
        filters.maxPrice = parseInt(priceRange.value);
    }
    
    // Category filter
    const checkedCategories = Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
        .map(cb => cb.value)
        .filter(value => value !== 'all');
    
    if (checkedCategories.length > 0) {
        filters.categories = checkedCategories;
    }
    
    // Size filter
    const checkedSizes = Array.from(document.querySelectorAll('.filter-options input[type="checkbox"]:checked'))
        .map(cb => cb.value)
        .filter(value => ['xs', 's', 'm', 'l', 'xl', 'xxl'].includes(value));
    
    if (checkedSizes.length > 0) {
        filters.sizes = checkedSizes;
    }
    
    // Color filter
    const checkedColors = Array.from(document.querySelectorAll('.color-options input[type="checkbox"]:checked'))
        .map(cb => cb.value);
    
    if (checkedColors.length > 0) {
        filters.colors = checkedColors;
    }
    
    return filters;
}

// ===== Filter Products Function =====
function filterProducts(filters) {
    return products.filter(product => {
        // Category filter
        if (filters.categories && filters.categories.length > 0) {
            if (!filters.categories.includes(product.category)) {
                return false;
            }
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

// ===== Handle Sort =====
function handleSort() {
    if (!sortSelect) return;
    
    const sortBy = sortSelect.value;
    filteredProducts = sortProducts(filteredProducts, sortBy);
    currentPage = 1;
    displayProducts();
}

// ===== Sort Products Function =====
function sortProducts(productsToSort, sortBy) {
    switch (sortBy) {
        case 'price-low':
            return [...productsToSort].sort((a, b) => a.price - b.price);
        case 'price-high':
            return [...productsToSort].sort((a, b) => b.price - a.price);
        case 'name':
            return [...productsToSort].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
        case 'newest':
            return [...productsToSort].sort((a, b) => b.id - a.id);
        case 'rating':
            return [...productsToSort].sort((a, b) => b.rating - a.rating);
        default:
            return productsToSort;
    }
}

// ===== Clear All Filters =====
function clearAllFilters() {
    // Reset search
    if (searchInput) {
        searchInput.value = '';
    }
    
    // Reset price range
    if (priceRange) {
        priceRange.value = priceRange.max;
        maxPriceDisplay.textContent = `${priceRange.max} ريال`;
    }
    
    // Reset checkboxes
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        cb.checked = cb.value === 'all';
    });
    
    // Reset sort
    if (sortSelect) {
        sortSelect.value = 'default';
    }
    
    // Apply filters
    applyFilters();
}

// ===== Display Products =====
function displayProducts() {
    if (!productsGrid) return;
    
    // Update products count
    updateProductsCount();
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;
    const productsToShow = filteredProducts.slice(startIndex, endIndex);
    
    // Clear grid
    productsGrid.innerHTML = '';
    
    if (productsToShow.length === 0) {
        displayNoProducts();
        return;
    }
    
    // Create product cards
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
    
    // Update pagination
    updatePagination();
    
    // Apply current view
    toggleView();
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
            <p class="product-description">${product.description}</p>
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

// ===== Display No Products =====
function displayNoProducts() {
    productsGrid.innerHTML = `
        <div class="no-products" style="grid-column: 1 / -1; text-align: center; padding: 4rem 2rem; color: #6c757d;">
            <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; color: #e9ecef;"></i>
            <h3 style="margin-bottom: 1rem;">لم يتم العثور على منتجات</h3>
            <p>جرب تغيير معايير البحث أو الفلاتر</p>
            <button class="btn btn-primary" onclick="clearAllFilters()" style="margin-top: 1rem;">
                مسح جميع الفلاتر
            </button>
        </div>
    `;
}

// ===== Update Products Count =====
function updateProductsCount() {
    if (productsCount) {
        productsCount.textContent = filteredProducts.length;
    }
}

// ===== Update Pagination =====
function updatePagination() {
    if (!pagination) return;
    
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Previous button
    if (currentPage > 1) {
        paginationHTML += `<button onclick="goToPage(${currentPage - 1})">السابق</button>`;
    }
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === currentPage) {
            paginationHTML += `<button class="active">${i}</button>`;
        } else if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 2) {
            paginationHTML += `<button onclick="goToPage(${i})">${i}</button>`;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            paginationHTML += `<span>...</span>`;
        }
    }
    
    // Next button
    if (currentPage < totalPages) {
        paginationHTML += `<button onclick="goToPage(${currentPage + 1})">التالي</button>`;
    }
    
    pagination.innerHTML = paginationHTML;
}

// ===== Go to Page =====
function goToPage(page) {
    currentPage = page;
    displayProducts();
    
    // Scroll to top of products
    if (productsGrid) {
        productsGrid.scrollIntoView({ behavior: 'smooth' });
    }
}

// ===== Toggle View =====
function toggleView() {
    if (!productsGrid) return;
    
    if (currentView === 'list') {
        productsGrid.classList.add('list-view');
    } else {
        productsGrid.classList.remove('list-view');
    }
}

// ===== Mobile Filters =====
function setupMobileFilters() {
    // Add mobile filter toggle if needed
    const filterToggle = document.createElement('button');
    filterToggle.className = 'mobile-filter-toggle';
    filterToggle.innerHTML = '<i class="fas fa-filter"></i> فلاتر';
    filterToggle.style.display = 'none';
    
    const productsHeader = document.querySelector('.products-header');
    if (productsHeader) {
        productsHeader.appendChild(filterToggle);
    }
    
    // Check if mobile view
    function checkMobileView() {
        if (window.innerWidth <= 1024) {
            filterToggle.style.display = 'block';
            const sidebar = document.querySelector('.filters-sidebar');
            if (sidebar) {
                sidebar.style.display = 'none';
            }
        } else {
            filterToggle.style.display = 'none';
            const sidebar = document.querySelector('.filters-sidebar');
            if (sidebar) {
                sidebar.style.display = 'block';
            }
        }
    }
    
    checkMobileView();
    window.addEventListener('resize', checkMobileView);
    
    // Toggle filters on mobile
    filterToggle.addEventListener('click', function() {
        const sidebar = document.querySelector('.filters-sidebar');
        if (sidebar) {
            sidebar.style.display = sidebar.style.display === 'none' ? 'block' : 'none';
        }
    });
}

// ===== Add to Cart Function =====
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // Use default size and color for quick add
    const defaultSize = product.sizes[0] || 'm';
    const defaultColor = product.colors[0] || 'black';
    
    window.addToCart(productId, defaultSize, defaultColor, 1);
}

// ===== Toggle Wishlist Function =====
function toggleWishlist(productId) {
    window.showNotification('تمت إضافة المنتج إلى المفضلة!', 'success');
}

// ===== Update Cart Count =====
function updateCartCount() {
    if (window.updateCartCount) {
        window.updateCartCount();
    }
}

// ===== Debounce Function =====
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

// Make functions globally available
window.goToPage = goToPage;