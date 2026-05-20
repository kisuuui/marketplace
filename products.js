// Parse URL Parameters
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');
const source = urlParams.get('source'); // 'nested' or 'general'
const vendorId = urlParams.get('vendor'); // only for nested items

async function loadProductDetails() {
    if (!productId) {
        alert("Product not found!");
        window.location.href = "index.html";
        return;
    }

    try {
        let productData = null;

        // Determine path based on source
        if (source === 'nested' && vendorId) {
            const doc = await db.collection('Vendor-product')
                                .doc(vendorId)
                                .collection('listings')
                                .doc(productId)
                                .get();
            productData = doc.data();
        } else {
            const doc = await db.collection('products').doc(productId).get();
            productData = doc.data();
        }

        if (!productData) throw new Error("Item does not exist in the database.");

        // Populate UI (Using your Firestore keys: Product, Price, Image, Description)
        document.getElementById('detail-title').innerText = productData.Product || "Unnamed Item";
        document.getElementById('detail-price').innerText = `₱${Number(productData.Price || 0).toLocaleString()}`;
        document.getElementById('detail-image').src = productData.Image || 'https://via.placeholder.com/600';
        document.getElementById('detail-description').innerText = productData.Description || "No description provided for this campus item.";
        document.getElementById('detail-vendor-badge').innerText = productData.vendorName || "General Listing";

        // Fetch Vendor Profile for the Owner Card
        if (vendorId || productData.sellerId) {
            const sellerId = vendorId || productData.sellerId;
            const sellerDoc = await db.collection('users').doc(sellerId).get();
            if (sellerDoc.exists) {
                const sellerData = sellerDoc.data();
                document.getElementById('vendor-name').innerText = sellerData.name || "Campus Vendor";
                const joinedText = sellerData.updatedAt?.seconds
                    ? `Updated ${new Date(sellerData.updatedAt.seconds * 1000).toLocaleDateString()}`
                    : 'Marketplace member';
                document.getElementById('vendor-meta').innerText = joinedText;
                document.getElementById('vendor-pfp').src = `https://ui-avatars.com/api/?name=${encodeURIComponent(sellerData.name)}&background=852221&color=fff`;
            }
        }

        if (window.lucide) lucide.createIcons();

    } catch (error) {
        console.error("Error loading product:", error);
        document.getElementById('detail-title').innerText = "Error Loading Item";
    }
}

// Run on load
window.onload = loadProductDetails;
