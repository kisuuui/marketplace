const firebaseConfig = {
    apiKey: "AIzaSyC75Zmb17vj7K3HeQKiHxbKvAzGIQmqQw4",
    authDomain: "e-campus-marketplace.firebaseapp.com",
    projectId: "e-campus-marketplace",
    storageBucket: "e-campus-marketplace.firebasestorage.app",
    messagingSenderId: "920245597144",
    appId: "1:920245597144:web:b2d1b5a74d562968f478ad"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

let authMode = 'login';
let allItemsData = [];
let activeCategory = 'all';
let browseMode = 'marketplace';
let currentProduct = null;
let currentSellerStorefront = null;
let currentUserProfile = {};
let editingListingContext = null;
let currentGalleryImages = [];
let activeChatId = null;
let activeChatData = null;
let chatMessagesUnsubscribe = null;
let ordersUnsubscribe = null;
let currentDepartmentCheckoutItem = null;
let pendingVerificationEmail = '';
let currentReviewContext = null;
let isApplyingRouteState = false;
let marketplaceInitialized = false;
let myListingsState = {
    items: [],
    filter: 'all'
};

const el = {
    loginModal: document.getElementById('login-modal'),
    authForm: document.getElementById('auth-form'),
    authSubmitBtn: document.getElementById('auth-submit-btn'),
    authTitle: document.getElementById('auth-title'),
    authSubtitle: document.getElementById('auth-subtitle'),
    authIcon: document.getElementById('auth-icon'),
    tabLogin: document.getElementById('tab-login'),
    tabRegister: document.getElementById('tab-register'),
    regFields: document.getElementById('reg-fields'),
    confirmPassField: document.getElementById('confirm-pass-field'),
    verifyEmailPanel: document.getElementById('verify-email-panel'),
    verifyEmailAddress: document.getElementById('verify-email-address'),
    resendVerificationBtn: document.getElementById('resend-verification-btn'),
    backToLoginBtn: document.getElementById('back-to-login-btn'),
    marketFeed: document.getElementById('market-feed'),
    globalSearch: document.getElementById('global-search'),
    globalSearchMobile: document.getElementById('global-search-mobile'),
    minPrice: document.getElementById('min-price'),
    maxPrice: document.getElementById('max-price'),
    filterInStock: document.getElementById('filter-instock'),
    filterPreorder: document.getElementById('filter-preorder'),
    browseModeMarketplaceBtn: document.getElementById('browse-mode-marketplace'),
    browseModeDepartmentsBtn: document.getElementById('browse-mode-departments'),
    allItemsLabel: document.getElementById('all-items-label'),
    favoriteCount: document.getElementById('favorite-count'),
    fullViewFavCount: document.getElementById('full-view-fav-count'),
    favoritesOverlay: document.getElementById('favorites-drawer-overlay'),
    favoritesList: document.getElementById('favorites-list-container'),
    buyRequestsOverlay: document.getElementById('buy-requests-overlay'),
    buyRequestsList: document.getElementById('buy-requests-list-container'),
    chatsOverlay: document.getElementById('chats-overlay'),
    chatsListContainer: document.getElementById('chats-list-container'),
    chatThreadTitle: document.getElementById('chat-thread-title'),
    chatThreadSubtitle: document.getElementById('chat-thread-subtitle'),
    chatProductContext: document.getElementById('chat-product-context'),
    chatProductImage: document.getElementById('chat-product-image'),
    chatProductName: document.getElementById('chat-product-name'),
    chatProductVendor: document.getElementById('chat-product-vendor'),
    chatProductPrice: document.getElementById('chat-product-price'),
    chatMessagesContainer: document.getElementById('chat-messages-container'),
    chatForm: document.getElementById('chat-form'),
    chatInput: document.getElementById('chat-input'),
    chatSendBtn: document.getElementById('chat-send-btn'),
    departmentCheckoutOverlay: document.getElementById('department-checkout-overlay'),
    closeDepartmentCheckoutBtn: document.getElementById('close-department-checkout-btn'),
    cancelDepartmentCheckoutBtn: document.getElementById('cancel-department-checkout-btn'),
    departmentCheckoutForm: document.getElementById('department-checkout-form'),
    departmentCheckoutImage: document.getElementById('department-checkout-image'),
    departmentCheckoutName: document.getElementById('department-checkout-name'),
    departmentCheckoutVendor: document.getElementById('department-checkout-vendor'),
    departmentCheckoutPrice: document.getElementById('department-checkout-price'),
    checkoutName: document.getElementById('checkout-name'),
    checkoutEmail: document.getElementById('checkout-email'),
    checkoutPhone: document.getElementById('checkout-phone'),
    checkoutQuantity: document.getElementById('checkout-quantity'),
    checkoutNotes: document.getElementById('checkout-notes'),
    checkoutSummaryLine: document.getElementById('checkout-summary-line'),
    submitDepartmentCheckoutBtn: document.getElementById('submit-department-checkout-btn'),
    departmentOrdersOverlay: document.getElementById('department-orders-overlay'),
    closeDepartmentOrdersBtn: document.getElementById('close-department-orders-btn'),
    departmentOrdersCount: document.getElementById('department-orders-count'),
    departmentOrdersContainer: document.getElementById('department-orders-container'),
    reviewModalOverlay: document.getElementById('review-modal-overlay'),
    closeReviewModalBtn: document.getElementById('close-review-modal-btn'),
    cancelReviewBtn: document.getElementById('cancel-review-btn'),
    reviewForm: document.getElementById('review-form'),
    reviewOrderMeta: document.getElementById('review-order-meta'),
    reviewProductName: document.getElementById('review-product-name'),
    reviewProductMeta: document.getElementById('review-product-meta'),
    reviewRatingButtons: document.querySelectorAll('.review-rating-btn'),
    reviewRatingValue: document.getElementById('review-rating-value'),
    reviewText: document.getElementById('review-text'),
    submitReviewBtn: document.getElementById('submit-review-btn'),
    addListingOverlay: document.getElementById('add-listing-overlay'),
    addListingForm: document.getElementById('add-listing-form'),
    closeAddListingBtn: document.getElementById('close-add-listing-btn'),
    cancelAddListingBtn: document.getElementById('cancel-add-listing-btn'),
    submitListingBtn: document.getElementById('submit-listing-btn'),
    addListingModeLabel: document.getElementById('add-listing-mode-label'),
    addListingTitle: document.getElementById('add-listing-title'),
    myListingsOverlay: document.getElementById('my-listings-overlay'),
    closeMyListingsBtn: document.getElementById('close-my-listings-btn'),
    myListingsContainer: document.getElementById('my-listings-container'),
    myListingsCount: document.getElementById('my-listings-count'),
    myListingsFilterButtons: document.querySelectorAll('.my-listings-filter-btn'),
    listingProductName: document.getElementById('listing-product-name'),
    listingDescription: document.getElementById('listing-description'),
    listingRecipient: document.getElementById('listing-recipient'),
    listingPrice: document.getElementById('listing-price'),
    listingPricePreview: document.getElementById('listing-price-preview'),
    listingCategory: document.getElementById('listing-category'),
    listingDepartmentTag: document.getElementById('listing-department-tag'),
    listingDepartmentIndicator: document.getElementById('listing-department-indicator'),
    listingDepartmentIndicatorText: document.getElementById('listing-department-indicator-text'),
    listingSizeStockSection: document.getElementById('listing-size-stock-section'),
    listingStockSmall: document.getElementById('listing-stock-small'),
    listingStockMedium: document.getElementById('listing-stock-medium'),
    listingStockLarge: document.getElementById('listing-stock-large'),
    listingStockXl: document.getElementById('listing-stock-xl'),
    fullProductView: document.getElementById('full-product-view'),
    fullViewImage: document.getElementById('full-view-image'),
    thumb1: document.getElementById('thumb-1'),
    thumb2: document.getElementById('thumb-2'),
    thumb3: document.getElementById('thumb-3'),
    thumbButton1: document.getElementById('thumb-button-1'),
    thumbButton2: document.getElementById('thumb-button-2'),
    thumbButton3: document.getElementById('thumb-button-3'),
    fullViewTitle: document.getElementById('full-view-title'),
    fullViewPrice: document.getElementById('full-view-price'),
    fullViewDescription: document.getElementById('full-view-description'),
    fullViewVendorTag: document.getElementById('full-view-vendor-tag'),
    fullViewVendorName: document.getElementById('full-view-vendor-name'),
    fullViewVendorIcon: document.getElementById('full-view-vendor-icon'),
    fullViewVendorMeta: document.getElementById('full-view-vendor-meta'),
    fullViewAvailability: document.getElementById('full-view-availability'),
    fullViewRatingStars: document.getElementById('full-view-rating-stars'),
    fullViewRatingValue: document.getElementById('full-view-rating-value'),
    fullViewRatingCount: document.getElementById('full-view-rating-count'),
    fullViewCondition: document.getElementById('full-view-condition'),
    fullViewFulfillment: document.getElementById('full-view-fulfillment'),
    fullViewCategoryChip: document.getElementById('full-view-category-chip'),
    fullViewDetailDepartment: document.getElementById('full-view-detail-department'),
    fullViewDetailSeller: document.getElementById('full-view-detail-seller'),
    fullViewDetailType: document.getElementById('full-view-detail-type'),
    fullViewDetailStock: document.getElementById('full-view-detail-stock'),
    fullViewBreakdown: document.getElementById('full-view-breakdown'),
    fullViewReviewsList: document.getElementById('full-view-reviews-list'),
    fullViewReviewsMeta: document.getElementById('full-view-reviews-meta'),
    fullViewFavBtn: document.getElementById('full-view-fav-btn'),
    fullViewMsgBtn: document.getElementById('full-view-msg-btn'),
    buyNowBtn: document.getElementById('buy-now-btn'),
    sellerStorefrontOverlay: document.getElementById('seller-storefront-overlay'),
    closeSellerStorefrontBtn: document.getElementById('close-seller-storefront-btn'),
    sellerStorefrontName: document.getElementById('seller-storefront-name'),
    sellerStorefrontMeta: document.getElementById('seller-storefront-meta'),
    sellerStorefrontAvatar: document.getElementById('seller-storefront-avatar'),
    sellerStorefrontRole: document.getElementById('seller-storefront-role'),
    sellerStorefrontEmail: document.getElementById('seller-storefront-email'),
    sellerStorefrontCount: document.getElementById('seller-storefront-count'),
    sellerStorefrontListings: document.getElementById('seller-storefront-listings'),
    sellerStorefrontMessageBtn: document.getElementById('seller-storefront-message-btn'),
    userAvatar: document.getElementById('user-avatar'),
    viewUserAvatar: document.getElementById('view-user-avatar'),
    dropdownAvatar: document.getElementById('dropdown-avatar'),
    userDisplayName: document.getElementById('user-display-name'),
    userDisplayRole: document.getElementById('user-display-role'),
    profileDropdown: document.getElementById('profile-dropdown'),
    profileTrigger: document.getElementById('profile-trigger'),
    logoutBtn: document.getElementById('logout-btn'),
    profileOverlay: document.getElementById('profile-view-overlay'),
    editName: document.getElementById('edit-name'),
    editPhone: document.getElementById('edit-phone'),
    editEmail: document.getElementById('edit-email'),
    saveProfileBtn: document.getElementById('save-profile-btn'),
    profileEditAvatar: document.getElementById('profile-edit-avatar'),
    profileEditNameDisplay: document.getElementById('profile-edit-name-display'),
    profileEditRoleDisplay: document.getElementById('profile-edit-role-display'),
    profileVerifiedBadge: document.getElementById('profile-verified-badge'),
    profileStatusBadge: document.getElementById('profile-status-badge'),
    profileUploadTrigger: document.getElementById('profile-upload-trigger'),
    profileUploadInput: document.getElementById('profile-upload-input'),
    changePasswordBtn: document.getElementById('change-password-btn'),
    totalCountBadge: document.getElementById('total-count-badge')
};

function createIcons() {
    if (window.lucide) lucide.createIcons();
}

function peso(value) {
    return `\u20b1${Number(value || 0).toLocaleString()}`;
}

function safeText(value, fallback = '') {
    if (value === null || value === undefined || value === '') return fallback;
    return String(value);
}

function toNumber(value, fallback = 0) {
    const numericValue = Number(value);
    return Number.isFinite(numericValue) ? numericValue : fallback;
}

function getDisplayNameForUser(user, profile = {}) {
    return profile.name || user?.displayName || user?.email?.split('@')[0] || 'SCC User';
}

function buildChatId(listingId, buyerId, sellerId) {
    return `chat_${safeText(listingId, 'listing')}_${safeText(buyerId, 'buyer')}_${safeText(sellerId, 'seller')}`;
}

function getSellerIdFromItem(item) {
    return safeText(item?.sellerId || item?.ownerId || item?.uid);
}

function normalizeTimestampValue(value) {
    if (typeof value === 'number' && Number.isFinite(value)) {
        return firebase.firestore.Timestamp.fromMillis(value);
    }
    return value || null;
}

function getChatMessageTimestamp(message = {}) {
    return normalizeTimestampValue(message.createdAt || message.timestamp || message.sentAt);
}

function sortChatMessages(messages = []) {
    return [...messages].sort((a, b) => {
        const aTime = getChatMessageTimestamp(a);
        const bTime = getChatMessageTimestamp(b);
        const aMillis = aTime?.toMillis ? aTime.toMillis() : 0;
        const bMillis = bTime?.toMillis ? bTime.toMillis() : 0;
        return aMillis - bMillis;
    });
}

function normalizeOrderStatus(status) {
    const raw = safeText(status, 'pending_verification').trim().toLowerCase();
    if (raw.includes('cancel')) return 'cancelled';
    if (raw.includes('reject')) return 'rejected';
    if (raw.includes('complete')) return 'completed';
    if (raw.includes('confirm') || raw.includes('ready')) return 'confirmed';
    if (raw.includes('pending')) return 'pending_verification';
    return 'pending_verification';
}

function formatOrderStatus(status) {
    const normalized = normalizeOrderStatus(status);
    if (normalized === 'pending_verification') return 'Pending Verification';
    if (normalized === 'confirmed') return 'Confirmed';
    if (normalized === 'rejected') return 'Rejected';
    if (normalized === 'completed') return 'Completed';
    if (normalized === 'cancelled') return 'Cancelled';
    return 'Pending Verification';
}

function getCustomerSchoolLevel(profile = {}) {
    return safeText(
        profile.schoolLevel
        || profile.department
        || profile.course
        || profile.program
        || profile.usertype
        || profile.userType,
        'Not Provided'
    );
}

function buildLegacyOrderItems(order = {}) {
    return [{
        id: safeText(order.productId || order.listingId || order.id, 'item'),
        orderItemId: safeText(order.productId || order.listingId || order.id, 'item'),
        productId: safeText(order.productId || order.listingId || order.id, 'item'),
        name: safeText(order.productName || order.itemName, 'Department Item'),
        price: toNumber(order.productPrice),
        quantity: Math.max(1, toNumber(order.quantity, 1)),
        image: safeText(order.productImage),
        category: safeText(order.departmentTag || order.category),
        sourcePath: safeText(order.sourcePath),
        sellerId: safeText(order.sellerId),
        sellerName: safeText(order.sellerName || order.vendorName),
        sellerType: safeText(order.sellerType, 'vendor')
    }];
}

function normalizeBuyerOrderRecord(data, docId, sourceCollection = 'Orders') {
    const items = Array.isArray(data.items) && data.items.length ? data.items : buildLegacyOrderItems({ id: docId, ...data });
    const subtotal = toNumber(data.subtotal, items.reduce((sum, item) => sum + (toNumber(item.price) * Math.max(1, toNumber(item.quantity, 1))), 0));
    const tax = toNumber(data.tax);
    const total = toNumber(data.total, subtotal + tax);
    const customerInfo = data.customerInfo || {
        fullName: safeText(data.buyerName),
        studentEmail: safeText(data.buyerEmail),
        contactNumber: safeText(data.buyerPhone),
        schoolLevel: safeText(data.departmentTag, getCustomerSchoolLevel(currentUserProfile))
    };

    return {
        id: docId,
        ...data,
        sourceCollection,
        itemName: safeText(data.itemName || data.productName || items[0]?.name, 'Department Item'),
        items,
        subtotal,
        tax,
        total,
        status: normalizeOrderStatus(data.status),
        statusLabel: formatOrderStatus(data.status),
        buyerEmail: safeText(data.buyerEmail, customerInfo.studentEmail),
        buyerName: safeText(data.buyerName, customerInfo.fullName),
        sellerType: safeText(data.sellerType, sourceCollection === 'department_orders' ? 'vendor' : 'marketplace'),
        sellerId: safeText(data.sellerId || data.departmentTag || data.vendorName),
        sellerName: safeText(data.sellerName || data.vendorName || data.departmentTag, 'Department'),
        sellerEmail: safeText(data.sellerEmail || data.vendorEmail),
        orderChannel: safeText(data.orderChannel, sourceCollection === 'department_orders' ? 'official' : 'marketplace'),
        sourcePath: safeText(data.sourcePath),
        qrImageUrl: data.qrImageUrl || null,
        paymentMethod: safeText(data.paymentMethod, 'Pay on Pickup'),
        customerInfo,
        reviewedItems: data.reviewedItems || {},
        createdAt: normalizeTimestampValue(data.createdAt),
        updatedAt: normalizeTimestampValue(data.updatedAt)
    };
}

function isDisplayableImageUrl(url) {
    const value = safeText(url).trim();
    if (!value) return false;

    return value.startsWith('https://')
        || value.startsWith('http://')
        || value.startsWith('data:image/')
        || value.startsWith('blob:');
}

function getSafeImageUrl(url, fallback = 'https://placehold.co/400') {
    return isDisplayableImageUrl(url) ? safeText(url).trim() : fallback;
}

function sanitizeFirestoreIdPart(value, fallback = 'value') {
    const normalized = safeText(value, fallback).replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
    return normalized || fallback;
}

function buildReviewDocumentId(orderId, productId, buyerUid) {
    return [
        sanitizeFirestoreIdPart(orderId, 'order'),
        sanitizeFirestoreIdPart(productId, 'product'),
        sanitizeFirestoreIdPart(buyerUid, 'buyer')
    ].join('__');
}

function getProductSourcePath(item = {}) {
    const directPath = safeText(item.sourcePath).trim();
    if (directPath) return directPath;

    if (isDepartmentSourceItem(item)) {
        return `products/${safeText(item.id || item.productId || item.listingId, 'product')}`;
    }

    const sellerId = getSellerIdFromItem(item);
    const listingId = safeText(item.listingId || item.id || item.productId, 'listing');
    if (!sellerId || !listingId) return '';
    return `Vendor-product/${sellerId}/listings/${listingId}`;
}

function getDocRefFromPath(path) {
    const segments = safeText(path).split('/').filter(Boolean);
    if (!segments.length || segments.length % 2 !== 0) {
        throw new Error(`Invalid document path: ${path}`);
    }

    let ref = db.collection(segments[0]).doc(segments[1]);
    for (let index = 2; index < segments.length; index += 2) {
        ref = ref.collection(segments[index]).doc(segments[index + 1]);
    }
    return ref;
}

function getOrderReviewTrackingKey(item = {}) {
    return safeText(item.orderItemId || item.id || item.productId || item.listingId, 'item');
}

function getOrderProductId(item = {}, order = {}) {
    return safeText(item.productId || item.listingId || item.id || order.productId || order.listingId || order.id);
}

function getReviewableOrderItems(order = {}) {
    const sourceItems = Array.isArray(order.items) && order.items.length ? order.items : buildLegacyOrderItems(order);
    return sourceItems.map((item, index) => ({
        ...item,
        orderItemId: safeText(item.orderItemId || item.id || `${order.id}_item_${index + 1}`),
        productId: getOrderProductId(item, order),
        sourcePath: safeText(item.sourcePath || order.sourcePath),
        sellerId: safeText(item.sellerId || order.sellerId),
        sellerName: safeText(item.sellerName || order.sellerName),
        sellerType: safeText(item.sellerType || order.sellerType || 'vendor'),
        image: safeText(item.image || order.productImage),
        name: safeText(item.name || order.productName || order.itemName, 'Department Item'),
        price: toNumber(item.price, order.productPrice),
        quantity: Math.max(1, toNumber(item.quantity, 1))
    }));
}

function hasReviewedOrderItem(order = {}, item = {}) {
    const trackingKey = getOrderReviewTrackingKey(item);
    const reviewedItems = order.reviewedItems || {};
    return Boolean(
        reviewedItems?.[trackingKey]?.reviewId
        || (safeText(order.reviewId) && getReviewableOrderItems(order).length === 1)
    );
}

function syncCachedMarketplaceItem(updatedItem = {}) {
    const updatedId = safeText(updatedItem.id || updatedItem.listingId || updatedItem.productId);
    if (!updatedId) return;
    allItemsData = allItemsData.map((item) => {
        const itemId = safeText(item.id || item.listingId || item.productId);
        return itemId === updatedId ? { ...item, ...updatedItem } : item;
    });
}

function normalizeMarketplaceItem(data, docId, sourceType = 'marketplace') {
    const rawImageList = Array.isArray(data.Images) && data.Images.length
        ? data.Images
        : Array.isArray(data.imageUrls) && data.imageUrls.length
            ? data.imageUrls
            : [data.Image || data.imageUrl].filter(Boolean);
    const imageList = rawImageList.filter(isDisplayableImageUrl);
    const primaryImage = getSafeImageUrl(data.Image || data.imageUrl || imageList[0]);

    return {
        id: docId,
        ...data,
        Product: safeText(data.Product || data.name, 'Unnamed Item'),
        Description: safeText(data.Description || data.description),
        Price: Number(data.Price ?? data.price ?? 0),
        Category: safeText(data.Category || data.category),
        DepartmentTag: safeText(data.DepartmentTag || data.departmentTag || data.department),
        Recipient: safeText(data.Recipient || data.recipientName || data.sellerName || data.displayVendor),
        Condition: safeText(data.Condition || data.condition),
        Image: primaryImage,
        Images: imageList.length ? imageList : [primaryImage],
        displayVendor: safeText(data.displayVendor || data.Recipient || data.recipientName || data.sellerName || data.vendorName, 'Department Item'),
        sellerId: safeText(data.sellerId || data.ownerId || data.uid),
        ownerId: safeText(data.ownerId || data.sellerId || data.uid),
        uid: safeText(data.uid || data.sellerId || data.ownerId),
        listingId: safeText(data.listingId || data.productId || docId),
        createdAt: normalizeTimestampValue(data.createdAt),
        updatedAt: normalizeTimestampValue(data.updatedAt),
        sourceType
    };
}

function getDepartmentTagValue(item) {
    return safeText(item?.DepartmentTag || item?.departmentTag || item?.department).trim();
}

function isDepartmentSourceItem(item) {
    return Boolean(getDepartmentTagValue(item));
}

function isSellerListingVisible(item) {
    const status = normalizeListingStatus(item).toLowerCase();
    return status !== 'archived' && status !== 'deleted';
}

function getBrowseModeItems() {
    return allItemsData.filter((item) => browseMode === 'departments'
        ? isDepartmentSourceItem(item)
        : !isDepartmentSourceItem(item));
}

function updateBrowseModeButtons() {
    const buttonConfigs = [
        { button: el.browseModeMarketplaceBtn, mode: 'marketplace' },
        { button: el.browseModeDepartmentsBtn, mode: 'departments' }
    ];

    buttonConfigs.forEach(({ button, mode }) => {
        if (!button) return;
        const isActive = browseMode === mode;
        button.className = `browse-mode-btn rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-[0.18em] transition-all ${isActive ? 'bg-primary text-white shadow-sm' : 'bg-slate-50 border border-slate-100 text-slate-500 hover:bg-slate-100'}`;
    });

    if (el.allItemsLabel) {
        el.allItemsLabel.innerText = browseMode === 'departments' ? 'Departments' : 'Marketplace';
    }
}

function getCurrentSearchValue() {
    return safeText(el.globalSearch?.value || el.globalSearchMobile?.value).trim().toLowerCase();
}

function syncSearchInputs(source) {
    if (source === 'desktop' && el.globalSearchMobile) {
        el.globalSearchMobile.value = el.globalSearch?.value || '';
    }
    if (source === 'mobile' && el.globalSearch) {
        el.globalSearch.value = el.globalSearchMobile?.value || '';
    }
}

function buildMarketplaceUrl(updates = {}, removeKeys = []) {
    const url = new URL(window.location.href);
    const params = url.searchParams;

    removeKeys.forEach((key) => params.delete(key));
    Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === undefined || value === '') {
            params.delete(key);
        } else {
            params.set(key, String(value));
        }
    });

    const query = params.toString();
    return `${url.pathname}${query ? `?${query}` : ''}${url.hash || ''}`;
}

function updateMarketplaceRoute(updates = {}, removeKeys = [], replace = false) {
    if (isApplyingRouteState) return;
    const nextUrl = buildMarketplaceUrl(updates, removeKeys);
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl === currentUrl) return;
    window.history[replace ? 'replaceState' : 'pushState']({}, '', nextUrl);
}

function getRouteView() {
    const params = new URLSearchParams(window.location.search);
    return safeText(params.get('view')).trim().toLowerCase();
}

function syncBrowseRoute(replace = false) {
    updateMarketplaceRoute({
        mode: browseMode,
        category: activeCategory === 'all' ? null : activeCategory
    }, [], replace);
}

async function applyMarketplaceRouteFromUrl() {
    if (isApplyingRouteState) return;
    isApplyingRouteState = true;

    try {
        const params = new URLSearchParams(window.location.search);
        const mode = safeText(params.get('mode')).trim().toLowerCase();
        const category = safeText(params.get('category')).trim();
        const view = safeText(params.get('view')).trim().toLowerCase();
        const productId = safeText(params.get('product')).trim();
        const chatId = safeText(params.get('chat')).trim();

        if (mode === 'departments' || mode === 'marketplace') {
            browseMode = mode;
        }
        activeCategory = category || 'all';

        updateBrowseModeButtons();
        document.querySelectorAll('.category-item').forEach((node) => {
            const nodeCategory = safeText(node.getAttribute('data-category'), 'all');
            const isActive = nodeCategory === activeCategory;
            const label = node.querySelector('span');
            const badge = node.querySelector('span:last-child');
            node.classList.toggle('bg-white', isActive);
            node.classList.toggle('dark:bg-white/5', isActive);
            if (label) {
                label.className = isActive
                    ? 'text-[13px] font-black text-primary'
                    : 'text-[13px] font-bold text-gray-600 dark:text-gray-400 group-hover:text-primary';
            }
            if (badge) {
                badge.className = isActive
                    ? (badge === el.totalCountBadge
                        ? 'text-[10px] bg-primary/10 px-2 py-0.5 rounded-md text-primary font-bold'
                        : 'dept-count text-[10px] bg-primary/10 px-2 py-0.5 rounded-md text-primary font-bold')
                    : (badge === el.totalCountBadge
                        ? 'text-[10px] bg-primary/10 px-2 py-0.5 rounded-md text-primary font-bold'
                        : 'dept-count text-[10px] bg-gray-100 dark:bg-dark-bg px-2 py-0.5 rounded-md text-gray-400');
            }
        });
        applyFilters();

        if (!marketplaceInitialized && (view || productId)) {
            return;
        }

        if (!view) {
            closeSellerStorefront();
            closeProductView();
            closeAddListingView();
            closeMyListingsView();
            closeChatsView();
            closeDepartmentOrdersView();
            closeBuyRequestsView();
            closeFavoritesView();
            closeProfileView();
            return;
        }

        if (view === 'favorites') {
            await openFavoritesView();
            return;
        }
        if (view === 'buy-requests') {
            await openBuyRequestsView();
            return;
        }
        if (view === 'chats') {
            await openChatsView(chatId || undefined);
            return;
        }
        if (view === 'orders') {
            await openDepartmentOrdersView();
            return;
        }
        if (view === 'profile') {
            await openProfileView();
            return;
        }
        if (view === 'add-listing') {
            openAddListingView();
            return;
        }
        if (view === 'my-listings') {
            await openMyListingsView();
            return;
        }
        if (view === 'product' && productId) {
            const routeItem = allItemsData.find((item) => {
                const itemId = safeText(item.id || item.productId);
                const listingId = safeText(item.listingId || item.id);
                return itemId === productId || listingId === productId;
            });
            if (routeItem) {
                await openProductView(routeItem);
            }
            return;
        }
    } finally {
        isApplyingRouteState = false;
    }
}

function getAvailabilityLabel(item) {
    const raw = safeText(item.status || item.Status || item.availability || item.Availability, '').toLowerCase();
    if (raw.includes('pre')) return 'Pre-order';
    if (raw.includes('stock') || raw.includes('available') || raw.includes('active')) return 'In Stock';
    return 'Available Now';
}

function normalizeListingStatus(item) {
    const rawStatus = item?.approvalStatus ?? item?.status ?? '';
    const raw = safeText(rawStatus, '').toLowerCase();
    if (raw.includes('archiv')) return 'Archived';
    if (raw.includes('delet') || raw.includes('remov')) return 'Deleted';
    if (raw.includes('active') || raw.includes('approved')) return 'Active';
    if (raw.includes('reject') || raw.includes('declin')) return 'Needs Review';
    if (raw.includes('pend')) return 'Pending';
    return 'Active';
}

function isMarketplaceVisibleItem(item) {
    const status = normalizeListingStatus(item).toLowerCase();
    return status !== 'archived' && status !== 'deleted' && status !== 'pending';
}

function getRatingData(item) {
    const average = Number(
        item.ratingAverage ??
        item.averageRating ??
        item.rating ??
        item.stars ??
        0
    );
    const count = Number(
        item.ratingCount ??
        item.reviewCount ??
        item.totalReviews ??
        0
    );

    return {
        average: Number.isFinite(average) ? Math.max(0, Math.min(5, average)) : 0,
        count: Number.isFinite(count) ? Math.max(0, count) : 0
    };
}

function renderRatingStars(average) {
    if (!el.fullViewRatingStars) return;

    el.fullViewRatingStars.innerHTML = '';
    const rounded = Math.round(average * 2) / 2;

    for (let i = 1; i <= 5; i += 1) {
        const starWrap = document.createElement('span');
        starWrap.className = 'relative inline-flex w-4 h-4';

        const emptyStar = document.createElement('i');
        emptyStar.setAttribute('data-lucide', 'star');
        emptyStar.className = 'absolute inset-0 w-4 h-4 text-primary/20';
        starWrap.appendChild(emptyStar);

        const fillStar = document.createElement('i');
        fillStar.setAttribute('data-lucide', 'star');
        fillStar.className = 'absolute inset-0 w-4 h-4 text-primary fill-current';

        let fill = 0;
        if (rounded >= i) {
            fill = 100;
        } else if (rounded + 0.5 === i) {
            fill = 50;
        }

        fillStar.style.clipPath = `inset(0 ${100 - fill}% 0 0)`;
        starWrap.appendChild(fillStar);
        el.fullViewRatingStars.appendChild(starWrap);
    }
}

function renderReviewBreakdown(item = {}) {
    if (!el.fullViewBreakdown) return;

    const breakdown = item.ratingBreakdown || {};
    const total = Math.max(0, toNumber(item.reviewCount ?? item.ratingCount));
    el.fullViewBreakdown.innerHTML = '';

    for (let rating = 5; rating >= 1; rating -= 1) {
        const count = Math.max(0, toNumber(breakdown[String(rating)]));
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
        const row = document.createElement('div');
        row.className = 'flex items-center gap-3';
        row.innerHTML = `
            <span class="w-10 text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">${rating} Star</span>
            <div class="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div class="h-full rounded-full bg-primary transition-all duration-500" style="width:${percentage}%"></div>
            </div>
            <span class="w-12 text-right text-[11px] font-black text-slate-700">${count}</span>
        `;
        el.fullViewBreakdown.appendChild(row);
    }
}

function renderProductReviews(reviews = []) {
    if (!el.fullViewReviewsList || !el.fullViewReviewsMeta) return;

    el.fullViewReviewsMeta.innerText = reviews.length
        ? `Latest ${reviews.length} published review${reviews.length === 1 ? '' : 's'}`
        : 'No published reviews yet';

    el.fullViewReviewsList.innerHTML = '';
    if (!reviews.length) {
        el.fullViewReviewsList.innerHTML = '<div class="rounded-[1.6rem] bg-slate-50 border border-slate-100 p-5 text-sm text-slate-500">No reviews yet for this product. Completed orders can leave the first one.</div>';
        return;
    }

    reviews.forEach((review) => {
        const createdAt = review.createdAt?.toDate ? review.createdAt.toDate().toLocaleDateString() : 'Just now';
        const card = document.createElement('article');
        card.className = 'rounded-[1.6rem] bg-slate-50 border border-slate-100 p-5';
        const stars = Array.from({ length: 5 }, (_, index) => {
            const filled = index < toNumber(review.rating);
            return `<i data-lucide="star" class="w-4 h-4 ${filled ? 'text-primary fill-current' : 'text-primary/20'}"></i>`;
        }).join('');
        card.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p class="text-sm font-black text-slate-900">${safeText(review.buyerName, 'Anonymous Buyer')}</p>
                    <p class="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 mt-1">${createdAt}</p>
                </div>
                <div class="flex items-center gap-1">${stars}</div>
            </div>
            <p class="text-sm text-slate-600 leading-relaxed mt-4">${safeText(review.review, 'Buyer shared a rating without a written review.')}</p>
        `;
        el.fullViewReviewsList.appendChild(card);
    });

    createIcons();
}

async function loadProductReviews(productId) {
    if (!productId) {
        renderProductReviews([]);
        return;
    }

    if (el.fullViewReviewsMeta) el.fullViewReviewsMeta.innerText = 'Loading latest reviews...';
    if (el.fullViewReviewsList) {
        el.fullViewReviewsList.innerHTML = '<div class="rounded-[1.6rem] bg-slate-50 border border-slate-100 p-5 text-sm text-slate-400 animate-pulse">Loading review feed...</div>';
    }

    try {
        const snapshot = await db.collection('product_reviews').where('productId', '==', productId).get();
        const reviews = snapshot.docs
            .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
            .filter((review) => safeText(review.status, 'published') === 'published')
            .sort((a, b) => {
                const aMillis = normalizeTimestampValue(a.createdAt)?.toMillis?.() || 0;
                const bMillis = normalizeTimestampValue(b.createdAt)?.toMillis?.() || 0;
                return bMillis - aMillis;
            })
            .slice(0, 5);
        renderProductReviews(reviews);
    } catch (error) {
        console.error('Product reviews load error:', error);
        if (el.fullViewReviewsMeta) el.fullViewReviewsMeta.innerText = 'Unable to load review feed';
        if (el.fullViewReviewsList) {
            el.fullViewReviewsList.innerHTML = '<div class="rounded-[1.6rem] bg-red-50 border border-red-100 p-5 text-sm text-red-500">Failed to load published reviews for this product.</div>';
        }
    }
}

async function hydrateProductFromSource(item = {}) {
    const sourcePath = getProductSourcePath(item);
    if (!sourcePath) return item;

    try {
        const docSnap = await getDocRefFromPath(sourcePath).get();
        if (!docSnap.exists) return item;
        return normalizeMarketplaceItem({
            ...item,
            ...docSnap.data(),
            sourcePath
        }, docSnap.id, isDepartmentSourceItem(item) ? 'department' : 'marketplace');
    } catch (error) {
        console.warn('Product source hydrate warning:', error);
        return item;
    }
}

async function recalculateProductReviewAggregate(productId, sourcePath) {
    if (!productId || !sourcePath) return;

    const snapshot = await db.collection('product_reviews').where('productId', '==', productId).get();
    const publishedReviews = snapshot.docs
        .map((docSnap) => docSnap.data())
        .filter((review) => safeText(review.status, 'published') === 'published');

    const ratingBreakdown = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
    let totalRating = 0;
    let latestReviewAt = null;

    publishedReviews.forEach((review) => {
        const rating = Math.max(1, Math.min(5, Math.round(toNumber(review.rating, 0))));
        ratingBreakdown[String(rating)] += 1;
        totalRating += rating;
        const createdAt = normalizeTimestampValue(review.createdAt);
        if (createdAt && (!latestReviewAt || createdAt.toMillis() > latestReviewAt.toMillis())) {
            latestReviewAt = createdAt;
        }
    });

    const reviewCount = publishedReviews.length;
    const averageRating = reviewCount ? Number((totalRating / reviewCount).toFixed(1)) : 0;
    const aggregatePayload = {
        averageRating,
        ratingCount: reviewCount,
        reviewCount,
        ratingBreakdown,
        lastReviewAt: latestReviewAt || firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    await getDocRefFromPath(sourcePath).set(aggregatePayload, { merge: true });
}

async function recalculateSellerReputation(sellerId, sellerName) {
    if (!sellerId) return;

    const snapshot = await db.collection('product_reviews').where('sellerId', '==', sellerId).get();
    const publishedReviews = snapshot.docs
        .map((docSnap) => docSnap.data())
        .filter((review) => safeText(review.status, 'published') === 'published');

    const ratingCount = publishedReviews.length;
    const totalRating = publishedReviews.reduce((sum, review) => sum + Math.max(1, Math.min(5, toNumber(review.rating, 0))), 0);
    const averageRating = ratingCount ? Number((totalRating / ratingCount).toFixed(1)) : 0;

    await db.collection('seller_reputation').doc(sellerId).set({
        sellerId,
        sellerName: safeText(sellerName, 'Campus Seller'),
        ratingCount,
        totalRating,
        averageRating,
        reviewCount: ratingCount,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
}

function setReviewRating(rating) {
    const nextRating = Math.max(0, Math.min(5, toNumber(rating, 0)));
    if (currentReviewContext) {
        currentReviewContext.rating = nextRating;
    }
    if (el.reviewRatingValue) {
        el.reviewRatingValue.innerText = nextRating ? `${nextRating} / 5` : 'Choose a rating';
    }
    el.reviewRatingButtons?.forEach((button) => {
        const buttonRating = Number(button.getAttribute('data-rating'));
        const active = buttonRating <= nextRating;
        button.classList.toggle('text-primary', active);
        button.classList.toggle('bg-primary/10', active);
        button.classList.toggle('border-primary/20', active);
        button.classList.toggle('text-slate-300', !active);
        button.classList.toggle('bg-white', !active);
        button.classList.toggle('border-slate-200', !active);
    });
    createIcons();
}

function closeReviewModal() {
    currentReviewContext = null;
    el.reviewModalOverlay?.classList.add('hidden');
    if (el.reviewText) el.reviewText.value = '';
    document.body.style.overflow = el.departmentOrdersOverlay?.classList.contains('hidden') && el.fullProductView?.classList.contains('hidden') ? 'auto' : 'hidden';
    setReviewRating(0);
}

function openReviewModal(order, item) {
    const user = auth.currentUser;
    if (!user) {
        alert('Please sign in to leave a review.');
        return;
    }
    if (safeText(order.sourceCollection, 'Orders') !== 'Orders') {
        alert('Only current Orders records can accept marketplace reviews.');
        return;
    }
    if (normalizeOrderStatus(order.status) !== 'completed') {
        alert('Reviews can only be submitted for completed orders.');
        return;
    }
    if (hasReviewedOrderItem(order, item)) {
        alert('You already reviewed this purchased item.');
        return;
    }

    currentReviewContext = { order, item, rating: 0 };
    if (el.reviewOrderMeta) el.reviewOrderMeta.innerText = `Order #${safeText(order.id)} • ${formatOrderStatus(order.status)}`;
    if (el.reviewProductName) el.reviewProductName.innerText = safeText(item.name, 'Purchased Item');
    if (el.reviewProductMeta) {
        el.reviewProductMeta.innerText = `${safeText(order.sellerName, 'Campus Seller')} • ${peso(item.price)} • Qty ${Math.max(1, toNumber(item.quantity, 1))}`;
    }
    if (el.reviewText) el.reviewText.value = '';
    setReviewRating(0);
    el.reviewModalOverlay?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

async function handleReviewSubmit(event) {
    event.preventDefault();

    const user = auth.currentUser;
    const context = currentReviewContext;
    const rating = toNumber(context?.rating, 0);
    const reviewText = safeText(el.reviewText?.value).trim();

    if (!user || !context?.order || !context?.item) {
        alert('Review context is missing. Please reopen the review form.');
        return;
    }
    if (rating < 1 || rating > 5) {
        alert('Please choose a rating from 1 to 5 stars.');
        return;
    }

    const originalText = el.submitReviewBtn?.innerText || 'Submit Review';
    if (el.submitReviewBtn) {
        el.submitReviewBtn.disabled = true;
        el.submitReviewBtn.innerText = 'Submitting...';
    }

    try {
        const orderRef = db.collection('Orders').doc(context.order.id);
        const orderSnap = await orderRef.get();
        if (!orderSnap.exists) {
            throw new Error('The order no longer exists in Orders.');
        }

        const latestOrder = normalizeBuyerOrderRecord(orderSnap.data(), orderSnap.id, 'Orders');
        const buyerMatches = safeText(latestOrder.buyerUid || latestOrder.buyerId || latestOrder.userId) === user.uid
            || safeText(latestOrder.buyerEmail).toLowerCase() === safeText(user.email).toLowerCase();
        if (!buyerMatches) {
            throw new Error('Only the buyer who placed this order can submit the review.');
        }
        if (normalizeOrderStatus(latestOrder.status) !== 'completed') {
            throw new Error('Reviews can only be submitted after the order is marked completed.');
        }

        const orderItem = getReviewableOrderItems(latestOrder).find((item) => getOrderReviewTrackingKey(item) === getOrderReviewTrackingKey(context.item));
        if (!orderItem) {
            throw new Error('This purchased product item was not found in the order.');
        }
        if (hasReviewedOrderItem(latestOrder, orderItem)) {
            throw new Error('You already submitted a review for this purchased item.');
        }

        const productId = getOrderProductId(orderItem, latestOrder);
        if (!productId) {
            throw new Error('The purchased product is missing a product ID.');
        }

        const reviewId = buildReviewDocumentId(latestOrder.id, productId, user.uid);
        const duplicateSnap = await db.collection('product_reviews').doc(reviewId).get();
        if (duplicateSnap.exists) {
            throw new Error('A review already exists for this order item.');
        }

        const sourcePath = safeText(orderItem.sourcePath || latestOrder.sourcePath);
        if (!sourcePath) {
            throw new Error('The order is missing a source path for the reviewed product.');
        }

        const buyerName = safeText(currentUserProfile.name || user.displayName || user.email?.split('@')[0], 'SCC Buyer');
        const reviewPayload = {
            orderId: latestOrder.id,
            orderItemId: getOrderReviewTrackingKey(orderItem),
            productId,
            productName: safeText(orderItem.name, latestOrder.productName || latestOrder.itemName),
            sellerId: safeText(orderItem.sellerId || latestOrder.sellerId),
            sellerName: safeText(orderItem.sellerName || latestOrder.sellerName, 'Campus Seller'),
            sellerType: safeText(orderItem.sellerType || latestOrder.sellerType || 'vendor'),
            buyerUid: user.uid,
            buyerName,
            rating,
            review: reviewText,
            reviewImages: [],
            status: 'published',
            source: 'web',
            sourcePath,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        const reviewedItems = {
            ...(latestOrder.reviewedItems || {}),
            [getOrderReviewTrackingKey(orderItem)]: {
                reviewId,
                reviewRating: rating,
                reviewSubmittedBy: user.uid,
                reviewSubmittedAt: firebase.firestore.FieldValue.serverTimestamp()
            }
        };

        await db.collection('product_reviews').doc(reviewId).set(reviewPayload, { merge: false });
        await orderRef.set({
            reviewSubmittedAt: firebase.firestore.FieldValue.serverTimestamp(),
            reviewSubmittedBy: user.uid,
            reviewId,
            reviewRating: rating,
            reviewedItems,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        await Promise.all([
            recalculateProductReviewAggregate(productId, sourcePath),
            recalculateSellerReputation(reviewPayload.sellerId, reviewPayload.sellerName)
        ]);

        alert('Your review was submitted successfully.');
        closeReviewModal();
        await subscribeToBuyerOrders();

        if (currentProduct) {
            const activeProductId = safeText(currentProduct.listingId || currentProduct.id || currentProduct.productId);
            if (activeProductId === productId) {
                await openProductView(currentProduct);
            }
        }
    } catch (error) {
        console.error('Review submit error:', error);
        alert(safeText(error.message, 'Failed to submit your review.'));
    } finally {
        if (el.submitReviewBtn) {
            el.submitReviewBtn.disabled = false;
            el.submitReviewBtn.innerText = originalText;
        }
    }
}

function setActiveGalleryImage(imageUrl) {
    if (!el.fullViewImage) return;
    el.fullViewImage.src = imageUrl || '';
}

function updateGalleryButtonState(activeIndex) {
    [el.thumbButton1, el.thumbButton2, el.thumbButton3].forEach((button, index) => {
        if (!button) return;
        const isActive = index === activeIndex;
        button.classList.toggle('border-primary', isActive);
        button.classList.toggle('border-2', isActive);
        button.classList.toggle('bg-white', isActive);
        button.classList.toggle('bg-white/70', !isActive);
        button.classList.toggle('border-slate-200', !isActive);
    });
}

function renderProductGallery(images) {
    currentGalleryImages = images.filter(Boolean).slice(0, 3);

    const thumbMap = [
        { button: el.thumbButton1, image: el.thumb1 },
        { button: el.thumbButton2, image: el.thumb2 },
        { button: el.thumbButton3, image: el.thumb3 }
    ];

    thumbMap.forEach((entry, index) => {
        const imageUrl = currentGalleryImages[index];
        if (!entry.button || !entry.image) return;

        if (imageUrl) {
            entry.button.classList.remove('hidden');
            entry.image.src = imageUrl;
        } else {
            entry.button.classList.add('hidden');
            entry.image.removeAttribute('src');
        }
    });

    if (currentGalleryImages.length) {
        setActiveGalleryImage(currentGalleryImages[0]);
    } else {
        setActiveGalleryImage('');
    }
    updateGalleryButtonState(0);
}

function isAvailabilityMatch(item) {
    const availability = getAvailabilityLabel(item).toLowerCase();
    const wantsInStock = Boolean(el.filterInStock?.checked);
    const wantsPreorder = Boolean(el.filterPreorder?.checked);

    if (!wantsInStock && !wantsPreorder) return true;
    if (wantsInStock && availability.includes('stock')) return true;
    if (wantsPreorder && availability.includes('pre')) return true;
    return false;
}

function syncUserUI(user, userData = {}) {
    currentUserProfile = userData || {};
    const name = userData.name || user?.email?.split('@')[0] || 'User';
    const role = userData.usertype || userData.userType || userData.role || 'Student';
    const profileImage = userData.profileImage || userData.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=852221&color=fff&bold=true`;
    const status = userData.status || userData.Status || 'Active';
    const verified = Boolean(user?.emailVerified || userData.verified);

    [el.userAvatar, el.dropdownAvatar, el.profileEditAvatar, el.viewUserAvatar].forEach((node) => {
        if (node) node.src = profileImage;
    });

    if (el.userDisplayName) el.userDisplayName.innerText = name;
    if (el.userDisplayRole) el.userDisplayRole.innerText = `${role} Member`;
    if (el.profileEditNameDisplay) el.profileEditNameDisplay.innerText = name;
    if (el.profileEditRoleDisplay) el.profileEditRoleDisplay.innerText = String(role).toUpperCase();
    if (el.profileVerifiedBadge) el.profileVerifiedBadge.innerText = verified ? 'Verified Student' : 'Pending Verification';
    if (el.profileStatusBadge) el.profileStatusBadge.innerText = `${status} Member`;

    createIcons();
}

function fillListingRecipient(user, userData = {}) {
    const name = userData.name || user?.displayName || user?.email?.split('@')[0] || '';
    if (el.listingRecipient) {
        el.listingRecipient.value = name;
    }
}

function hideVerifyEmailState() {
    el.verifyEmailPanel?.classList.add('hidden');
    el.authForm?.classList.remove('hidden');
    if (el.verifyEmailAddress) {
        el.verifyEmailAddress.innerText = 'student@scc.edu.ph';
    }
}

function showVerifyEmailState(email) {
    pendingVerificationEmail = safeText(email).trim();
    el.authForm?.classList.add('hidden');
    el.verifyEmailPanel?.classList.remove('hidden');
    if (el.verifyEmailAddress) {
        el.verifyEmailAddress.innerText = pendingVerificationEmail || 'your email address';
    }
    if (el.authTitle) el.authTitle.innerText = 'Check Your Inbox';
    if (el.authSubtitle) el.authSubtitle.innerText = 'Verify your email first, then return to login to enter SCC Market';
    createIcons();
}

function toggleAuthMode(mode) {
    authMode = mode;
    const isLogin = mode === 'login';
    hideVerifyEmailState();

    el.regFields?.classList.toggle('hidden', isLogin);
    el.confirmPassField?.classList.toggle('hidden', isLogin);

    if (el.tabLogin) {
        el.tabLogin.className = `flex-1 py-3 rounded-xl text-xs font-bold transition-all ${isLogin ? 'bg-white shadow-sm text-primary' : 'text-slate-400'}`;
    }
    if (el.tabRegister) {
        el.tabRegister.className = `flex-1 py-3 rounded-xl text-xs font-bold transition-all ${isLogin ? 'text-slate-400' : 'bg-white shadow-sm text-primary'}`;
    }
    if (el.authTitle) el.authTitle.innerText = isLogin ? 'Welcome Back' : 'Create Account';
    if (el.authSubtitle) el.authSubtitle.innerText = isLogin ? 'Sign in to start shopping at SCC Market' : 'Register to join the SCC Market community';
    if (el.authSubmitBtn) el.authSubmitBtn.innerText = isLogin ? 'Sign In' : 'Create Account';
    if (el.authIcon) el.authIcon.setAttribute('data-lucide', isLogin ? 'lock' : 'user-plus');

    createIcons();
}

async function initMarketplace() {
    if (!el.marketFeed) return;

    el.marketFeed.innerHTML = '<div class="col-span-full py-20 text-center text-gray-400 animate-pulse uppercase font-black tracking-widest">Scanning Campus Collections...</div>';

    try {
        const [nestedSnapshot, topLevelSnapshot, pendingSnapshot] = await Promise.all([
            db.collectionGroup('listings').get(),
            db.collection('products').get(),
            db.collection('products_pending').get()
        ]);

        const marketplaceMap = new Map();

        nestedSnapshot.forEach((docSnap) => {
            const normalizedItem = normalizeMarketplaceItem(docSnap.data(), docSnap.id, 'marketplace');
            marketplaceMap.set(normalizedItem.listingId || normalizedItem.id, normalizedItem);
        });

        topLevelSnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const normalizedItem = normalizeMarketplaceItem(data, docSnap.id, 'department');
            marketplaceMap.set(`product_${normalizedItem.id}`, {
                id: docSnap.id,
                ...normalizedItem,
                sourceType: 'department',
                displayVendor: normalizedItem.displayVendor || 'General'
            });
        });

        pendingSnapshot.forEach((docSnap) => {
            const normalizedItem = normalizeMarketplaceItem(docSnap.data(), docSnap.id, 'marketplace');
            const mapKey = normalizedItem.listingId || normalizedItem.id;
            if (!marketplaceMap.has(mapKey)) {
                marketplaceMap.set(mapKey, normalizedItem);
            }
        });

        allItemsData = Array.from(marketplaceMap.values());
        allItemsData = allItemsData.filter(isMarketplaceVisibleItem);
        allItemsData.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        marketplaceInitialized = true;
        updateDepartmentCounts();
        applyFilters();
    } catch (error) {
        console.error('Marketplace Load Error:', error);
        el.marketFeed.innerHTML = `<div class="col-span-full py-20 text-center text-red-500 font-bold">Error: ${safeText(error.message, 'Failed to load marketplace.')}</div>`;
    }
}

function updateDepartmentCounts() {
    const modeItems = getBrowseModeItems();
    if (el.totalCountBadge) el.totalCountBadge.innerText = modeItems.length;

    document.querySelectorAll('.dept-count').forEach((badge) => {
        const deptName = badge.getAttribute('data-dept');
        const count = modeItems.filter((item) => {
            const departmentTag = getDepartmentTagValue(item);
            return item.Category === deptName || item.displayVendor === deptName || departmentTag === deptName;
        }).length;
        badge.innerText = count;
    });
}

function applyFilters() {
    const searchVal = getCurrentSearchValue();
    const minPrice = Number(el.minPrice?.value || 0);
    const maxPrice = Number(el.maxPrice?.value || 0);

    updateBrowseModeButtons();
    updateDepartmentCounts();

    const filtered = getBrowseModeItems().filter((item) => {
        const productName = safeText(item.Product).toLowerCase();
        const vendorName = safeText(item.displayVendor).toLowerCase();
        const price = Number(item.Price || 0);
        const departmentTag = getDepartmentTagValue(item);

        const matchesSearch = !searchVal || productName.includes(searchVal) || vendorName.includes(searchVal);
        const matchesDept = activeCategory === 'all' || item.Category === activeCategory || item.displayVendor === activeCategory || departmentTag === activeCategory;
        const matchesMin = !minPrice || price >= minPrice;
        const matchesMax = !maxPrice || price <= maxPrice;

        return matchesSearch && matchesDept && matchesMin && matchesMax && isAvailabilityMatch(item);
    });

    renderMarketplace(filtered);
}

function buildCardButton(iconName, title) {
    const button = document.createElement('button');
    button.className = 'w-11 h-11 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all shadow-sm';
    button.setAttribute('aria-label', title);
    button.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4"></i>`;
    return button;
}

function renderMarketplace(items) {
    if (!el.marketFeed) return;

    el.marketFeed.innerHTML = '';
    if (!items.length) {
        el.marketFeed.innerHTML = '<div class="col-span-full py-20 text-center text-gray-400 italic uppercase font-bold tracking-widest opacity-50">Empty Stall... No items found</div>';
        createIcons();
        return;
    }

    items.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'product-card bg-white rounded-[2.2rem] overflow-hidden border border-white shadow-[0_18px_45px_rgba(15,23,42,0.06)] hover:shadow-[0_26px_60px_rgba(15,23,42,0.12)] cursor-pointer group';
        card.addEventListener('click', () => openProductView(item));

        const mediaWrap = document.createElement('div');
        mediaWrap.className = 'relative p-4';

        const media = document.createElement('div');
        media.className = 'aspect-[1/1] bg-[linear-gradient(145deg,_#f8f4ef_0%,_#ffffff_100%)] rounded-[1.7rem] overflow-hidden';

        const image = document.createElement('img');
        image.src = getSafeImageUrl(item.Image);
        image.className = 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-500';
        image.alt = safeText(item.Product, 'Marketplace product');
        image.addEventListener('error', () => {
            image.src = 'https://placehold.co/400';
        });
        media.appendChild(image);
        mediaWrap.appendChild(media);

        const pickupPill = document.createElement('div');
        pickupPill.className = 'absolute top-7 left-7 px-3 py-1 rounded-full bg-white/90 text-[10px] font-black uppercase tracking-[0.18em] text-primary shadow-sm';
        pickupPill.innerText = isDepartmentSourceItem(item) ? 'Department Checkout' : 'Campus Pick-up';
        mediaWrap.appendChild(pickupPill);

        const body = document.createElement('div');
        body.className = 'px-5 pb-5';

        const topRow = document.createElement('div');
        topRow.className = 'flex items-center justify-between gap-3 mb-3';

        const vendor = document.createElement('p');
        vendor.className = 'text-[10px] font-black text-primary uppercase tracking-[0.24em]';
        vendor.innerText = safeText(item.displayVendor, 'Department Item');

        const favButton = buildCardButton('heart', 'Save to favorites');
        favButton.addEventListener('click', async (event) => {
            event.stopPropagation();
            await toggleFavorite(item);
        });

        topRow.append(vendor, favButton);

        const title = document.createElement('h3');
        title.className = 'font-black text-lg tracking-[-0.03em] text-slate-900 line-clamp-2';
        title.innerText = safeText(item.Product, 'Unnamed Item');

        const blurb = document.createElement('p');
        blurb.className = 'text-sm text-slate-500 leading-relaxed mt-2 line-clamp-2';
        blurb.innerText = safeText(item.Description, 'A curated campus listing designed for quick browsing and confident pickup decisions.');

        const footer = document.createElement('div');
        footer.className = 'flex items-end justify-between gap-4 mt-5';

        const priceBlock = document.createElement('div');

        const priceLabel = document.createElement('p');
        priceLabel.className = 'text-[10px] uppercase tracking-[0.2em] text-slate-400 font-black mb-1';
        priceLabel.innerText = 'Price';
        const price = document.createElement('span');
        price.className = 'font-black text-2xl tracking-[-0.04em] text-slate-900';
        price.innerText = peso(item.Price);
        priceBlock.append(priceLabel, price);

        const statusBlock = document.createElement('div');
        statusBlock.className = 'text-right';

        const statusLabel = document.createElement('p');
        statusLabel.className = 'text-[10px] uppercase tracking-[0.2em] text-slate-400 font-black mb-1';
        statusLabel.innerText = 'Status';

        const status = document.createElement('span');
        status.className = 'text-[11px] font-black uppercase tracking-[0.18em] text-primary';
        status.innerText = getAvailabilityLabel(item);

        statusBlock.append(statusLabel, status);
        footer.append(priceBlock, statusBlock);
        body.append(topRow, title, blurb, footer);
        card.append(mediaWrap, body);
        el.marketFeed.appendChild(card);
    });

    createIcons();
}

async function updateFavoriteCount(uid) {
    if (!uid) return;

    try {
        const snapshot = await db.collection('user-favorites').doc(uid).collection('favorites').get();
        const total = snapshot.size;
        if (el.favoriteCount) el.favoriteCount.innerText = total;
        if (el.fullViewFavCount) el.fullViewFavCount.innerText = total;
    } catch (error) {
        console.error('Count Update Error:', error);
    }
}

async function isFavorite(itemId) {
    const user = auth.currentUser;
    if (!user || !itemId) return false;

    const docSnap = await db.collection('user-favorites').doc(user.uid).collection('favorites').doc(itemId).get();
    return docSnap.exists;
}

async function openProductView(item) {
    if (!el.fullProductView) return;
    const resolvedItem = await hydrateProductFromSource(item);
    currentProduct = resolvedItem;
    syncCachedMarketplaceItem(resolvedItem);

    const ownerName = safeText(resolvedItem.Recipient || resolvedItem.displayVendor, 'Department Item');
    const isDepartmentItem = isDepartmentSourceItem(resolvedItem);
    const availability = getAvailabilityLabel(resolvedItem);
    const rating = getRatingData(resolvedItem);
    const itemCondition = safeText(resolvedItem.condition || resolvedItem.Condition, 'Good');
    const fulfillment = isDepartmentItem
        ? safeText(resolvedItem.fulfillment || resolvedItem.fulfillmentType || resolvedItem.deliveryType, 'Campus Checkout')
        : safeText(resolvedItem.fulfillment || resolvedItem.fulfillmentType || resolvedItem.deliveryType, 'Meet-up');
    const category = safeText(resolvedItem.Category, 'Campus Item');
    const galleryImages = Array.isArray(resolvedItem.Images) && resolvedItem.Images.length
        ? resolvedItem.Images
        : [resolvedItem.Image].filter(Boolean);

    renderProductGallery(galleryImages);
    if (el.fullViewTitle) el.fullViewTitle.innerText = safeText(resolvedItem.Product, 'Unnamed Item');
    if (el.fullViewPrice) el.fullViewPrice.innerText = peso(resolvedItem.Price);
    if (el.fullViewDescription) el.fullViewDescription.innerText = safeText(resolvedItem.Description, 'No description provided.');
    if (el.fullViewVendorTag) el.fullViewVendorTag.innerText = safeText(resolvedItem.Category, 'Department Item');
    if (el.fullViewVendorName) el.fullViewVendorName.innerText = ownerName;
    if (el.fullViewVendorIcon) el.fullViewVendorIcon.innerText = ownerName.charAt(0).toUpperCase();
    if (el.fullViewVendorMeta) el.fullViewVendorMeta.innerText = isDepartmentItem
        ? 'Department Checkout'
        : (resolvedItem.verified ? 'Verified Seller' : 'Campus Seller');
    if (el.fullViewAvailability) el.fullViewAvailability.innerText = availability;
    if (el.fullViewRatingValue) el.fullViewRatingValue.innerText = rating.average.toFixed(1);
    if (el.fullViewRatingCount) el.fullViewRatingCount.innerText = `${rating.count} review${rating.count === 1 ? '' : 's'}`;
    if (el.fullViewCondition) el.fullViewCondition.innerText = itemCondition;
    if (el.fullViewFulfillment) el.fullViewFulfillment.innerText = fulfillment;
    if (el.fullViewCategoryChip) el.fullViewCategoryChip.innerText = category;
    if (el.fullViewDetailDepartment) el.fullViewDetailDepartment.innerText = safeText(resolvedItem.Category, 'Campus Office');
    if (el.fullViewDetailSeller) el.fullViewDetailSeller.innerText = ownerName;
    if (el.fullViewDetailType) el.fullViewDetailType.innerText = safeText(resolvedItem.itemType || resolvedItem.type, 'Physical Item');
    if (el.fullViewDetailStock) el.fullViewDetailStock.innerText = isDepartmentItem
        ? 'Structured checkout and pickup confirmation'
        : (availability === 'Pre-order' ? 'Ships after confirmation' : 'Available for pickup');
    if (el.buyNowBtn) el.buyNowBtn.innerText = isDepartmentItem ? 'Checkout Now' : 'Buy Now';
    if (el.fullViewMsgBtn) {
        el.fullViewMsgBtn.classList.toggle('hidden', isDepartmentItem);
    }
    if (el.fullViewVendorName) {
        el.fullViewVendorName.classList.toggle('cursor-pointer', !isDepartmentItem);
        el.fullViewVendorName.classList.toggle('hover:text-primary', !isDepartmentItem);
    }
    if (el.fullViewVendorIcon) {
        el.fullViewVendorIcon.classList.toggle('cursor-pointer', !isDepartmentItem);
    }
    renderRatingStars(rating.average);
    renderReviewBreakdown(resolvedItem);

    if (el.fullViewFavBtn) {
        el.fullViewFavBtn.className = 'flex-1 bg-white border-2 border-slate-100 text-slate-400 py-5 rounded-2xl font-black hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all flex items-center justify-center gap-3 group';
        el.fullViewFavBtn.innerHTML = '<i data-lucide="heart" class="w-5 h-5"></i><span>Save to Favorites</span>';

        if (await isFavorite(resolvedItem.id)) {
            el.fullViewFavBtn.classList.add('text-red-500', 'bg-red-50', 'border-red-100');
            el.fullViewFavBtn.querySelector('span').innerText = 'Saved to Lounge';
        }
    }

    el.fullProductView.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    createIcons();
    await loadProductReviews(safeText(resolvedItem.listingId || resolvedItem.id || resolvedItem.productId));
    updateMarketplaceRoute({
        view: 'product',
        product: safeText(resolvedItem.listingId || resolvedItem.id || resolvedItem.productId)
    }, ['chat']);
}

function renderSellerStorefrontListings(items) {
    if (!el.sellerStorefrontListings) return;

    el.sellerStorefrontListings.innerHTML = '';
    if (el.sellerStorefrontCount) {
        el.sellerStorefrontCount.innerText = `${items.length} active listing${items.length === 1 ? '' : 's'}`;
    }

    if (!items.length) {
        el.sellerStorefrontListings.innerHTML = '<div class="rounded-[2rem] bg-white border border-slate-100 p-8 text-center text-slate-400 sm:col-span-2"><i data-lucide="store" class="w-10 h-10 mx-auto mb-3"></i><p class="text-sm font-black uppercase tracking-[0.18em]">No active seller listings found</p><p class="text-sm mt-2">This storefront does not have visible marketplace items right now.</p></div>';
        createIcons();
        return;
    }

    items.forEach((item) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'text-left rounded-[2rem] bg-white border border-slate-100 p-4 shadow-sm hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 transition-all';
        card.innerHTML = `
            <div class="aspect-[1/1] rounded-[1.5rem] overflow-hidden bg-slate-50 mb-4">
                <img src="${safeText(item.Image || item.Images?.[0], 'https://placehold.co/400')}" class="w-full h-full object-cover" alt="Seller listing">
            </div>
            <p class="text-[10px] font-black text-primary uppercase tracking-[0.24em] mb-2">${safeText(item.Category, 'Marketplace')}</p>
            <h4 class="text-lg font-black tracking-[-0.03em] text-slate-900 line-clamp-2">${safeText(item.Product, 'Unnamed Item')}</h4>
            <p class="text-sm text-slate-500 leading-relaxed mt-2 line-clamp-2">${safeText(item.Description, 'No description provided.')}</p>
            <div class="flex items-end justify-between gap-3 mt-4">
                <span class="text-2xl font-black tracking-[-0.04em] text-slate-900">${peso(item.Price)}</span>
                <span class="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">${getAvailabilityLabel(item)}</span>
            </div>
        `;
        card.addEventListener('click', () => {
            closeSellerStorefront();
            openProductView(item);
        });
        el.sellerStorefrontListings.appendChild(card);
    });
}

async function openSellerStorefront(item = currentProduct) {
    if (!item || isDepartmentSourceItem(item)) return;

    const sellerId = getSellerIdFromItem(item);
    if (!sellerId) {
        alert('Seller information is missing for this item.');
        return;
    }

    currentSellerStorefront = { sellerId, item };
    el.sellerStorefrontOverlay?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (el.sellerStorefrontListings) {
        el.sellerStorefrontListings.innerHTML = '<div class="rounded-[2rem] bg-white border border-slate-100 p-8 text-center text-slate-400 sm:col-span-2"><div class="animate-pulse text-sm font-black uppercase tracking-[0.18em]">Loading seller storefront...</div></div>';
    }

    try {
        const [userDoc, pendingSnapshot, publicSnapshot] = await Promise.all([
            db.collection('users').doc(sellerId).get(),
            db.collection('products_pending').where('sellerId', '==', sellerId).get(),
            db.collection('products').where('sellerId', '==', sellerId).get()
        ]);

        const sellerData = userDoc.data() || {};
        const sellerName = safeText(sellerData.name, safeText(item.Recipient || item.displayVendor, 'Marketplace Seller'));
        const sellerEmail = safeText(sellerData.email, 'No seller email on file');
        const sellerRole = sellerData.verified ? 'Verified Seller' : 'Campus Seller';
        const sellerAvatar = sellerData.profileImage || sellerData.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(sellerName)}&background=852221&color=fff&bold=true`;
        const listingsMap = new Map();

        pendingSnapshot.docs.forEach((docSnap) => {
            listingsMap.set(docSnap.id, { id: docSnap.id, ...docSnap.data(), sourceType: 'marketplace' });
        });
        publicSnapshot.docs.forEach((docSnap) => {
            listingsMap.set(docSnap.id, { id: docSnap.id, ...docSnap.data(), sourceType: 'marketplace' });
        });

        const visibleListings = Array.from(listingsMap.values())
            .filter(isSellerListingVisible)
            .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

        if (el.sellerStorefrontName) el.sellerStorefrontName.innerText = sellerName;
        if (el.sellerStorefrontMeta) el.sellerStorefrontMeta.innerText = `${sellerRole} with active marketplace listings available for campus pickup and direct buyer chat.`;
        if (el.sellerStorefrontAvatar) el.sellerStorefrontAvatar.src = sellerAvatar;
        if (el.sellerStorefrontRole) el.sellerStorefrontRole.innerText = safeText(sellerData.userType || sellerData.role, sellerRole);
        if (el.sellerStorefrontEmail) el.sellerStorefrontEmail.innerText = sellerEmail;

        renderSellerStorefrontListings(visibleListings);
        createIcons();
    } catch (error) {
        console.error('Seller storefront load error:', error);
        if (el.sellerStorefrontListings) {
            el.sellerStorefrontListings.innerHTML = '<div class="rounded-[2rem] bg-white border border-slate-100 p-8 text-center text-red-500 sm:col-span-2"><p class="text-sm font-black uppercase tracking-[0.18em]">Failed to load seller storefront</p><p class="text-sm mt-2">Check Firestore rules for users, products_pending, and products.</p></div>';
        }
    }
}

function closeSellerStorefront() {
    el.sellerStorefrontOverlay?.classList.add('hidden');
    document.body.style.overflow = el.fullProductView?.classList.contains('hidden') ? 'auto' : 'hidden';
    currentSellerStorefront = null;
}

function closeProductView() {
    el.fullProductView?.classList.add('hidden');
    el.departmentCheckoutOverlay?.classList.add('hidden');
    el.reviewModalOverlay?.classList.add('hidden');
    resetDepartmentCheckoutForm();
    currentReviewContext = null;
    document.body.style.overflow = 'auto';
    if (getRouteView() === 'product') {
        updateMarketplaceRoute({ view: null, product: null }, ['chat']);
    }
}

function openAddListingView() {
    if (!auth.currentUser) {
        alert('Please sign in first before creating a listing.');
        return;
    }

    setListingFormMode(editingListingContext ? 'edit' : 'create');
    fillListingRecipient(auth.currentUser, currentUserProfile);
    el.addListingOverlay?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    createIcons();
    updateMarketplaceRoute({ view: 'add-listing' });
}

function closeAddListingView() {
    el.addListingOverlay?.classList.add('hidden');
    document.body.style.overflow = 'auto';
    if (getRouteView() === 'add-listing') {
        updateMarketplaceRoute({ view: null });
    }
}

function setListingFormMode(mode) {
    const isEdit = mode === 'edit';
    if (el.addListingModeLabel) {
        el.addListingModeLabel.innerText = isEdit ? 'Edit Listing' : 'Create Listing';
    }
    if (el.addListingTitle) {
        el.addListingTitle.innerText = isEdit ? 'Update your product' : 'Add a new product';
    }
    if (el.submitListingBtn) {
        el.submitListingBtn.innerText = isEdit ? 'Update Listing' : 'Publish Listing';
    }
}

async function openMyListingsView() {
    const user = auth.currentUser;
    if (!user) {
        alert('Please sign in first before viewing your listings.');
        return;
    }

    el.myListingsOverlay?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (el.myListingsContainer) {
        el.myListingsContainer.innerHTML = '<div class="rounded-[2rem] bg-white border border-slate-100 p-8 text-center text-slate-400"><div class="animate-pulse text-sm font-black uppercase tracking-[0.18em]">Loading your listings...</div></div>';
    }
    await loadMyListings();
    createIcons();
    updateMarketplaceRoute({ view: 'my-listings' });
}

function closeMyListingsView() {
    el.myListingsOverlay?.classList.add('hidden');
    document.body.style.overflow = 'auto';
    if (getRouteView() === 'my-listings') {
        updateMarketplaceRoute({ view: null });
    }
}

function updateListingPricePreview() {
    const value = Number(el.listingPrice?.value || 0);
    if (el.listingPricePreview) {
        el.listingPricePreview.innerText = `Formatted price: ${peso(value)}`;
    }
}

function updateListingCategoryFields() {
    const category = safeText(el.listingCategory?.value);
    const shouldShowSizes = category === 'School Uniform and Clothings' || category === 'Sports & PE';
    el.listingSizeStockSection?.classList.toggle('hidden', !shouldShowSizes);
}

function updateListingDepartmentIndicator() {
    const department = safeText(el.listingDepartmentTag?.value);
    if (!el.listingDepartmentIndicator || !el.listingDepartmentIndicatorText) return;

    const hasDepartment = Boolean(department);
    el.listingDepartmentIndicator.classList.toggle('hidden', !hasDepartment);
    el.listingDepartmentIndicatorText.innerText = department;
}

function getSelectedListingCondition() {
    const selected = document.querySelector('.listing-condition-input:checked');
    return selected ? selected.value : '';
}

function getListingSizeStocks() {
    return {
        small: Number(el.listingStockSmall?.value || 0),
        medium: Number(el.listingStockMedium?.value || 0),
        large: Number(el.listingStockLarge?.value || 0),
        xl: Number(el.listingStockXl?.value || 0)
    };
}

function resetListingImageSlot(slot) {
    const image = document.getElementById(`listing-image-preview-${slot}`);
    const placeholder = document.getElementById(`listing-image-placeholder-${slot}`);
    const input = document.getElementById(`listing-image-${slot}`);

    if (input) input.value = '';
    if (image) {
        image.classList.add('hidden');
        image.removeAttribute('src');
    }
    if (placeholder) {
        placeholder.classList.remove('hidden');
    }
}

function resetAddListingForm() {
    editingListingContext = null;
    setListingFormMode('create');
    el.addListingForm?.reset();
    fillListingRecipient(auth.currentUser, currentUserProfile);
    updateListingPricePreview();
    updateListingCategoryFields();
    updateListingDepartmentIndicator();

    document.querySelectorAll('.listing-condition-input').forEach((input) => {
        input.checked = false;
        input.closest('.condition-option')?.classList.remove('border-primary', 'bg-primary/5', 'shadow-sm', 'ring-2', 'ring-primary/10');
    });

    [1, 2, 3].forEach(resetListingImageSlot);
}

function setListingImagePreviewFromUrl(slot, url) {
    const image = document.getElementById(`listing-image-preview-${slot}`);
    const placeholder = document.getElementById(`listing-image-placeholder-${slot}`);
    if (!image || !placeholder) return;

    if (!url) {
        image.classList.add('hidden');
        image.removeAttribute('src');
        placeholder.classList.remove('hidden');
        return;
    }

    image.src = url;
    image.classList.remove('hidden');
    placeholder.classList.add('hidden');
}

function populateListingCondition(conditionValue) {
    document.querySelectorAll('.listing-condition-input').forEach((input) => {
        const isMatch = input.value === conditionValue;
        input.checked = isMatch;
        input.closest('.condition-option')?.classList.toggle('border-primary', isMatch);
        input.closest('.condition-option')?.classList.toggle('bg-primary/5', isMatch);
        input.closest('.condition-option')?.classList.toggle('shadow-sm', isMatch);
        input.closest('.condition-option')?.classList.toggle('ring-2', isMatch);
        input.closest('.condition-option')?.classList.toggle('ring-primary/10', isMatch);
    });
}

function populateListingForm(item) {
    resetAddListingForm();
    editingListingContext = {
        listingId: item.listingId || item.id,
        createdAt: item.createdAt || null,
        existingImages: Array.isArray(item.Images) ? item.Images.filter(Boolean) : [item.Image].filter(Boolean)
    };
    setListingFormMode('edit');

    if (el.listingProductName) el.listingProductName.value = safeText(item.Product);
    if (el.listingPrice) el.listingPrice.value = Number(item.Price || 0) || '';
    if (el.listingCategory) el.listingCategory.value = safeText(item.Category);
    if (el.listingDepartmentTag) el.listingDepartmentTag.value = safeText(item.DepartmentTag || item.departmentTag || item.department);
    if (el.listingRecipient) el.listingRecipient.value = safeText(item.Recipient, currentUserProfile.name || auth.currentUser?.email?.split('@')[0] || '');
    if (el.listingDescription) el.listingDescription.value = safeText(item.Description);

    updateListingPricePreview();
    updateListingCategoryFields();
    updateListingDepartmentIndicator();
    populateListingCondition(safeText(item.Condition || item.condition));

    const sizeStocks = item.sizeStocks || {};
    if (el.listingStockSmall) el.listingStockSmall.value = Number(sizeStocks.small || 0) || '';
    if (el.listingStockMedium) el.listingStockMedium.value = Number(sizeStocks.medium || 0) || '';
    if (el.listingStockLarge) el.listingStockLarge.value = Number(sizeStocks.large || 0) || '';
    if (el.listingStockXl) el.listingStockXl.value = Number(sizeStocks.xl || 0) || '';

    const previewImages = editingListingContext.existingImages;
    [1, 2, 3].forEach((slot) => {
        setListingImagePreviewFromUrl(slot, previewImages[slot - 1] || '');
    });
}

function getOwnershipLabel(item, uid) {
    const isOwned = item.sellerId === uid || item.ownerId === uid || item.uid === uid;
    return isOwned ? 'Owner verified' : 'Owner mismatch';
}

function getFilteredMyListings() {
    if (myListingsState.filter === 'all') return myListingsState.items;
    return myListingsState.items.filter((item) => normalizeListingStatus(item).toLowerCase() === myListingsState.filter);
}

function updateMyListingsFilterButtons() {
    el.myListingsFilterButtons?.forEach((button) => {
        const isActive = button.getAttribute('data-filter') === myListingsState.filter;
        button.className = `my-listings-filter-btn px-4 py-3 rounded-[1.1rem] text-[10px] font-black uppercase tracking-[0.18em] transition-all ${isActive ? 'bg-primary text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'}`;
    });
}

function rerenderMyListings() {
    renderMyListings(getFilteredMyListings(), auth.currentUser?.uid || '');
    updateMyListingsFilterButtons();
}

function getStatusTone(status) {
    const normalized = safeText(status, 'Pending').toLowerCase();
    if (normalized.includes('active') || normalized.includes('approved')) {
        return 'bg-primary/10 text-primary';
    }
    if (normalized.includes('reject') || normalized.includes('declin')) {
        return 'bg-red-50 text-red-500';
    }
    return 'bg-amber-50 text-amber-700';
}

function renderMyListings(items, uid) {
    if (!el.myListingsContainer) return;

    el.myListingsContainer.innerHTML = '';
    if (el.myListingsCount) {
        el.myListingsCount.innerText = `${items.length} listing${items.length === 1 ? '' : 's'}`;
    }

    if (!items.length) {
        const emptyLabel = myListingsState.filter === 'all'
            ? 'No listings found yet'
            : `No ${myListingsState.filter} listings`;
        const emptyDetail = myListingsState.filter === 'all'
            ? 'Your new listings will appear here once saved.'
            : 'Try another status filter or update one of your listings.';
        el.myListingsContainer.innerHTML = `<div class="rounded-[2rem] bg-white border border-slate-100 p-8 text-center text-slate-400"><i data-lucide="package-search" class="w-10 h-10 mx-auto mb-3"></i><p class="text-sm font-black uppercase tracking-[0.18em]">${emptyLabel}</p><p class="text-sm mt-2">${emptyDetail}</p></div>`;
        createIcons();
        return;
    }

    items.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'rounded-[2rem] bg-white border border-slate-100 p-5 shadow-sm';

        const normalizedStatus = normalizeListingStatus(item);
        const statusTone = getStatusTone(normalizedStatus);
        const ownershipLabel = getOwnershipLabel(item, uid);
        const isArchived = normalizedStatus === 'Archived';

        card.innerHTML = `
            <div class="flex gap-5 items-start">
                <div class="w-28 h-28 rounded-[1.5rem] bg-slate-50 overflow-hidden flex-shrink-0 border border-slate-100">
                    <img src="${safeText(item.Image, 'https://via.placeholder.com/300')}" class="w-full h-full object-cover" alt="Listing preview">
                </div>
                <div class="flex-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-2 mb-3">
                        <span class="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.18em] ${statusTone}">${normalizedStatus}</span>
                        <span class="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-[0.18em]">${safeText(item.Category, 'Uncategorized')}</span>
                        <span class="px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-500 text-[10px] font-black uppercase tracking-[0.18em]">${ownershipLabel}</span>
                    </div>
                    <h4 class="text-xl font-black tracking-[-0.03em] text-slate-900">${safeText(item.Product, 'Unnamed Item')}</h4>
                    <p class="text-sm text-slate-500 leading-relaxed mt-2 line-clamp-2">${safeText(item.Description, 'No description added yet.')}</p>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
                        <div>
                            <p class="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-black">Price</p>
                            <p class="text-sm font-black text-slate-900 mt-1">${peso(item.Price)}</p>
                        </div>
                        <div>
                            <p class="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-black">Recipient</p>
                            <p class="text-sm font-black text-slate-900 mt-1">${safeText(item.Recipient, 'Unknown')}</p>
                        </div>
                        <div>
                            <p class="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-black">Department</p>
                            <p class="text-sm font-black text-slate-900 mt-1">${safeText(item.DepartmentTag || item.departmentTag || item.department, 'None')}</p>
                        </div>
                        <div>
                            <p class="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-black">Condition</p>
                            <p class="text-sm font-black text-slate-900 mt-1">${safeText(item.Condition || item.condition, 'Not set')}</p>
                        </div>
                    </div>
                    <div class="flex justify-end gap-3 mt-5">
                        <button class="edit-listing-btn px-4 py-3 rounded-[1.1rem] bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-[0.18em] hover:bg-slate-100 transition-all" data-listing-id="${safeText(item.listingId || item.id)}">Edit Listing</button>
                        <button class="archive-listing-btn px-4 py-3 rounded-[1.1rem] ${isArchived ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100' : 'bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100'} text-[10px] font-black uppercase tracking-[0.18em] transition-all" data-listing-id="${safeText(item.listingId || item.id)}" data-next-status="${isArchived ? 'active' : 'archived'}">${isArchived ? 'Restore' : 'Archive'}</button>
                        <button class="delete-listing-btn px-4 py-3 rounded-[1.1rem] bg-red-50 border border-red-200 text-red-600 text-[10px] font-black uppercase tracking-[0.18em] hover:bg-red-100 transition-all" data-listing-id="${safeText(item.listingId || item.id)}">Delete</button>
                    </div>
                </div>
            </div>
        `;

        el.myListingsContainer.appendChild(card);
    });

    el.myListingsContainer.querySelectorAll('.edit-listing-btn').forEach((button) => {
        button.addEventListener('click', () => {
            const listingId = button.getAttribute('data-listing-id');
            const selectedItem = items.find((item) => safeText(item.listingId || item.id) === listingId);
            if (!selectedItem) return;

            closeMyListingsView();
            populateListingForm(selectedItem);
            openAddListingView();
        });
    });

    el.myListingsContainer.querySelectorAll('.archive-listing-btn').forEach((button) => {
        button.addEventListener('click', async () => {
            const listingId = button.getAttribute('data-listing-id');
            const nextStatus = button.getAttribute('data-next-status');
            const selectedItem = myListingsState.items.find((item) => safeText(item.listingId || item.id) === listingId);
            if (!selectedItem) return;
            await handleListingArchiveToggle(selectedItem, nextStatus);
        });
    });

    el.myListingsContainer.querySelectorAll('.delete-listing-btn').forEach((button) => {
        button.addEventListener('click', async () => {
            const listingId = button.getAttribute('data-listing-id');
            const selectedItem = myListingsState.items.find((item) => safeText(item.listingId || item.id) === listingId);
            if (!selectedItem) return;
            await handleListingDelete(selectedItem);
        });
    });

    createIcons();
}

async function loadMyListings() {
    const user = auth.currentUser;
    if (!user || !el.myListingsContainer) return;

    try {
        const [pendingSnapshot, publicSnapshot] = await Promise.all([
            db.collection('products_pending').where('sellerId', '==', user.uid).get(),
            db.collection('products').where('sellerId', '==', user.uid).get()
        ]);
        const listingMap = new Map();

        pendingSnapshot.docs.forEach((docSnap) => {
            listingMap.set(docSnap.id, { id: docSnap.id, ...docSnap.data() });
        });
        publicSnapshot.docs.forEach((docSnap) => {
            if (!listingMap.has(docSnap.id)) {
                listingMap.set(docSnap.id, { id: docSnap.id, ...docSnap.data() });
            }
        });

        myListingsState.items = Array.from(listingMap.values())
            .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        rerenderMyListings();
    } catch (error) {
        console.error('My listings load error:', error);
        el.myListingsContainer.innerHTML = '<div class="rounded-[2rem] bg-white border border-slate-100 p-8 text-center text-red-500"><p class="text-sm font-black uppercase tracking-[0.18em]">Failed to load your listings</p><p class="text-sm mt-2">Check Firestore rules or listing paths.</p></div>';
    }
}

async function syncListingStatusAcrossCollections(userId, listingId, statusValue) {
    const approvalStatus = statusValue === 'Archived' ? 'Archived' : 'Pending';
    const payload = {
        status: statusValue,
        approvalStatus,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    const publicProductRef = db.collection('products').doc(listingId);
    const publicProductSnap = await publicProductRef.get();

    await Promise.all([
        db.collection('products_pending').doc(listingId).set(payload, { merge: true }),
        publicProductSnap.exists ? publicProductRef.set(payload, { merge: true }) : Promise.resolve()
    ]);
}

async function handleListingArchiveToggle(item, nextStatus) {
    const user = auth.currentUser;
    const listingId = safeText(item.listingId || item.id);
    if (!user || !listingId) return;

    const isArchiving = nextStatus === 'archived';
    const confirmed = window.confirm(isArchiving
        ? 'Archive this listing? It will be hidden from the marketplace until you restore it.'
        : 'Restore this listing? It will become visible again based on its current review state.');
    if (!confirmed) return;

    try {
        await syncListingStatusAcrossCollections(user.uid, listingId, isArchiving ? 'Archived' : 'Pending');
        myListingsState.items = myListingsState.items.map((entry) => {
            if (safeText(entry.listingId || entry.id) !== listingId) return entry;
            return {
                ...entry,
                status: isArchiving ? 'Archived' : 'Pending',
                approvalStatus: isArchiving ? 'Archived' : 'Pending',
                updatedAt: firebase.firestore.Timestamp.now()
            };
        });
        rerenderMyListings();
        await initMarketplace();
        alert(isArchiving ? 'Listing archived.' : 'Listing restored and moved back to pending review.');
    } catch (error) {
        console.error('Archive listing error:', error);
        alert(safeText(error.message, 'Failed to update listing status.'));
    }
}

async function handleListingDelete(item) {
    const user = auth.currentUser;
    const listingId = safeText(item.listingId || item.id);
    if (!user || !listingId) return;

    const confirmed = window.confirm('Delete this listing permanently? This will remove its pending copy and any matching public product record.');
    if (!confirmed) return;

    try {
        await Promise.all([
            db.collection('products_pending').doc(listingId).delete(),
            db.collection('products').doc(listingId).delete()
        ]);
        myListingsState.items = myListingsState.items.filter((entry) => safeText(entry.listingId || entry.id) !== listingId);
        rerenderMyListings();
        await initMarketplace();
        if (editingListingContext?.listingId === listingId) {
            resetAddListingForm();
        }
        alert('Listing deleted.');
    } catch (error) {
        console.error('Delete listing error:', error);
        alert(safeText(error.message, 'Failed to delete listing.'));
    }
}

async function uploadListingImages() {
    const inputs = Array.from(document.querySelectorAll('.listing-image-input'));
    const existingImages = editingListingContext?.existingImages || [];
    const uploadedUrls = [];
    for (let index = 0; index < inputs.length; index += 1) {
        const file = inputs[index].files?.[0] || null;
        if (file) {
            const url = await uploadToCloudinary(file);
            uploadedUrls.push(url);
        } else if (existingImages[index]) {
            uploadedUrls.push(existingImages[index]);
        }
    }

    if (!uploadedUrls.length) {
        throw new Error('Please upload at least one product image.');
    }

    return uploadedUrls;
}

function buildListingPayload(user, imageUrls) {
    const category = safeText(el.listingCategory?.value);
    const departmentTag = safeText(el.listingDepartmentTag?.value);
    const condition = getSelectedListingCondition();
    const recipient = safeText(el.listingRecipient?.value);
    const sizeStocks = getListingSizeStocks();
    const usesSizeStocks = category === 'School Uniform and Clothings' || category === 'Sports & PE';
    const totalStock = usesSizeStocks
        ? Object.values(sizeStocks).reduce((sum, value) => sum + Number(value || 0), 0)
        : 1;

    return {
        Product: safeText(el.listingProductName?.value).trim(),
        Description: safeText(el.listingDescription?.value).trim(),
        Price: Number(el.listingPrice?.value || 0),
        Category: category,
        DepartmentTag: departmentTag,
        Recipient: recipient,
        displayVendor: recipient,
        Condition: condition,
        Image: imageUrls[0] || '',
        Images: imageUrls,
        sellerId: user.uid,
        ownerId: user.uid,
        uid: user.uid,
        itemType: 'Physical Item',
        fulfillmentType: 'Campus Pick-up',
        stock: totalStock,
        sizeStocks: usesSizeStocks ? sizeStocks : null,
        approvalStatus: 'Pending',
        status: 'Pending',
        createdAt: editingListingContext?.createdAt || firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
}

function handleListingConditionSelection(event) {
    const selected = event.currentTarget;
    document.querySelectorAll('.listing-condition-input').forEach((input) => {
        if (input !== selected) input.checked = false;
        input.closest('.condition-option')?.classList.remove('border-primary', 'bg-primary/5', 'shadow-sm', 'ring-2', 'ring-primary/10');
    });

    if (selected.checked) {
        selected.closest('.condition-option')?.classList.add('border-primary', 'bg-primary/5', 'shadow-sm', 'ring-2', 'ring-primary/10');
    } else {
        selected.closest('.condition-option')?.classList.remove('border-primary', 'bg-primary/5', 'shadow-sm', 'ring-2', 'ring-primary/10');
    }
}

function handleListingImagePreview(event) {
    const input = event.currentTarget;
    const slot = input.getAttribute('data-slot');
    const file = input.files?.[0];
    const image = document.getElementById(`listing-image-preview-${slot}`);
    const placeholder = document.getElementById(`listing-image-placeholder-${slot}`);

    if (!image || !placeholder) return;

    if (!file) {
        image.classList.add('hidden');
        placeholder.classList.remove('hidden');
        image.removeAttribute('src');
        return;
    }

    image.src = URL.createObjectURL(file);
    image.classList.remove('hidden');
    placeholder.classList.add('hidden');
}

async function handleAddListingSubmit(event) {
    event.preventDefault();
    const user = auth.currentUser;
    if (!user) {
        alert('Please sign in first before publishing a listing.');
        return;
    }

    const productName = safeText(el.listingProductName?.value).trim();
    const category = safeText(el.listingCategory?.value);
    const departmentTag = safeText(el.listingDepartmentTag?.value);
    const description = safeText(el.listingDescription?.value).trim();
    const price = Number(el.listingPrice?.value || 0);
    const condition = getSelectedListingCondition();
    const requiresSizes = category === 'School Uniform and Clothings' || category === 'Sports & PE';
    const sizeStocks = getListingSizeStocks();

    if (!productName) {
        alert('Please enter a product name.');
        return;
    }
    if (!category) {
        alert('Please choose a category.');
        return;
    }
    if (!departmentTag) {
        alert('Please choose an academic department tag.');
        return;
    }
    if (!condition) {
        alert('Please select one condition option.');
        return;
    }
    if (!description) {
        alert('Please add a product description.');
        return;
    }
    if (!Number.isFinite(price) || price <= 0) {
        alert('Please enter a valid price greater than zero.');
        return;
    }
    if (requiresSizes && !Object.values(sizeStocks).some((value) => Number(value) > 0)) {
        alert('Please add stock for at least one size.');
        return;
    }

    const originalText = el.submitListingBtn?.innerText || 'Publish Listing';
    if (el.submitListingBtn) {
        el.submitListingBtn.disabled = true;
        el.submitListingBtn.innerText = 'Publishing...';
    }

    try {
        const imageUrls = await uploadListingImages();
        const pendingListingRef = editingListingContext?.listingId
            ? db.collection('products_pending').doc(editingListingContext.listingId)
            : db.collection('products_pending').doc();
        const listingPayload = buildListingPayload(user, imageUrls);
        const pendingPayload = {
            ...listingPayload,
            listingId: pendingListingRef.id,
            sourcePath: `products_pending/${pendingListingRef.id}`
        };

        await pendingListingRef.set({
            ...listingPayload,
            listingId: pendingListingRef.id
        });

        alert(editingListingContext ? 'Listing updated successfully and resubmitted for pending review.' : 'Listing submitted successfully and sent to pending review.');
        resetAddListingForm();
        closeAddListingView();
    } catch (error) {
        console.error('Listing submission error:', error);
        alert(safeText(error.message, 'Failed to publish listing.'));
    } finally {
        if (el.submitListingBtn) {
            el.submitListingBtn.disabled = false;
            el.submitListingBtn.innerText = originalText;
        }
    }
}

async function openProfileView() {
    const user = auth.currentUser;
    if (!user) return;

    try {
        await user.reload();
        const userDoc = await db.collection('users').doc(user.uid).get();
        const userData = {
            ...(userDoc.data() || {}),
            verified: Boolean(user.emailVerified || userDoc.data()?.verified)
        };

        if (el.editName) el.editName.value = userData.name || '';
        if (el.editPhone) el.editPhone.value = userData.phone || '';
        if (el.editEmail) el.editEmail.value = user.email || '';

        syncUserUI(user, userData);
        el.profileOverlay?.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        updateMarketplaceRoute({ view: 'profile' });
    } catch (error) {
        console.error('Profile load error:', error);
        alert('Failed to open your profile.');
    }
}

function closeProfileView() {
    el.profileOverlay?.classList.add('hidden');
    document.body.style.overflow = 'auto';
    if (getRouteView() === 'profile') {
        updateMarketplaceRoute({ view: null });
    }
}

async function openFavoritesView() {
    const user = auth.currentUser;
    if (!user) {
        alert('Please sign in to view your favorites!');
        return;
    }

    el.favoritesOverlay?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (el.favoritesList) {
        el.favoritesList.innerHTML = '<div class="py-20 text-center text-slate-400 animate-pulse font-bold uppercase text-[10px] tracking-widest">Accessing your collection...</div>';
    }

    await loadFavoritesList();
    updateMarketplaceRoute({ view: 'favorites' });
}

function closeFavoritesView() {
    el.favoritesOverlay?.classList.add('hidden');
    document.body.style.overflow = 'auto';
    if (getRouteView() === 'favorites') {
        updateMarketplaceRoute({ view: null });
    }
}

async function openBuyRequestsView() {
    const user = auth.currentUser;
    if (!user) {
        alert('Please sign in to view buy requests.');
        return;
    }

    el.profileDropdown?.classList.add('hidden');
    el.buyRequestsOverlay?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (el.buyRequestsList) {
        el.buyRequestsList.innerHTML = '<div class="py-20 text-center text-slate-400 animate-pulse font-bold uppercase text-[10px] tracking-widest">Loading seller requests...</div>';
    }

    await loadBuyRequests();
    updateMarketplaceRoute({ view: 'buy-requests' });
}

function closeBuyRequestsView() {
    el.buyRequestsOverlay?.classList.add('hidden');
    document.body.style.overflow = 'auto';
    if (getRouteView() === 'buy-requests') {
        updateMarketplaceRoute({ view: null });
    }
}

function resetChatComposer() {
    if (el.chatInput) {
        el.chatInput.value = '';
        el.chatInput.disabled = true;
    }
    if (el.chatSendBtn) {
        el.chatSendBtn.disabled = true;
    }
}

function updateChatHeader(chat) {
    const user = auth.currentUser;
    const isBuyer = user && chat?.buyerId === user.uid;
    const counterpartName = safeText(isBuyer ? chat?.sellerName : chat?.buyerName, 'Conversation');

    if (el.chatThreadTitle) {
        el.chatThreadTitle.innerText = counterpartName;
    }
    if (el.chatThreadSubtitle) {
        el.chatThreadSubtitle.innerText = safeText(chat?.productName, 'Conversation started from a product listing.');
    }

    if (!chat?.productName) {
        el.chatProductContext?.classList.add('hidden');
        return;
    }

    if (el.chatProductImage) el.chatProductImage.src = safeText(chat.productImage, 'https://placehold.co/400');
    if (el.chatProductName) el.chatProductName.innerText = safeText(chat.productName, 'Item');
    if (el.chatProductVendor) el.chatProductVendor.innerText = safeText(chat.productVendor, counterpartName);
    if (el.chatProductPrice) el.chatProductPrice.innerText = peso(chat.productPrice);
    el.chatProductContext?.classList.remove('hidden');
}

function renderChatMessages(messages, userId) {
    if (!el.chatMessagesContainer) return;

    el.chatMessagesContainer.innerHTML = '';
    if (!messages.length) {
        el.chatMessagesContainer.innerHTML = '<div class="h-full flex items-center justify-center text-center text-slate-400"><div><i data-lucide="message-circle-more" class="w-12 h-12 mx-auto mb-4"></i><p class="text-sm font-black uppercase tracking-[0.18em]">No messages yet</p></div></div>';
        createIcons();
        return;
    }

    messages.forEach((message) => {
        const isOwn = message.senderId === userId;
        const bubble = document.createElement('div');
        bubble.className = `flex ${isOwn ? 'justify-end' : 'justify-start'}`;

        const messageTimestamp = getChatMessageTimestamp(message);
        const timeLabel = messageTimestamp?.toDate ? messageTimestamp.toDate().toLocaleString() : 'Sending...';
        bubble.innerHTML = `
            <div class="max-w-[80%]">
                <div class="${isOwn ? 'bg-primary text-white rounded-[1.6rem] rounded-br-md' : 'bg-white border border-slate-100 text-slate-800 rounded-[1.6rem] rounded-bl-md'} px-4 py-3 shadow-sm">
                    <p class="text-sm leading-relaxed whitespace-pre-wrap">${safeText(message.text, '')}</p>
                </div>
                <p class="text-[10px] ${isOwn ? 'text-right' : 'text-left'} text-slate-400 font-bold uppercase tracking-[0.14em] mt-2">${timeLabel}</p>
            </div>
        `;

        el.chatMessagesContainer.appendChild(bubble);
    });

    el.chatMessagesContainer.scrollTop = el.chatMessagesContainer.scrollHeight;
}

function subscribeToChatMessages(chatId) {
    const user = auth.currentUser;
    if (!chatId || !user) return;

    if (chatMessagesUnsubscribe) {
        chatMessagesUnsubscribe();
        chatMessagesUnsubscribe = null;
    }

    chatMessagesUnsubscribe = db.collection('chat_logs').doc(chatId).collection('messages')
        .onSnapshot((snapshot) => {
            const messages = sortChatMessages(
                snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
            );
            renderChatMessages(messages, user.uid);
        }, (error) => {
            console.error('Chat messages listen error:', error);
            if (el.chatMessagesContainer) {
                el.chatMessagesContainer.innerHTML = '<div class="h-full flex items-center justify-center text-center text-red-500"><div><p class="text-sm font-black uppercase tracking-[0.18em]">Failed to load messages</p><p class="text-sm mt-2">Check Firestore chat rules.</p></div></div>';
            }
        });
}

async function selectChat(chat) {
    activeChatId = chat.id;
    activeChatData = chat;
    if (getRouteView() === 'chats') {
        updateMarketplaceRoute({ chat: chat.id });
    }
    updateChatHeader(chat);
    if (el.chatInput) el.chatInput.disabled = false;
    if (el.chatSendBtn) el.chatSendBtn.disabled = false;

    document.querySelectorAll('.chat-list-item').forEach((node) => {
        node.classList.remove('border-primary/30', 'bg-primary/5');
    });
    document.querySelector(`.chat-list-item[data-chat-id="${chat.id}"]`)?.classList.add('border-primary/30', 'bg-primary/5');

    subscribeToChatMessages(chat.id);
}

function renderChatsList(chats) {
    const user = auth.currentUser;
    if (!el.chatsListContainer || !user) return;

    el.chatsListContainer.innerHTML = '';
    if (!chats.length) {
        el.chatsListContainer.innerHTML = '<div class="py-20 text-center space-y-4 opacity-30"><i data-lucide="messages-square" class="w-12 h-12 mx-auto"></i><p class="text-sm font-bold uppercase tracking-widest">No chats yet</p><p class="text-sm text-slate-400">Buy Now or Message Seller will start one.</p></div>';
        createIcons();
        return;
    }

    chats.forEach((chat) => {
        const isBuyer = chat.buyerId === user.uid;
        const counterpartName = safeText(isBuyer ? chat.sellerName : chat.buyerName, 'Conversation');
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'chat-list-item w-full text-left rounded-[1.8rem] border border-slate-100 bg-white p-4 hover:border-primary/20 hover:bg-primary/5 transition-all';
        card.setAttribute('data-chat-id', chat.id);

        const updatedAt = chat.updatedAt?.toDate ? chat.updatedAt.toDate().toLocaleString() : 'Just now';
        card.innerHTML = `
            <div class="flex items-start gap-4">
                <div class="w-14 h-14 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0">
                    <img src="${safeText(chat.productImage, 'https://placehold.co/400')}" class="w-full h-full object-cover" alt="Chat listing">
                </div>
                <div class="min-w-0 flex-1">
                    <div class="flex items-center justify-between gap-3">
                        <h4 class="text-sm font-black text-slate-900 truncate">${counterpartName}</h4>
                        <span class="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400 flex-shrink-0">${updatedAt}</span>
                    </div>
                    <p class="text-[10px] font-black uppercase tracking-[0.18em] text-primary mt-1 truncate">${safeText(chat.productName, 'Listing conversation')}</p>
                    <p class="text-sm text-slate-500 line-clamp-2 mt-2">${safeText(chat.lastMessage, 'Start the conversation')}</p>
                </div>
            </div>
        `;

        card.addEventListener('click', () => {
            selectChat(chat);
        });
        el.chatsListContainer.appendChild(card);
    });

    createIcons();

    if (activeChatId) {
        const matchingChat = chats.find((chat) => chat.id === activeChatId);
        if (matchingChat) {
            selectChat(matchingChat);
            return;
        }
    }

    selectChat(chats[0]);
}

async function loadChats() {
    const user = auth.currentUser;
    if (!user || !el.chatsListContainer) return;

    try {
        const snapshot = await db.collection('chat_logs').where('participantIds', 'array-contains', user.uid).get();
        const chats = snapshot.docs
            .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
            .sort((a, b) => (b.updatedAt?.seconds || b.createdAt?.seconds || 0) - (a.updatedAt?.seconds || a.createdAt?.seconds || 0));
        renderChatsList(chats);
    } catch (error) {
        console.error('Chats load error:', error);
        el.chatsListContainer.innerHTML = '<div class="py-20 text-center text-red-500 text-xs font-bold uppercase">Permission Error: Check Firestore Rules</div>';
    }
}

async function openChatsView(chatIdToOpen) {
    const user = auth.currentUser;
    if (!user) {
        alert('Please sign in to open chats.');
        return;
    }

    el.profileDropdown?.classList.add('hidden');
    el.chatsOverlay?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (el.chatsListContainer) {
        el.chatsListContainer.innerHTML = '<div class="py-20 text-center text-slate-400 animate-pulse font-bold uppercase text-[10px] tracking-widest">Loading conversations...</div>';
    }
    if (el.chatThreadTitle) el.chatThreadTitle.innerText = 'Loading conversation';
    if (el.chatThreadSubtitle) el.chatThreadSubtitle.innerText = 'Preparing your message thread.';
    resetChatComposer();

    await loadChats();
    if (chatIdToOpen) {
        const chatDoc = await db.collection('chat_logs').doc(chatIdToOpen).get();
        if (chatDoc.exists) {
            selectChat({ id: chatDoc.id, ...chatDoc.data() });
        }
    }
    updateMarketplaceRoute({
        view: 'chats',
        chat: chatIdToOpen || activeChatId || null
    });
}

function closeChatsView() {
    el.chatsOverlay?.classList.add('hidden');
    document.body.style.overflow = 'auto';
    activeChatId = null;
    activeChatData = null;
    if (chatMessagesUnsubscribe) {
        chatMessagesUnsubscribe();
        chatMessagesUnsubscribe = null;
    }
    if (el.chatThreadTitle) el.chatThreadTitle.innerText = 'Select a conversation';
    if (el.chatThreadSubtitle) el.chatThreadSubtitle.innerText = 'Buy Now and Message Seller will start a conversation here.';
    el.chatProductContext?.classList.add('hidden');
    if (el.chatMessagesContainer) {
        el.chatMessagesContainer.innerHTML = '<div class="h-full flex items-center justify-center text-center text-slate-400"><div><i data-lucide="message-circle-more" class="w-12 h-12 mx-auto mb-4"></i><p class="text-sm font-black uppercase tracking-[0.18em]">No conversation selected</p></div></div>';
    }
    resetChatComposer();
    createIcons();
    if (getRouteView() === 'chats') {
        updateMarketplaceRoute({ view: null, chat: null });
    }
}

function resetDepartmentCheckoutForm() {
    currentDepartmentCheckoutItem = null;
    el.departmentCheckoutForm?.reset();
    if (el.checkoutQuantity) el.checkoutQuantity.value = 1;
    if (el.checkoutSummaryLine) el.checkoutSummaryLine.innerText = 'Your order summary will appear here.';
}

function getDepartmentOrderStatusTone(status) {
    const normalized = normalizeOrderStatus(status);
    if (normalized === 'completed' || normalized === 'confirmed') {
        return 'bg-emerald-50 text-emerald-700';
    }
    if (normalized === 'cancelled' || normalized === 'rejected') {
        return 'bg-red-50 text-red-500';
    }
    return 'bg-amber-50 text-amber-700';
}

function renderDepartmentOrders(items) {
    if (!el.departmentOrdersContainer) return;

    el.departmentOrdersContainer.innerHTML = '';
    if (el.departmentOrdersCount) {
        el.departmentOrdersCount.innerText = `${items.length} order${items.length === 1 ? '' : 's'}`;
    }

    if (!items.length) {
        el.departmentOrdersContainer.innerHTML = '<div class="rounded-[2rem] bg-white border border-slate-100 p-8 text-center text-slate-400"><i data-lucide="receipt-text" class="w-10 h-10 mx-auto mb-3"></i><p class="text-sm font-black uppercase tracking-[0.18em]">No orders yet</p><p class="text-sm mt-2">Your official campus checkout orders will appear here after submission.</p></div>';
        createIcons();
        return;
    }

    items.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'rounded-[2rem] bg-white border border-slate-100 p-5 shadow-sm';
        const statusTone = getDepartmentOrderStatusTone(item.status);
        const isPending = normalizeOrderStatus(item.status) === 'pending_verification';
        const isCompleted = normalizeOrderStatus(item.status) === 'completed';
        const createdAt = item.createdAt?.toDate ? item.createdAt.toDate().toLocaleString() : 'Just now';
        const primaryItem = Array.isArray(item.items) && item.items.length ? item.items[0] : {};
        const itemName = safeText(item.itemName, safeText(primaryItem.name, 'Department Item'));
        const orderImage = getSafeImageUrl(primaryItem.image || item.productImage, 'https://placehold.co/400');
        const quantity = Math.max(1, toNumber(primaryItem.quantity || item.quantity, 1));
        const unitPrice = toNumber(primaryItem.price || item.productPrice);
        const reviewableItems = getReviewableOrderItems(item);
        const reviewActionsMarkup = isCompleted && safeText(item.sourceCollection, 'Orders') === 'Orders'
            ? reviewableItems.map((reviewItem) => {
                const reviewed = hasReviewedOrderItem(item, reviewItem);
                return `
                    <div class="rounded-[1.2rem] bg-slate-50 border border-slate-100 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p class="text-sm font-black text-slate-900">${safeText(reviewItem.name, 'Purchased Item')}</p>
                            <p class="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 mt-1">Qty ${Math.max(1, toNumber(reviewItem.quantity, 1))} • ${peso(reviewItem.price)}</p>
                        </div>
                        ${reviewed
                            ? `<span class="px-3 py-2 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-[0.18em]">Reviewed</span>`
                            : `<button class="leave-review-btn px-4 py-3 rounded-[1.1rem] bg-primary text-white text-[10px] font-black uppercase tracking-[0.18em] hover:-translate-y-0.5 transition-all" data-order-id="${safeText(item.id)}" data-order-item-id="${safeText(getOrderReviewTrackingKey(reviewItem))}">Leave Review</button>`}
                    </div>
                `;
            }).join('')
            : '';

        card.innerHTML = `
            <div class="flex gap-5 items-start">
                <div class="w-28 h-28 rounded-[1.5rem] bg-slate-50 overflow-hidden flex-shrink-0 border border-slate-100">
                    <img src="${orderImage}" class="w-full h-full object-cover" alt="Order preview">
                </div>
                <div class="flex-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-2 mb-3">
                        <span class="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.18em] ${statusTone}">${safeText(item.statusLabel, 'Pending Verification')}</span>
                        <span class="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-[0.18em]">${safeText(item.sellerName, 'Department')}</span>
                        <span class="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-[0.18em]">${safeText(item.orderChannel, 'official')}</span>
                        <span class="px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-500 text-[10px] font-black uppercase tracking-[0.18em]">${createdAt}</span>
                    </div>
                    <h4 class="text-xl font-black tracking-[-0.03em] text-slate-900">${itemName}</h4>
                    <p class="text-sm text-slate-500 leading-relaxed mt-2 line-clamp-2">${safeText(item.notes, 'No order notes added.')}</p>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
                        <div>
                            <p class="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-black">Unit Price</p>
                            <p class="text-sm font-black text-slate-900 mt-1">${peso(unitPrice)}</p>
                        </div>
                        <div>
                            <p class="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-black">Quantity</p>
                            <p class="text-sm font-black text-slate-900 mt-1">${quantity}</p>
                        </div>
                        <div>
                            <p class="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-black">Total</p>
                            <p class="text-sm font-black text-slate-900 mt-1">${peso(item.total)}</p>
                        </div>
                        <div>
                            <p class="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-black">Payment</p>
                            <p class="text-sm font-black text-slate-900 mt-1">${safeText(item.paymentMethod, 'Pay on Pickup')}</p>
                        </div>
                    </div>
                    <div class="flex justify-end gap-3 mt-5">
                        ${isPending ? `<button class="cancel-department-order-btn px-4 py-3 rounded-[1.1rem] bg-red-50 border border-red-200 text-red-600 text-[10px] font-black uppercase tracking-[0.18em] hover:bg-red-100 transition-all" data-order-id="${safeText(item.id)}" data-order-source="${safeText(item.sourceCollection, 'Orders')}">Cancel Order</button>` : ''}
                    </div>
                    ${reviewActionsMarkup ? `
                        <div class="mt-5">
                            <p class="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-black mb-3">Review Purchased Items</p>
                            <div class="space-y-3">${reviewActionsMarkup}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        el.departmentOrdersContainer.appendChild(card);
    });

    el.departmentOrdersContainer.querySelectorAll('.cancel-department-order-btn').forEach((button) => {
        button.addEventListener('click', async () => {
            const orderId = button.getAttribute('data-order-id');
            const orderSource = button.getAttribute('data-order-source');
            await cancelDepartmentOrder(orderId, orderSource);
        });
    });

    el.departmentOrdersContainer.querySelectorAll('.leave-review-btn').forEach((button) => {
        button.addEventListener('click', () => {
            const orderId = button.getAttribute('data-order-id');
            const orderItemId = button.getAttribute('data-order-item-id');
            const order = items.find((entry) => entry.id === orderId);
            if (!order) return;
            const reviewItem = getReviewableOrderItems(order).find((entry) => getOrderReviewTrackingKey(entry) === orderItemId);
            if (!reviewItem) return;
            openReviewModal(order, reviewItem);
        });
    });

    createIcons();
}

function stopOrdersSubscription() {
    if (ordersUnsubscribe) {
        ordersUnsubscribe();
        ordersUnsubscribe = null;
    }
}

async function loadLegacyDepartmentOrders(userId) {
    if (!userId) return [];

    try {
        const snapshot = await db.collection('department_orders').where('buyerId', '==', userId).get();
        return snapshot.docs.map((docSnap) => normalizeBuyerOrderRecord(docSnap.data(), docSnap.id, 'department_orders'));
    } catch (error) {
        console.warn('Legacy department orders load warning:', error);
        return [];
    }
}

function sortBuyerOrders(items) {
    return items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

async function subscribeToBuyerOrders() {
    const user = auth.currentUser;
    if (!user || !el.departmentOrdersContainer) return;

    stopOrdersSubscription();

    const buyerEmail = safeText(user.email).trim();
    const legacyOrdersPromise = loadLegacyDepartmentOrders(user.uid);

    ordersUnsubscribe = db.collection('Orders')
        .where('buyerEmail', '==', buyerEmail)
        .onSnapshot(async (snapshot) => {
            try {
                const orderMap = new Map();
                snapshot.docs
                    .map((docSnap) => normalizeBuyerOrderRecord(docSnap.data(), docSnap.id, 'Orders'))
                    .forEach((item) => {
                        orderMap.set(item.id, item);
                    });

                const legacyOrders = await legacyOrdersPromise;
                legacyOrders.forEach((item) => {
                    if (!orderMap.has(item.id)) {
                        orderMap.set(item.id, item);
                    }
                });

                renderDepartmentOrders(sortBuyerOrders(Array.from(orderMap.values())));
            } catch (error) {
                console.error('Orders render error:', error);
                el.departmentOrdersContainer.innerHTML = '<div class="rounded-[2rem] bg-white border border-slate-100 p-8 text-center text-red-500"><p class="text-sm font-black uppercase tracking-[0.18em]">Failed to load orders</p><p class="text-sm mt-2">Check Firestore rules for `Orders` and legacy department order access.</p></div>';
            }
        }, (error) => {
            console.error('Orders subscription error:', error);
            el.departmentOrdersContainer.innerHTML = '<div class="rounded-[2rem] bg-white border border-slate-100 p-8 text-center text-red-500"><p class="text-sm font-black uppercase tracking-[0.18em]">Failed to load orders</p><p class="text-sm mt-2">Check Firestore rules for the `Orders` collection.</p></div>';
        });
}

async function openDepartmentOrdersView() {
    const user = auth.currentUser;
    if (!user) {
        alert('Please sign in to view your orders.');
        return;
    }

    el.profileDropdown?.classList.add('hidden');
    el.departmentOrdersOverlay?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (el.departmentOrdersContainer) {
        el.departmentOrdersContainer.innerHTML = '<div class="rounded-[2rem] bg-white border border-slate-100 p-8 text-center text-slate-400"><div class="animate-pulse text-sm font-black uppercase tracking-[0.18em]">Loading your orders...</div></div>';
    }

    await subscribeToBuyerOrders();
    updateMarketplaceRoute({ view: 'orders' });
}

function closeDepartmentOrdersView() {
    stopOrdersSubscription();
    if (!el.reviewModalOverlay?.classList.contains('hidden')) {
        closeReviewModal();
    }
    el.departmentOrdersOverlay?.classList.add('hidden');
    document.body.style.overflow = 'auto';
    if (getRouteView() === 'orders') {
        updateMarketplaceRoute({ view: null });
    }
}

async function cancelDepartmentOrder(orderId, sourceCollection = 'Orders') {
    const user = auth.currentUser;
    if (!user || !orderId) return;

    const confirmed = window.confirm('Cancel this order while it is still pending verification?');
    if (!confirmed) return;

    try {
        const collectionName = sourceCollection === 'department_orders' ? 'department_orders' : 'Orders';
        await db.collection(collectionName).doc(orderId).set({
            status: collectionName === 'department_orders' ? 'Cancelled' : 'cancelled',
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        if (collectionName === 'department_orders') {
            await subscribeToBuyerOrders();
        }
        alert('Order cancelled.');
    } catch (error) {
        console.error('Order cancel error:', error);
        alert(safeText(error.message, 'Failed to cancel order.'));
    }
}

function updateDepartmentCheckoutSummary() {
    if (!currentDepartmentCheckoutItem || !el.checkoutSummaryLine) return;

    const quantity = Math.max(1, Number(el.checkoutQuantity?.value || 1));
    const subtotal = Number(currentDepartmentCheckoutItem.Price || 0) * quantity;
    const vendor = safeText(currentDepartmentCheckoutItem.displayVendor || currentDepartmentCheckoutItem.Recipient, 'Department');
    el.checkoutSummaryLine.innerText = `${quantity} x ${safeText(currentDepartmentCheckoutItem.Product, 'Item')} from ${vendor} | Payment: Pay on Pickup | Estimated total: ${peso(subtotal)}`;
}

function buildDepartmentOrderPayload(user, item, formValues = {}) {
    const quantity = Math.max(1, toNumber(formValues.quantity, 1));
    const price = toNumber(item.Price);
    const subtotal = price * quantity;
    const tax = 0;
    const total = subtotal + tax;
    const buyerEmail = safeText(user.email, formValues.email).trim();
    const sellerName = safeText(item.displayVendor || item.Recipient, 'Department');
    const departmentTag = safeText(item.DepartmentTag || item.departmentTag || item.department, '');
    const sellerId = safeText(item.sellerId || item.ownerId || item.uid || departmentTag || sellerName);
    const sellerEmail = safeText(item.sellerEmail || item.vendorEmail);
    const schoolLevel = getCustomerSchoolLevel(currentUserProfile);

    return {
        userId: user.uid,
        buyerUid: user.uid,
        buyerId: user.uid,
        buyerEmail,
        buyerName: formValues.name,
        sellerType: 'vendor',
        sellerId,
        sellerName,
        sellerEmail,
        qrImageUrl: item.qrImageUrl || null,
        orderChannel: 'official',
        productId: safeText(item.id),
        listingId: safeText(item.listingId || item.id),
        sourcePath: getProductSourcePath(item),
        itemName: safeText(item.Product, 'Department Item'),
        productName: safeText(item.Product, 'Department Item'),
        productImage: safeText(item.Image || item.Images?.[0], ''),
        productPrice: price,
        departmentTag,
        customerInfo: {
            fullName: formValues.name,
            studentEmail: safeText(formValues.email || buyerEmail),
            contactNumber: formValues.phone,
            schoolLevel
        },
        items: [{
            id: safeText(item.id, 'item'),
            orderItemId: safeText(item.id, 'item'),
            productId: safeText(item.id),
            name: safeText(item.Product, 'Department Item'),
            price,
            quantity,
            image: safeText(item.Image || item.Images?.[0], ''),
            category: safeText(item.Category || departmentTag),
            sourcePath: getProductSourcePath(item),
            sellerId,
            sellerName,
            sellerType: 'vendor'
        }],
        paymentMethod: 'Pay on Pickup',
        subtotal,
        tax,
        total,
        notes: formValues.notes,
        status: 'pending_verification',
        fulfillmentType: 'Department Checkout',
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
}

function openDepartmentCheckout(item) {
    const user = auth.currentUser;
    if (!user) {
        alert('Please sign in first before checking out.');
        return;
    }

    currentDepartmentCheckoutItem = item;
    if (el.checkoutName) el.checkoutName.value = safeText(currentUserProfile.name, user.displayName || user.email?.split('@')[0] || '');
    if (el.checkoutEmail) el.checkoutEmail.value = safeText(user.email);
    if (el.checkoutPhone) el.checkoutPhone.value = safeText(currentUserProfile.phone);
    if (el.checkoutQuantity) el.checkoutQuantity.value = 1;
    if (el.checkoutNotes) el.checkoutNotes.value = '';
    if (el.departmentCheckoutImage) el.departmentCheckoutImage.src = safeText(item.Image || item.Images?.[0], 'https://placehold.co/400');
    if (el.departmentCheckoutName) el.departmentCheckoutName.innerText = safeText(item.Product, 'Department Item');
    if (el.departmentCheckoutVendor) el.departmentCheckoutVendor.innerText = safeText(item.displayVendor || item.Recipient, 'Department');
    if (el.departmentCheckoutPrice) el.departmentCheckoutPrice.innerText = peso(item.Price);
    updateDepartmentCheckoutSummary();

    el.departmentCheckoutOverlay?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    createIcons();
}

function closeDepartmentCheckout() {
    el.departmentCheckoutOverlay?.classList.add('hidden');
    document.body.style.overflow = el.fullProductView?.classList.contains('hidden') ? 'auto' : 'hidden';
    resetDepartmentCheckoutForm();
}

async function handleDepartmentCheckoutSubmit(event) {
    event.preventDefault();
    const user = auth.currentUser;
    const item = currentDepartmentCheckoutItem;
    if (!user || !item) return;

    const name = safeText(el.checkoutName?.value).trim();
    const email = safeText(el.checkoutEmail?.value).trim();
    const phone = safeText(el.checkoutPhone?.value).trim();
    const notes = safeText(el.checkoutNotes?.value).trim();
    const quantity = Math.max(1, Number(el.checkoutQuantity?.value || 1));
    if (!name) {
        alert('Please enter your full name.');
        return;
    }
    if (!email) {
        alert('Please enter your email address.');
        return;
    }

    const originalText = el.submitDepartmentCheckoutBtn?.innerText || 'Place Order';
    if (el.submitDepartmentCheckoutBtn) {
        el.submitDepartmentCheckoutBtn.disabled = true;
        el.submitDepartmentCheckoutBtn.innerText = 'Placing Order...';
    }

    try {
        const orderPayload = buildDepartmentOrderPayload(user, item, {
            name,
            email,
            phone,
            quantity,
            notes
        });

        await db.collection('Orders').add(orderPayload);

        alert(`Department order placed for "${safeText(item.Product, 'this item')}".`);
        closeDepartmentCheckout();
        closeProductView();
        await openDepartmentOrdersView();
    } catch (error) {
        console.error('Department checkout error:', error);
        alert(safeText(error.message, 'Failed to place department order.'));
    } finally {
        if (el.submitDepartmentCheckoutBtn) {
            el.submitDepartmentCheckoutBtn.disabled = false;
            el.submitDepartmentCheckoutBtn.innerText = originalText;
        }
    }
}

async function sendChatMessage(chatId, text) {
    const user = auth.currentUser;
    if (!user || !chatId) return;

    const trimmedText = safeText(text).trim();
    if (!trimmedText) return;

    const senderName = getDisplayNameForUser(user, currentUserProfile);
    const chatRef = db.collection('chat_logs').doc(chatId);
    await chatRef.collection('messages').add({
        senderId: user.uid,
        senderName,
        text: trimmedText,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    await chatRef.set({
        lastMessage: trimmedText,
        lastMessageSenderId: user.uid,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
}

async function ensureChatForItem(item, initialMessage) {
    const user = auth.currentUser;
    if (!user) {
        alert('Please sign in first.');
        return null;
    }

    const sellerId = getSellerIdFromItem(item);
    const listingId = safeText(item.listingId || item.id);
    if (!sellerId || !listingId) {
        throw new Error('This listing is missing seller or listing information.');
    }
    if (sellerId === user.uid) {
        throw new Error('You cannot start a chat with your own listing.');
    }

    const buyerName = getDisplayNameForUser(user, currentUserProfile);
    const sellerName = safeText(item.Recipient || item.displayVendor, 'SCC Seller');
    const chatId = buildChatId(listingId, user.uid, sellerId);
    const chatRef = db.collection('chat_logs').doc(chatId);
    const chatSnap = await chatRef.get();
    const basePayload = {
        participantIds: [user.uid, sellerId],
        buyerId: user.uid,
        buyerName,
        buyerEmail: user.email || '',
        sellerId,
        sellerName,
        listingId,
        productId: safeText(item.id),
        productName: safeText(item.Product, 'Unnamed Item'),
        productImage: safeText(item.Image || item.Images?.[0], ''),
        productPrice: Number(item.Price || 0),
        productVendor: safeText(item.displayVendor || item.Recipient, sellerName),
        productCategory: safeText(item.Category, ''),
        sourcePath: safeText(item.sourcePath, ''),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    if (!chatSnap.exists) {
        await chatRef.set({
            ...basePayload,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastMessage: '',
            lastMessageSenderId: '',
            status: 'active'
        }, { merge: true });
    } else {
        await chatRef.set(basePayload, { merge: true });
    }

    if (initialMessage) {
        await sendChatMessage(chatId, initialMessage);
    }

    return chatId;
}

function renderBuyRequests(snapshot) {
    if (!el.buyRequestsList) return;

    el.buyRequestsList.innerHTML = '';
    if (snapshot.empty) {
        el.buyRequestsList.innerHTML = '<div class="py-20 text-center space-y-4 opacity-30"><i data-lucide="messages-square" class="w-12 h-12 mx-auto"></i><p class="text-xs font-black uppercase tracking-widest">No buy requests yet</p><p class="text-sm text-slate-400">New requests sent from the Buy Now button will appear here.</p></div>';
        createIcons();
        return;
    }

    snapshot.forEach((docSnap) => {
        const request = { id: docSnap.id, ...docSnap.data() };
        const card = document.createElement('div');
        card.className = 'rounded-[2rem] border border-white/80 bg-white/90 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)]';

        const buyerName = safeText(request.buyerName, safeText(request.buyerEmail, 'Unknown buyer'));
        const productImage = safeText(request.productImage, 'https://placehold.co/400');
        const sentAt = request.createdAt?.toDate ? request.createdAt.toDate().toLocaleString() : 'Just now';

        card.innerHTML = `
            <div class="flex items-start justify-between gap-4 mb-4">
                <div>
                    <p class="text-[10px] font-black uppercase tracking-[0.24em] text-primary mb-2">Incoming Buyer Message</p>
                    <h4 class="text-lg font-black text-slate-900 tracking-tight">${buyerName}</h4>
                    <p class="text-xs text-slate-400 mt-1">${safeText(request.buyerEmail, 'No email provided')} | ${sentAt}</p>
                </div>
                <span class="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.18em]">${safeText(request.status, 'New')}</span>
            </div>
            <div class="rounded-[1.6rem] bg-[#faf7f3] border border-slate-100 p-4">
                <p class="text-sm font-semibold text-slate-700 mb-4">${safeText(request.message, 'Hi, I would like to buy your product!')}</p>
                <div class="group flex items-center gap-5 p-4 bg-white rounded-3xl border border-slate-100">
                    <div class="w-20 h-20 bg-slate-50 rounded-2xl overflow-hidden flex-shrink-0">
                        <img src="${productImage}" class="w-full h-full object-cover" alt="Requested product">
                    </div>
                    <div class="flex-1 min-w-0">
                        <h5 class="font-black text-slate-800 text-sm truncate">${safeText(request.productName, 'Item')}</h5>
                        <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">${safeText(request.productVendor, 'SCC Vendor')}</p>
                        <p class="text-primary font-black text-sm mt-2">${peso(request.productPrice)}</p>
                    </div>
                </div>
            </div>
        `;

        el.buyRequestsList.appendChild(card);
    });

    createIcons();
}

async function loadBuyRequests() {
    const user = auth.currentUser;
    if (!user || !el.buyRequestsList) return;

    try {
        const snapshot = await db.collection('buy_requests').where('sellerId', '==', user.uid).get();
        const sortedDocs = snapshot.docs.sort((a, b) => (b.data().createdAt?.seconds || 0) - (a.data().createdAt?.seconds || 0));
        renderBuyRequests({
            empty: sortedDocs.length === 0,
            forEach: (callback) => sortedDocs.forEach(callback)
        });
    } catch (error) {
        console.error('Error loading buy requests:', error);
        el.buyRequestsList.innerHTML = '<div class="py-20 text-center text-red-500 text-xs font-bold uppercase">Permission Error: Check Firestore Rules</div>';
    }
}

function renderFavoritesItems(snapshot) {
    if (!el.favoritesList) return;

    el.favoritesList.innerHTML = '';
    if (snapshot.empty) {
        el.favoritesList.innerHTML = '<div class="py-20 text-center space-y-4 opacity-20"><i data-lucide="heart-off" class="w-12 h-12 mx-auto"></i><p class="text-xs font-black uppercase tracking-widest">Your lounge is empty</p></div>';
        createIcons();
        return;
    }

    snapshot.forEach((docSnap) => {
        const item = { id: docSnap.id, ...docSnap.data() };
        const row = document.createElement('div');
        row.className = 'group flex items-center gap-5 p-4 bg-white rounded-3xl border border-slate-100 hover:border-primary/20 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300';

        const media = document.createElement('div');
        media.className = 'w-20 h-20 bg-slate-50 rounded-2xl overflow-hidden cursor-pointer flex-shrink-0';
        media.addEventListener('click', () => openProductView(item));

        const img = document.createElement('img');
        img.src = item.Image || 'https://placehold.co/400';
        img.className = 'w-full h-full object-cover';
        img.alt = safeText(item.Product, 'Favorite product');
        media.appendChild(img);

        const textWrap = document.createElement('div');
        textWrap.className = 'flex-1 min-w-0';

        const title = document.createElement('h4');
        title.className = 'font-black text-slate-800 text-sm truncate cursor-pointer hover:text-primary transition-colors';
        title.innerText = safeText(item.Product, 'Item');
        title.addEventListener('click', () => openProductView(item));

        const vendor = document.createElement('p');
        vendor.className = 'text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1';
        vendor.innerText = safeText(item.displayVendor, 'SCC Vendor');

        const price = document.createElement('p');
        price.className = 'text-primary font-black text-sm mt-2';
        price.innerText = peso(item.Price);

        textWrap.append(title, vendor, price);

        const removeBtn = buildCardButton('trash-2', 'Remove favorite');
        removeBtn.className = 'w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm flex-shrink-0';
        removeBtn.addEventListener('click', async () => {
            await toggleFavorite({ id: item.id });
        });

        row.append(media, textWrap, removeBtn);
        el.favoritesList.appendChild(row);
    });

    createIcons();
}

async function loadFavoritesList() {
    const user = auth.currentUser;
    if (!user || !el.favoritesList) return;

    try {
        const favSnapshot = await db.collection('user-favorites').doc(user.uid).collection('favorites').orderBy('addedAt', 'desc').get();
        renderFavoritesItems(favSnapshot);
    } catch (error) {
        console.error('Error loading favorites:', error);
        el.favoritesList.innerHTML = '<div class="py-20 text-center text-red-500 text-xs font-bold uppercase">Permission Error: Check Firestore Rules</div>';
    }
}

async function toggleFavorite(item) {
    const user = auth.currentUser;
    if (!user) {
        alert('Please sign in to save favorites!');
        return;
    }

    const itemId = item.id;
    if (!itemId) return;

    const favRef = db.collection('user-favorites').doc(user.uid).collection('favorites').doc(itemId);

    try {
        const docSnap = await favRef.get();
        if (docSnap.exists) {
            await favRef.delete();
        } else {
            await favRef.set({
                Product: item.Product || 'Unnamed Item',
                Price: item.Price || 0,
                Image: item.Image || '',
                Description: item.Description || '',
                Category: item.Category || '',
                Recipient: item.Recipient || '',
                displayVendor: item.displayVendor || item.Recipient || 'General',
                addedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        }

        await updateFavoriteCount(user.uid);

        if (currentProduct?.id === itemId && el.fullViewFavBtn) {
            const favoriteNow = await isFavorite(itemId);
            el.fullViewFavBtn.classList.toggle('text-red-500', favoriteNow);
            el.fullViewFavBtn.classList.toggle('bg-red-50', favoriteNow);
            el.fullViewFavBtn.classList.toggle('border-red-100', favoriteNow);
            const label = el.fullViewFavBtn.querySelector('span');
            if (label) label.innerText = favoriteNow ? 'Saved to Lounge' : 'Save to Favorites';
        }

        if (!el.favoritesOverlay?.classList.contains('hidden')) {
            await loadFavoritesList();
        }
    } catch (error) {
        console.error('Favorite Path Error:', error);
        alert('Unable to update favorites right now.');
    }
}

async function uploadToCloudinary(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'e-marketplace');

    const response = await fetch('https://api.cloudinary.com/v1_1/dokaqnqg6/image/upload', {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error('Cloudinary upload failed.');
    }

    const data = await response.json();
    return data.secure_url;
}

async function saveProfileChanges() {
    const user = auth.currentUser;
    if (!user) return;

    const name = safeText(el.editName?.value).trim();
    const phone = safeText(el.editPhone?.value).trim();
    const file = el.profileUploadInput?.files?.[0] || null;
    const originalText = el.saveProfileBtn?.innerText || 'SAVE CHANGES';

    if (!name) {
        alert('Name cannot be empty!');
        return;
    }

    if (el.saveProfileBtn) {
        el.saveProfileBtn.disabled = true;
        el.saveProfileBtn.innerText = 'UPDATING...';
    }

    try {
        let uploadedPhoto = null;
        if (file) {
            uploadedPhoto = await uploadToCloudinary(file);
        }

        const updateData = {
            name,
            phone,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        if (uploadedPhoto) {
            updateData.photoURL = uploadedPhoto;
            updateData.profileImage = uploadedPhoto;
        }

        await db.collection('users').doc(user.uid).update(updateData);
        syncUserUI(user, updateData);
        alert('Profile updated successfully!');
        closeProfileView();
    } catch (error) {
        console.error('Profile Update Error:', error);
        alert(`Update failed: ${safeText(error.message, 'Unknown error')}`);
    } finally {
        if (el.saveProfileBtn) {
            el.saveProfileBtn.disabled = false;
            el.saveProfileBtn.innerText = originalText;
        }
        if (el.profileUploadInput) el.profileUploadInput.value = '';
    }
}

async function handleAuthSubmit(event) {
    event.preventDefault();

    const email = safeText(document.getElementById('auth-email')?.value).trim();
    const password = safeText(document.getElementById('auth-pass')?.value);
    const name = safeText(document.getElementById('reg-name')?.value).trim();
    const phone = safeText(document.getElementById('reg-phone')?.value).trim();
    const confirmPass = safeText(document.getElementById('auth-confirm-pass')?.value);

    if (!email || !password) {
        alert('Email and password are required.');
        return;
    }

    if (el.authSubmitBtn) {
        el.authSubmitBtn.disabled = true;
        el.authSubmitBtn.innerText = 'Verifying...';
    }

    try {
        if (authMode === 'login') {
            const userCred = await auth.signInWithEmailAndPassword(email, password);
            await userCred.user.reload();
            if (!userCred.user.emailVerified) {
                try {
                    await userCred.user.sendEmailVerification();
                } catch (verificationError) {
                    console.error('Verification email resend error:', verificationError);
                }
                await auth.signOut();
                showVerifyEmailState(email);
                alert('Please verify your email first. We sent another verification email.');
                return;
            }
        } else {
            if (!name) throw new Error('Full name is required.');
            if (!phone) throw new Error('Contact number is required.');
            if (password !== confirmPass) throw new Error('Passwords do not match!');

            const userCred = await auth.createUserWithEmailAndPassword(email, password);
            await userCred.user.sendEmailVerification();
            await db.collection('users').doc(userCred.user.uid).set({
                name,
                email,
                phone,
                userType: 'Student',
                role: 'User',
                status: 'Active',
                verified: false,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });

            await auth.signOut();
            showVerifyEmailState(email);
            alert('Account created. Please verify your email before logging in.');
            return;
        }
    } catch (error) {
        console.error('Auth Error:', error);
        alert(safeText(error.message, 'Authentication failed.'));
    } finally {
        if (el.authSubmitBtn) {
            el.authSubmitBtn.disabled = false;
            el.authSubmitBtn.innerText = authMode === 'login' ? 'Sign In' : 'Create Account';
        }
    }
}

function handleCategoryClick(event) {
    const item = event.currentTarget;
    const category = item.getAttribute('data-category');
    activeCategory = category || 'all';

    document.querySelectorAll('.category-item').forEach((node) => {
        const label = node.querySelector('span');
        const badge = node.querySelector('span:last-child');

        node.classList.remove('bg-white', 'dark:bg-white/5', 'border', 'border-transparent', 'hover:border-primary/10');
        if (label) label.className = 'text-[13px] font-bold text-gray-600 dark:text-gray-400 group-hover:text-primary';
        if (badge && badge !== el.totalCountBadge) badge.className = 'dept-count text-[10px] bg-gray-100 dark:bg-dark-bg px-2 py-0.5 rounded-md text-gray-400';
    });

    item.classList.add('bg-white', 'dark:bg-white/5');
    const activeLabel = item.querySelector('span');
    const activeBadge = item.querySelector('span:last-child');
    if (activeLabel) activeLabel.className = 'text-[13px] font-black text-primary';
    if (activeBadge) activeBadge.className = activeBadge === el.totalCountBadge
        ? 'text-[10px] bg-primary/10 px-2 py-0.5 rounded-md text-primary font-bold'
        : 'dept-count text-[10px] bg-primary/10 px-2 py-0.5 rounded-md text-primary font-bold';

    applyFilters();
    syncBrowseRoute();
}

function previewProfileImage() {
    const file = el.profileUploadInput?.files?.[0];
    if (!file || !el.profileEditAvatar) return;

    const objectUrl = URL.createObjectURL(file);
    el.profileEditAvatar.src = objectUrl;
}

async function createBuyRequest(item, customMessage) {
    const user = auth.currentUser;
    if (!user) {
        alert('Please sign in first before sending a buy request.');
        return false;
    }
    if (!item?.id) {
        alert('This item is missing a listing ID.');
        return false;
    }

    const sellerId = safeText(item.sellerId || item.ownerId || item.uid);
    if (!sellerId) {
        alert('Seller information is missing for this listing.');
        return false;
    }
    if (sellerId === user.uid) {
        alert('You cannot send a buy request to your own listing.');
        return false;
    }

    const buyerName = currentUserProfile.name || user.displayName || user.email?.split('@')[0] || 'SCC Buyer';
    const message = customMessage || 'Hi, I would like to buy your product!';

    await db.collection('buy_requests').add({
        type: 'buy_now',
        status: 'New',
        message,
        buyerId: user.uid,
        buyerName,
        buyerEmail: user.email || '',
        sellerId,
        sellerName: safeText(item.Recipient || item.displayVendor, 'SCC Seller'),
        listingId: safeText(item.listingId || item.id),
        productId: safeText(item.id),
        productName: safeText(item.Product, 'Unnamed Item'),
        productPrice: Number(item.Price || 0),
        productImage: safeText(item.Image || item.Images?.[0], ''),
        productVendor: safeText(item.displayVendor || item.Recipient, 'SCC Vendor'),
        productCategory: safeText(item.Category, ''),
        productDepartmentTag: safeText(item.DepartmentTag || item.departmentTag || item.department, ''),
        sourcePath: safeText(item.sourcePath, ''),
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    return true;
}

async function handleBuyNow() {
    if (!currentProduct) return;

    const originalText = el.buyNowBtn?.innerText || 'Buy Now';
    if (el.buyNowBtn) {
        el.buyNowBtn.disabled = true;
        el.buyNowBtn.innerText = isDepartmentSourceItem(currentProduct) ? 'Opening Checkout...' : 'Sending Request...';
    }

    try {
        if (isDepartmentSourceItem(currentProduct)) {
            openDepartmentCheckout(currentProduct);
            return;
        }

        const intro = `Hi, I would like to buy your product!\n\nItem: ${safeText(currentProduct.Product, 'Item')}\nPrice: ${peso(currentProduct.Price)}`;
        const chatId = await ensureChatForItem(currentProduct, intro);
        if (chatId) {
            await openChatsView(chatId);
            alert(`Your chat for "${safeText(currentProduct.Product, 'this item')}" is now open.`);
        }
    } catch (error) {
        console.error('Buy request error:', error);
        alert(safeText(error.message, 'Failed to send buy request.'));
    } finally {
        if (el.buyNowBtn) {
            el.buyNowBtn.disabled = false;
            el.buyNowBtn.innerText = originalText;
        }
    }
}

async function handleMessageSeller() {
    if (!currentProduct) return;
    try {
        const intro = `Hi, I am interested in your product!\n\nItem: ${safeText(currentProduct.Product, 'Item')}`;
        const chatId = await ensureChatForItem(currentProduct, intro);
        if (chatId) {
            await openChatsView(chatId);
        }
    } catch (error) {
        console.error('Message seller error:', error);
        alert(safeText(error.message, 'Failed to send message to seller.'));
    }
}

async function handlePasswordReset() {
    const user = auth.currentUser;
    if (!user?.email) {
        alert('Please sign in first.');
        return;
    }

    try {
        await auth.sendPasswordResetEmail(user.email);
        alert(`Password reset email sent to ${user.email}.`);
    } catch (error) {
        console.error('Password reset error:', error);
        alert('Unable to send a reset email right now.');
    }
}

auth.onAuthStateChanged(async (user) => {
    if (!user) {
        currentUserProfile = {};
        el.loginModal?.classList.remove('hidden');
        if (!pendingVerificationEmail) {
            toggleAuthMode('login');
        }
        return;
    }

    await user.reload();
    if (!user.emailVerified) {
        currentUserProfile = {};
        el.loginModal?.classList.remove('hidden');
        showVerifyEmailState(user.email || pendingVerificationEmail);
        return;
    }

    el.loginModal?.classList.add('hidden');
    pendingVerificationEmail = '';

    try {
        const userDoc = await db.collection('users').doc(user.uid).get();
        const userData = userDoc.data() || {};
        const mergedUserData = {
            ...userData,
            verified: true
        };
        if (userDoc.exists && !userData.verified) {
            await db.collection('users').doc(user.uid).set({
                verified: true,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
        }
        syncUserUI(user, mergedUserData);
        fillListingRecipient(user, mergedUserData);
    } catch (error) {
        console.error('Sync Error:', error);
        syncUserUI(user, { verified: true });
        fillListingRecipient(user, { verified: true });
    }

    await updateFavoriteCount(user.uid);
    await initMarketplace();
    await applyMarketplaceRouteFromUrl();
});

document.addEventListener('DOMContentLoaded', () => {
    toggleAuthMode('login');

    el.authForm?.addEventListener('submit', handleAuthSubmit);
    el.backToLoginBtn?.addEventListener('click', () => {
        pendingVerificationEmail = '';
        toggleAuthMode('login');
    });
    el.resendVerificationBtn?.addEventListener('click', async () => {
        const user = auth.currentUser;
        if (!user) {
            alert('A verification email was already sent during registration. If you still need another one, log in again with your account to trigger a resend.');
            return;
        }

        try {
            await user.sendEmailVerification();
            alert(`Verification email sent to ${user.email || 'your email address'}.`);
        } catch (error) {
            console.error('Resend verification error:', error);
            alert('Unable to resend the verification email right now.');
        }
    });
    el.globalSearch?.addEventListener('input', () => {
        syncSearchInputs('desktop');
        applyFilters();
    });
    el.globalSearchMobile?.addEventListener('input', () => {
        syncSearchInputs('mobile');
        applyFilters();
    });
    el.minPrice?.addEventListener('input', applyFilters);
    el.maxPrice?.addEventListener('input', applyFilters);
    el.filterInStock?.addEventListener('change', applyFilters);
    el.filterPreorder?.addEventListener('change', applyFilters);
    el.browseModeMarketplaceBtn?.addEventListener('click', () => {
        browseMode = 'marketplace';
        activeCategory = 'all';
        applyFilters();
        syncBrowseRoute();
    });
    el.browseModeDepartmentsBtn?.addEventListener('click', () => {
        browseMode = 'departments';
        activeCategory = 'all';
        applyFilters();
        syncBrowseRoute();
    });

    document.querySelectorAll('.category-item').forEach((item) => {
        item.addEventListener('click', handleCategoryClick);
    });

    window.addEventListener('popstate', async () => {
        await applyMarketplaceRouteFromUrl();
    });

    el.profileTrigger?.addEventListener('click', (event) => {
        event.stopPropagation();
        el.profileDropdown?.classList.toggle('hidden');
    });

    document.addEventListener('click', (event) => {
        if (!el.profileDropdown || !el.profileTrigger) return;
        if (!el.profileDropdown.contains(event.target) && !el.profileTrigger.contains(event.target)) {
            el.profileDropdown.classList.add('hidden');
        }
    });

    el.logoutBtn?.addEventListener('click', async () => {
        await auth.signOut();
        location.reload();
    });

    el.closeAddListingBtn?.addEventListener('click', closeAddListingView);
    el.cancelAddListingBtn?.addEventListener('click', closeAddListingView);
    el.closeMyListingsBtn?.addEventListener('click', closeMyListingsView);
    el.closeDepartmentOrdersBtn?.addEventListener('click', closeDepartmentOrdersView);
    el.closeSellerStorefrontBtn?.addEventListener('click', closeSellerStorefront);
    el.myListingsFilterButtons?.forEach((button) => {
        button.addEventListener('click', () => {
            myListingsState.filter = safeText(button.getAttribute('data-filter'), 'all').toLowerCase();
            rerenderMyListings();
        });
    });
    el.addListingForm?.addEventListener('submit', handleAddListingSubmit);
    el.closeDepartmentCheckoutBtn?.addEventListener('click', closeDepartmentCheckout);
    el.cancelDepartmentCheckoutBtn?.addEventListener('click', closeDepartmentCheckout);
    el.departmentCheckoutForm?.addEventListener('submit', handleDepartmentCheckoutSubmit);
    el.closeReviewModalBtn?.addEventListener('click', closeReviewModal);
    el.cancelReviewBtn?.addEventListener('click', closeReviewModal);
    el.reviewForm?.addEventListener('submit', handleReviewSubmit);
    el.reviewRatingButtons?.forEach((button) => {
        button.addEventListener('click', () => {
            setReviewRating(Number(button.getAttribute('data-rating')));
        });
    });
    el.checkoutQuantity?.addEventListener('input', updateDepartmentCheckoutSummary);
    el.chatForm?.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!activeChatId || !el.chatInput?.value.trim()) return;

        const originalText = el.chatSendBtn?.innerText || 'Send';
        if (el.chatSendBtn) {
            el.chatSendBtn.disabled = true;
            el.chatSendBtn.innerText = 'Sending...';
        }

        try {
            await sendChatMessage(activeChatId, el.chatInput?.value || '');
            if (el.chatInput) el.chatInput.value = '';
        } catch (error) {
            console.error('Send chat message error:', error);
            alert(safeText(error.message, 'Failed to send chat message.'));
        } finally {
            if (el.chatSendBtn) {
                el.chatSendBtn.disabled = false;
                el.chatSendBtn.innerText = originalText;
            }
        }
    });
    el.listingPrice?.addEventListener('input', updateListingPricePreview);
    el.listingCategory?.addEventListener('change', updateListingCategoryFields);
    el.listingDepartmentTag?.addEventListener('change', updateListingDepartmentIndicator);
    document.querySelectorAll('.listing-condition-input').forEach((input) => {
        input.addEventListener('change', handleListingConditionSelection);
    });
    document.querySelectorAll('.listing-image-input').forEach((input) => {
        input.addEventListener('change', handleListingImagePreview);
    });

    el.saveProfileBtn?.addEventListener('click', saveProfileChanges);
    el.profileUploadTrigger?.addEventListener('click', () => el.profileUploadInput?.click());
    el.profileUploadInput?.addEventListener('change', previewProfileImage);
    el.changePasswordBtn?.addEventListener('click', handlePasswordReset);
    el.fullViewMsgBtn?.addEventListener('click', handleMessageSeller);
    el.fullViewVendorName?.addEventListener('click', () => {
        if (currentProduct && !isDepartmentSourceItem(currentProduct)) {
            openSellerStorefront(currentProduct);
        }
    });
    el.fullViewVendorIcon?.addEventListener('click', () => {
        if (currentProduct && !isDepartmentSourceItem(currentProduct)) {
            openSellerStorefront(currentProduct);
        }
    });
    el.sellerStorefrontMessageBtn?.addEventListener('click', async () => {
        if (!currentSellerStorefront?.item) return;
        closeSellerStorefront();
        const intro = `Hi, I am interested in your product!\n\nItem: ${safeText(currentSellerStorefront.item.Product, 'Item')}`;
        try {
            const chatId = await ensureChatForItem(currentSellerStorefront.item, intro);
            if (chatId) {
                await openChatsView(chatId);
            }
        } catch (error) {
            console.error('Seller storefront message error:', error);
            alert(safeText(error.message, 'Failed to message seller.'));
        }
    });
    el.buyNowBtn?.addEventListener('click', handleBuyNow);
    el.thumbButton1?.addEventListener('click', () => {
        if (currentGalleryImages[0]) {
            setActiveGalleryImage(currentGalleryImages[0]);
            updateGalleryButtonState(0);
        }
    });
    el.thumbButton2?.addEventListener('click', () => {
        if (currentGalleryImages[1]) {
            setActiveGalleryImage(currentGalleryImages[1]);
            updateGalleryButtonState(1);
        }
    });
    el.thumbButton3?.addEventListener('click', () => {
        if (currentGalleryImages[2]) {
            setActiveGalleryImage(currentGalleryImages[2]);
            updateGalleryButtonState(2);
        }
    });
    el.fullViewFavBtn?.addEventListener('click', async () => {
        if (currentProduct) {
            await toggleFavorite(currentProduct);
        }
    });

    updateListingDepartmentIndicator();
    setReviewRating(0);
    applyMarketplaceRouteFromUrl();
});

window.toggleAuthMode = toggleAuthMode;
window.openProductView = openProductView;
window.closeProductView = closeProductView;
window.openAddListingView = openAddListingView;
window.closeAddListingView = closeAddListingView;
window.openMyListingsView = openMyListingsView;
window.closeMyListingsView = closeMyListingsView;
window.openChatsView = openChatsView;
window.closeChatsView = closeChatsView;
window.openDepartmentOrdersView = openDepartmentOrdersView;
window.closeDepartmentOrdersView = closeDepartmentOrdersView;
window.openSellerStorefront = openSellerStorefront;
window.closeSellerStorefront = closeSellerStorefront;
window.openBuyRequestsView = openBuyRequestsView;
window.closeBuyRequestsView = closeBuyRequestsView;
window.openProfileView = openProfileView;
window.closeProfileView = closeProfileView;
window.openFavoritesView = openFavoritesView;
window.closeFavoritesView = closeFavoritesView;
window.toggleFavorite = toggleFavorite;
window.saveProfileChanges = saveProfileChanges;
