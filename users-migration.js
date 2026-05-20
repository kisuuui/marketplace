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
const usersRef = db.collection('users');

const authStateEl = document.getElementById('auth-state');
const previewStateEl = document.getElementById('preview-state');
const logOutputEl = document.getElementById('log-output');
const previewBtn = document.getElementById('preview-btn');
const runBtn = document.getElementById('run-btn');
const loginEmailEl = document.getElementById('login-email');
const loginPasswordEl = document.getElementById('login-password');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');

let previewRows = [];

function log(message) {
    logOutputEl.textContent = message;
}

function formatPreviewRow(item) {
    return [
        `UID: ${item.uid}`,
        `  beforeKeys: ${item.beforeKeys.join(', ') || '(empty)'}`,
        `  after: ${JSON.stringify(item.after, null, 2).replace(/\n/g, '\n  ')}`,
    ].join('\n');
}

function normalizeUserData(uid, data) {
    return {
        name: data.name ?? null,
        email: data.email ?? null,
        phone: data.phone ?? null,
        profileImage: data.profileImage ?? data.photoURL ?? null,
        role: data.role ?? null,
        Status: data.Status ?? data.status ?? null,
        uid: data.uid ?? uid,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        usertype: data.usertype ?? data.userType ?? null,
        verified: data.verified ?? null
    };
}

async function buildPreview() {
    previewBtn.disabled = true;
    runBtn.disabled = true;
    previewStateEl.textContent = 'Loading users...';
    log('Scanning users collection...');

    try {
        const snapshot = await usersRef.get();
        previewRows = snapshot.docs.map((doc) => {
            const data = doc.data() || {};
            const after = normalizeUserData(doc.id, data);

            return {
                uid: doc.id,
                beforeKeys: Object.keys(data),
                after: {
                    ...after,
                    updatedAt: 'SERVER_TIMESTAMP'
                }
            };
        });

        previewStateEl.textContent = `${previewRows.length} document(s) ready`;
        runBtn.disabled = previewRows.length === 0;

        if (previewRows.length === 0) {
            log('No user documents were found in the collection.');
            return;
        }

        const sample = previewRows.slice(0, 5).map(formatPreviewRow).join('\n\n');
        const suffix = previewRows.length > 5
            ? `\n\n...and ${previewRows.length - 5} more document(s).`
            : '';
        log(sample + suffix);
    } catch (error) {
        previewStateEl.textContent = 'Preview failed';
        log(`Preview failed:\n${error.message}`);
    } finally {
        previewBtn.disabled = false;
    }
}

async function runMigration() {
    if (!previewRows.length) {
        log('Run a preview first so we know what will be migrated.');
        return;
    }

    const confirmed = window.confirm(
        'This will overwrite every users document so only the target schema remains. Continue?'
    );

    if (!confirmed) return;

    previewBtn.disabled = true;
    runBtn.disabled = true;
    previewStateEl.textContent = 'Running migration...';
    log('Writing normalized user documents...');

    try {
        const snapshot = await usersRef.get();
        const docs = snapshot.docs;

        for (let i = 0; i < docs.length; i += 1) {
            const doc = docs[i];
            const normalized = normalizeUserData(doc.id, doc.data() || {});
            await usersRef.doc(doc.id).set(normalized, { merge: false });
            log(`Updated ${i + 1} of ${docs.length}: ${doc.id}`);
        }

        previewStateEl.textContent = `Migration complete for ${docs.length} document(s)`;
        log(`Migration complete.\n\nUpdated ${docs.length} user document(s) in users.`);
    } catch (error) {
        previewStateEl.textContent = 'Migration failed';
        log(`Migration failed:\n${error.message}`);
    } finally {
        previewBtn.disabled = false;
        runBtn.disabled = false;
    }
}

auth.onAuthStateChanged((user) => {
    if (user) {
        authStateEl.textContent = `${user.email || user.uid}`;
        previewBtn.disabled = false;
        loginBtn.disabled = false;
        logoutBtn.disabled = false;
        return;
    }

    authStateEl.innerHTML = '<span class="bad">No Firebase user is signed in yet.</span>';
    previewBtn.disabled = true;
    runBtn.disabled = true;
    previewStateEl.textContent = 'Sign in required';
    loginBtn.disabled = false;
    logoutBtn.disabled = false;
    log('Sign in with a Firebase account that has permission to update the users collection, then run a preview.');
});

async function signIn() {
    const email = loginEmailEl.value.trim();
    const password = loginPasswordEl.value;

    if (!email || !password) {
        log('Enter your Firebase email and password first.');
        return;
    }

    loginBtn.disabled = true;
    log('Signing in...');

    try {
        await auth.signInWithEmailAndPassword(email, password);
        log('Sign-in successful. You can preview the migration now.');
    } catch (error) {
        log(`Sign-in failed:\n${error.message}`);
    } finally {
        loginBtn.disabled = false;
    }
}

async function signOut() {
    logoutBtn.disabled = true;

    try {
        await auth.signOut();
        log('Signed out.');
    } catch (error) {
        log(`Sign-out failed:\n${error.message}`);
    } finally {
        logoutBtn.disabled = false;
    }
}

previewBtn.addEventListener('click', buildPreview);
runBtn.addEventListener('click', runMigration);
loginBtn.addEventListener('click', signIn);
logoutBtn.addEventListener('click', signOut);
