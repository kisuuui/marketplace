// ==========================================
// 1. CONFIGURATION & INITIALIZATION
// ==========================================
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

// Global States
let authMode = 'login'; 
let allItemsData = []; 
let activeCategory = 'all'; 

// ==========================================
// 2. AUTHENTICATION & UI SYNC
// ==========================================
auth.onAuthStateChanged(async (user) => {
    const loginModal = document.getElementById('login-modal');
    if (user) {
        if (loginModal) loginModal.classList.add('hidden');
        try {
            const userDoc = await db.collection('users').doc(user.uid).get();
            syncUserUI(user, userDoc.data());
        } catch (error) {
            console.error("Sync Error:", error);
        }
        updateFavoriteCount(user.uid);
        initMarketplace();
    } else {
        if (loginModal) loginModal.classList.remove('hidden');
    }
});

function syncUserUI(user, userData) {
    const name = userData?.name || user.email.split('@')[0];
    const role = userData?.userType || 'Student';
    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=852221&color=fff&bold=true`;

    const navAvatar = document.getElementById('user-avatar');
    if (navAvatar) navAvatar.src = avatarUrl;

    const dropdownName = document.getElementById('user-display-name');
    const dropdownAvatar = document.getElementById('dropdown-avatar');
    if (dropdownName) dropdownName.innerText = name;
    if (dropdownAvatar) dropdownAvatar.src = avatarUrl;

    if (window.lucide) lucide.createIcons();
}

// ==========================================
// 3. MARKETPLACE DATA ENGINE
// ==========================================
async function initMarketplace() {
    const feed = document.getElementById('market-feed');
    if (!feed) return;

    feed.innerHTML = '<div class="col-span-full py-20 text-center text-gray-400 animate-pulse uppercase font-black tracking-widest">Scanning Campus Collections...</div>';

    try {
        // 1. Fetch both collections
        const [nestedSnapshot, topLevelSnapshot] = await Promise.all([
            db.collectionGroup('listings').get(),
            db.collection('products').get()
        ]);

        // 2. Clear the list (Start fresh)
        allItemsData = []; 

        // 3. Process Nested Items
        nestedSnapshot.forEach(doc => {
            const data = doc.data();
            allItemsData.push({ 
                id: doc.id, 
                ...data, 
                displayVendor: data.Recipient || data.vendorName || "Department Item" 
            });
        });

        // 4. Process Top-Level Items
        topLevelSnapshot.forEach(doc => {
            const data = doc.data();
            allItemsData.push({ 
                id: doc.id, 
                ...data, 
                displayVendor: data.Recipient || data.vendorName || "General" 
            });
        });

        // 5. Sort by Date (Newest First)
        allItemsData.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

        // ==========================================
        // 6. UPDATE UI BADGES (DO THIS AFTER DATA IS LOADED)
        // ==========================================
        
        // Update Total Items Count
        const totalBadge = document.getElementById('total-count-badge');
        if (totalBadge) totalBadge.innerText = allItemsData.length;

        // Update Specific Department Counts
        document.querySelectorAll('.dept-count').forEach(badge => {
            const deptName = badge.getAttribute('data-dept');
            const count = allItemsData.filter(item => 
                item.Category === deptName || item.displayVendor === deptName
            ).length;
            badge.innerText = count;
        });

        // 7. Finally, Render to the screen
        applyFilters(); 

    } catch (error) {
        console.error("Marketplace Load Error:", error);
        feed.innerHTML = `<div class="col-span-full py-20 text-center text-red-500 font-bold">Error: ${error.message}</div>`;
    }
}

async function updateFavoriteCount(uid) {
    if (!uid) return;

    try {
        const snapshot = await db.collection('user-favorites').doc(uid).collection('favorites').get();
        const total = snapshot.size;

        // Update the Main Navigation heart
        const navBadge = document.getElementById('favorite-count');
        if (navBadge) navBadge.innerText = total;

        // Update the Full Product View heart
        const modalBadge = document.getElementById('full-view-fav-count');
        if (modalBadge) modalBadge.innerText = total;

        console.log("Syncing Favorites Total:", total);
    } catch (e) {
        console.error("Count Update Error:", e);
    }
}
        



// ==========================================
// 4. FILTERING & RENDERING
// ==========================================
function applyFilters() {
    const searchVal = document.getElementById('global-search').value.toLowerCase();
    const filtered = allItemsData.filter(item => {
        const matchesSearch = !searchVal || 
                              item.Product?.toLowerCase().includes(searchVal) || 
                              item.displayVendor?.toLowerCase().includes(searchVal);
        const matchesDept = activeCategory === 'all' || 
                            item.Category === activeCategory || 
                            item.displayVendor === activeCategory;
        return matchesSearch && matchesDept;
    });
    renderMarketplace(filtered);
}

function renderMarketplace(items) {
    const feed = document.getElementById('market-feed');
    feed.innerHTML = '';
    if (items.length === 0) {
        feed.innerHTML = `<div class="col-span-full py-20 text-center text-gray-400 italic uppercase font-bold tracking-widest opacity-50">Empty Stall... No items found</div>`;
        return;
    }
    items.forEach(item => {
    const itemData = JSON.stringify(item).replace(/"/g, '&quot;');
    
    feed.innerHTML += `
        <div onclick="openProductView(${itemData})" class="product-card bg-white dark:bg-dark-card rounded-[2.5rem] overflow-hidden border border-transparent hover:border-primary/20 p-4 group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300">
            <div class="aspect-square bg-gray-100 dark:bg-dark-bg rounded-[2rem] mb-5 overflow-hidden">
                <img src="${item.Image || 'https://via.placeholder.com/400'}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
            </div>
            <div class="px-2 pb-2">
                <p class="text-[10px] font-black text-primary uppercase tracking-widest mb-2">${item.displayVendor}</p>
                <h3 class="font-bold text-sm line-clamp-1 dark:text-white">${item.Product}</h3>
                <div class="flex justify-between items-center mt-4">
                    <span class="font-black text-base dark:text-white">₱${Number(item.Price || 0).toLocaleString()}</span>
                    
                    <button onclick="event.stopPropagation(); toggleFavorite(${itemData})" 
                            class="w-10 h-10 bg-slate-50 dark:bg-dark-bg text-slate-400 rounded-xl flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all">
                        <i data-lucide="heart" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        </div>`;
});
    if (window.lucide) lucide.createIcons();
}

// ==========================================
// 5. OVERLAYS & VIEWS
// ==========================================
async function openProductView(item) {
    const view = document.getElementById('full-product-view');
    
    // 1. Map Firestore Data to UI
    document.getElementById('full-view-image').src = item.Image || '';
    // If you have the thumbnail in your HTML, keep this:
    const thumb = document.getElementById('thumb-1');
    if (thumb) thumb.src = item.Image || '';

    document.getElementById('full-view-title').innerText = item.Product || 'Unnamed Item';
    document.getElementById('full-view-price').innerText = `₱${Number(item.Price || 0).toLocaleString()}`;
    document.getElementById('full-view-description').innerText = item.Description || "No description provided.";
    
    const ownerName = item.Recipient || "Department Item";
    document.getElementById('full-view-vendor-tag').innerText = item.Category || "Department Item";
    document.getElementById('full-view-vendor-name').innerText = ownerName;
    document.getElementById('full-view-vendor-icon').innerText = ownerName.charAt(0);

    // 2. Setup the "Save to Favorites" Button Logic
    const favBtn = document.getElementById('full-view-fav-btn');
    if (favBtn) {
        // Reset the button to default state every time a new product is opened
        favBtn.innerHTML = `<i data-lucide="heart" class="w-5 h-5"></i><span>Save to Favorites</span>`;
        favBtn.className = "flex-1 bg-white border-2 border-slate-100 text-slate-400 py-5 rounded-2xl font-black hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all flex items-center justify-center gap-3 group";

        // Check if already favorited to give immediate visual feedback
        const user = auth.currentUser;
        if (user) {
            const favDoc = await db.collection('user-favorites').doc(user.uid).collection('favorites').doc(item.id).get();
            if (favDoc.exists) {
                favBtn.classList.add('text-red-500', 'bg-red-50', 'border-red-100');
                favBtn.querySelector('span').innerText = "Saved to Lounge";
            }
        }

        // Link the click event
        favBtn.onclick = (e) => {
            e.stopPropagation();
            toggleFavorite(item); // Using the whole item object for our nested path
            
            const user = auth.currentUser;
            if (user) {
            updateFavoriteCount(user.uid);

            // Toggle visual state
            const isSaved = favBtn.classList.contains('text-red-500');
            if (isSaved) {
                favBtn.classList.remove('text-red-500', 'bg-red-50', 'border-red-100');
                favBtn.querySelector('span').innerText = "Save to Favorites";
            } else {
                favBtn.classList.add('text-red-500', 'bg-red-50', 'border-red-100');
                favBtn.querySelector('span').innerText = "Saved to Lounge";
            }
        };
    }

    // 3. Show View
    view.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    
    // Refresh icons so the heart shows up
    if (window.lucide) lucide.createIcons();
    }
}

function closeProductView() {
    document.getElementById('full-product-view').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

async function openProfileView() {
    const user = auth.currentUser;
    if (!user) return;
    try {
        const userDoc = await db.collection('users').doc(user.uid).get();
        const userData = userDoc.data();
        document.getElementById('edit-name').value = userData?.name || "";
        document.getElementById('edit-phone').value = userData?.phone || "";
        document.getElementById('edit-email').value = user.email;
        document.getElementById('profile-view-overlay').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    } catch (e) { console.error(e); }
}

function closeProfileView() {
    document.getElementById('profile-view-overlay').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

// --- FAVORITES DRAWER ENGINE ---

async function openFavoritesView() {
    const user = auth.currentUser;
    if (!user) return alert("Please sign in to view your favorites!");

    const overlay = document.getElementById('favorites-drawer-overlay');
    const container = document.getElementById('favorites-list-container');
    
    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    
    container.innerHTML = '<div class="py-20 text-center text-slate-400 animate-pulse font-bold uppercase text-[10px] tracking-widest">Accessing your collection...</div>';

    try {
        // 1. FIX: Changed path from 'users' to 'user-favorites' to match your rules
        const favSnapshot = await db.collection('user-favorites')
                                    .doc(user.uid)
                                    .collection('favorites')
                                    .orderBy('addedAt', 'desc') // Ensure this matches your data
                                    .get();

        if (favSnapshot.empty) {
            container.innerHTML = `
                <div class="py-20 text-center space-y-4 opacity-20">
                    <i data-lucide="heart-off" class="w-12 h-12 mx-auto"></i>
                    <p class="text-xs font-black uppercase tracking-widest">Your lounge is empty</p>
                </div>`;
        } else {
            container.innerHTML = '';
            
            favSnapshot.forEach(doc => {
                const item = doc.data();
                const itemId = doc.id;
                
                // We recreate the item object so it can still be opened in the Product View
                const itemData = JSON.stringify({ id: itemId, ...item }).replace(/"/g, '&quot;');
                
                container.innerHTML += `
                    <div class="group flex items-center gap-5 p-4 bg-white rounded-3xl border border-slate-100 hover:border-primary/20 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300">
                        <div onclick="openProductView(${itemData})" class="w-20 h-20 bg-slate-50 rounded-2xl overflow-hidden cursor-pointer flex-shrink-0">
                            <img src="${item.Image || 'https://placehold.co/400'}" class="w-full h-full object-cover">
                        </div>
                        <div class="flex-1 min-w-0">
                            <h4 onclick="openProductView(${itemData})" class="font-black text-slate-800 text-sm truncate cursor-pointer hover:text-primary transition-colors">${item.Product || 'Item'}</h4>
                            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">${item.displayVendor || 'SCC Vendor'}</p>
                            <p class="text-primary font-black text-sm mt-2">₱${Number(item.Price || 0).toLocaleString()}</p>
                        </div>
                        <button onclick="toggleFavorite({id: '${itemId}'})" class="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm flex-shrink-0">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>`;
            });
        }
        
        if (window.lucide) lucide.createIcons();

    } catch (e) {
        console.error("Error loading favorites:", e);
        // If it still says permission denied, check the "Relaxed Rules" below
        container.innerHTML = `<div class="py-20 text-center text-red-500 text-xs font-bold uppercase">Permission Error: Check Firestore Rules</div>`;
    }
}

function closeFavoritesView() {
    document.getElementById('favorites-drawer-overlay').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

window.toggleFavorite = async function(item) { // Pass the whole item object
    const user = auth.currentUser;
    if (!user) return alert("Sign in first!");

    // FIX: Change 'users' to 'user-favorites' to match your rules
    const favRef = db.collection('user-favorites')
                    .doc(user.uid)
                    .collection('favorites')
                    .doc(item.id || item); // Handles both object and ID

    const doc = await favRef.get();

    if (doc.exists) {
        await favRef.delete();
        console.log("Removed from favorites");
    } else {
        // PRO TIP: Save the details here so the list is fast!
        await favRef.set({
            Product: item.Product || "Unnamed Item",
            Price: item.Price || 0,
            Image: item.Image || "",
            addedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        console.log("Saved to nested lounge");
    }

    // UPDATE UI
    updateFavoriteCount(user.uid);
    
    if (!document.getElementById('favorites-drawer-overlay').classList.contains('hidden')) {
        loadFavoritesList(); 
    }
};

// ==========================================
// 6. MASTER EVENT LISTENERS & DOM
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    
    // A. Profile Dropdown Toggle (Handles multiple triggers if they exist)
    const profileDropdown = document.getElementById('profile-dropdown');
    
    // We use querySelectorAll in case you have a mobile and desktop avatar
    document.querySelectorAll('[id^="profile-trigger"]').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            profileDropdown?.classList.toggle('hidden');
        });
    });

    // Close dropdown on outside click
    document.addEventListener('click', () => {
        profileDropdown?.classList.add('hidden');
    });

    // B. Logout Logic
    document.getElementById('logout-btn')?.addEventListener('click', () => {
        auth.signOut().then(() => location.reload());
    });

    // C. Search Input
    document.getElementById('global-search')?.addEventListener('input', applyFilters);

    // D. Category Sidebar Logic
    document.querySelectorAll('.category-item').forEach(item => {
        item.addEventListener('click', function() {
            const cat = this.getAttribute('data-category');
            
            // UI Reset
            document.querySelectorAll('.category-item').forEach(el => {
                const span = el.querySelector('span');
                const badge = el.querySelector('span:last-child');
                if (span) span.className = "text-[13px] font-bold text-gray-600 dark:text-gray-400 group-hover:text-primary";
                if (badge) badge.className = "dept-count text-[10px] bg-gray-100 dark:bg-dark-bg px-2 py-0.5 rounded-md text-gray-400";
            });

            // Set Active
            const activeSpan = this.querySelector('span');
            const activeBadge = this.querySelector('span:last-child');
            if (activeSpan) activeSpan.className = "text-[13px] font-black text-primary";
            if (activeBadge) activeBadge.className = "text-[10px] bg-primary/10 px-2 py-0.5 rounded-md text-primary font-bold";

            activeCategory = cat;
            applyFilters();
        });
    });

    // E. "All Items" Reset
    const allBtn = document.getElementById('all-items-btn');
    if (allBtn) {
        allBtn.onclick = () => {
            activeCategory = 'all';
            const searchBar = document.getElementById('global-search');
            if (searchBar) searchBar.value = '';
            document.querySelector('[data-category="all"]')?.click();
        };
    }

    const saveProfileBtn = document.getElementById('save-profile-btn');
    if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', saveProfileChanges);
    }
});

// --- GLOBAL HELPERS ---
window.addToCart = (id) => {
    const count = document.getElementById('cart-count');
    if (count) count.innerText = parseInt(count.innerText) + 1;
};

// Ensure your toggleFavorite passes the whole 'item' object
window.toggleFavorite = async function(item) {
    const user = auth.currentUser;
    if (!user) return alert("Please sign in to save favorites!");

    const favRef = db.collection('user-favorites').doc(user.uid).collection('favorites').doc(item.id);

    try {
        const doc = await favRef.get();
        if (doc.exists) {
            await favRef.delete();
            console.log("Removed from favorites");
        } else {
            await favRef.set({
                Product: item.Product,
                Price: item.Price,
                Image: item.Image,
                displayVendor: item.displayVendor || "General",
                addedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            console.log("Saved to nested lounge");
        }
        updateFavoriteCount(user.uid);
        if (!document.getElementById('favorites-drawer-overlay').classList.contains('hidden')) {
            loadFavoritesList(); 
        }
    } catch (error) {
        console.error("Favorite Path Error:", error);
    }
};

async function loadFavoritesList() {
    const user = auth.currentUser;
    const container = document.getElementById('favorites-list-container');
    if (!user || !container) return;

    try {
        const favSnapshot = await db.collection('user-favorites')
                                    .doc(user.uid)
                                    .collection('favorites')
                                    .orderBy('addedAt', 'desc')
                                    .get();

        container.innerHTML = ''; 
        if (favSnapshot.empty) {
            container.innerHTML = '<p class="text-center opacity-30 text-[10px] font-black uppercase tracking-widest py-10">No Saved Items</p>';
            return;
        }

        favSnapshot.forEach(doc => {
            const fav = doc.data();
            container.innerHTML += `
                <div class="flex items-center gap-4 p-4 bg-slate-50 dark:bg-white/5 rounded-2xl group">
                    <img src="${fav.Image}" class="w-12 h-12 rounded-lg object-cover">
                    <div class="flex-1 min-w-0">
                        <h4 class="font-bold text-sm truncate">${fav.Product}</h4>
                        <p class="text-primary font-black text-xs">₱${Number(fav.Price).toLocaleString()}</p>
                    </div>
                    <button onclick="toggleFavorite({id: '${doc.id}'})" class="text-slate-300 hover:text-red-500 transition-colors">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </div>`;
        });
        if (window.lucide) lucide.createIcons();
    } catch (e) {
        console.error("Error loading favorites:", e);
    }
}

// --- STABLE LOGIN/REGISTER HANDLER ---
document.getElementById('auth-form')?.addEventListener('submit', async (e) => {
    e.preventDefault(); // CRITICAL: Stop the browser from refreshing
    
    const email = document.getElementById('auth-email').value;
    const pass = document.getElementById('auth-pass').value;
    const btn = document.getElementById('auth-submit-btn');

    try {
        btn.disabled = true;
        btn.innerText = "Verifying...";

        if (authMode === 'login') {
            await auth.signInWithEmailAndPassword(email, pass);
            console.log("Login successful, waiting for observer...");
        } else {
            const name = document.getElementById('reg-name').value;
            const phone = document.getElementById('reg-phone').value;
            const confirmPass = document.getElementById('auth-confirm-pass').value;

            if (pass !== confirmPass) throw new Error("Passwords do not match!");
            
            const userCred = await auth.createUserWithEmailAndPassword(email, pass);
            await db.collection('users').doc(userCred.user.uid).set({
                name: name,
                email: email,
                phone: phone,
                userType: 'Student',
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            alert("Account Created!");
        }
    } catch (err) {
        console.error("Auth Error:", err.message);
        alert(err.message);
        btn.disabled = false;
        btn.innerText = authMode === 'login' ? "Sign In" : "Create Account";
    }
    // Note: We DON'T reload here. Let onAuthStateChanged handle the UI.
});



// --- profile editing logic ---
// --- PROFILE UPDATE ENGINE ---

async function saveProfileChanges() {
    const user = auth.currentUser;
    if (!user) return;

    // Get the Save Button for visual feedback
    const saveBtn = document.getElementById('save-profile-btn');
    const originalText = saveBtn.innerText;

    // 1. Gather inputs
    const newName = document.getElementById('edit-name').value.trim();
    const newPhone = document.getElementById('edit-phone').value.trim();

    if (!newName) return alert("Name cannot be empty!");

    try {
        // 2. Loading State
        saveBtn.disabled = true;
        saveBtn.innerText = "UPDATING...";

        // 3. Update Firestore
        await db.collection('users').doc(user.uid).update({
            name: newName,
            phone: newPhone,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        // 4. Update UI instantly
        // We call syncUserUI with the new data so the navbar/dropdowns refresh
        syncUserUI(user, { name: newName, phone: newPhone });

        // 5. Success Feedback
        saveBtn.innerText = "SUCCESS!";
        setTimeout(() => {
            saveBtn.innerText = originalText;
            saveBtn.disabled = false;
            closeProfileView();
        }, 1500);

    } catch (error) {
        console.error("Profile Update Error:", error);
        alert("Failed to update profile: " + error.message);
        saveBtn.disabled = false;
        saveBtn.innerText = originalText;
    }
}

function syncUserUI(user, userData) {
    const name = userData?.name || user.email.split('@')[0];
    
    // Check if user has a Cloudinary URL, otherwise fallback to Initials
    const avatarUrl = userData?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=852221&color=fff&bold=true`;

    // Update the 3 main profile images
    const avatars = ['user-avatar', 'dropdown-avatar', 'profile-edit-avatar'];
    avatars.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.src = avatarUrl;
    });

    const nameDisplay = document.getElementById('user-display-name');
    if (nameDisplay) nameDisplay.innerText = name;
}

async function uploadToCloudinary(file) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "e-marketplace"); // Your preset

    try {
        const res = await fetch(`https://api.cloudinary.com/v1_1/dokaqnqg6/image/upload`, { 
            method: "POST", 
            body: formData 
        });
        
        if (!res.ok) throw new Error("Cloudinary Upload Failed");
        const data = await res.json();
        return data.secure_url; 
    } catch (err) {
        console.error("Cloudinary Error:", err);
        throw err;
    }
}

window.saveProfileChanges = async function() {
    const user = auth.currentUser;
    if (!user) return;

    // Element references (matching your marketplace IDs)
    const nm = document.getElementById('edit-name').value;
    const ph = document.getElementById('edit-phone').value;
    const fileInput = document.getElementById('profile-upload-input'); // The hidden input
    const file = fileInput ? fileInput.files[0] : null;
    const btn = document.getElementById('save-profile-btn');

    // Visual Feedback
    const originalText = btn.textContent;
    btn.textContent = "UPDATING...";
    btn.disabled = true;

    try {
        let photoURL = null;

        // 1. Only upload if a new file was selected
        if (file) {
            photoURL = await uploadToCloudinary(file);
        }

        // 2. Prepare update data
        const updateData = {
            name: nm,
            phone: ph,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        // Only add photoURL if we actually uploaded something
        if (photoURL) updateData.photoURL = photoURL;

        // 3. Update Firestore (Targeting 'users' collection)
        await db.collection('users').doc(user.uid).update(updateData);

        // 4. Sync the UI globally (initially we use local data for speed)
        syncUserUI(user, { ...updateData, photoURL: photoURL || document.getElementById('profile-edit-avatar').src });

        alert("Profile Updated Successfully!");
        closeProfileView();

    } catch (e) {
        console.error("Save Error:", e);
        alert("Update Failed: " + e.message);
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
    }
};