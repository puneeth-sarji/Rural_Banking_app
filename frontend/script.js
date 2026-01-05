// Basic config
const API_BASE = 'http://localhost:3000/api';

// ======================== STORAGE UTILITIES ========================
function saveUser(user) { localStorage.setItem('user', JSON.stringify(user)); }
function getUser() { const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null; }
function saveReceipt(data) { localStorage.setItem('receipt', JSON.stringify(data)); }
function getReceipt() { const r = localStorage.getItem('receipt'); return r ? JSON.parse(r) : null; }

// ======================== UI HELPERS ========================
function showLoading(elementId, show = true) {
    const el = document.getElementById(elementId);
    if (el) el.style.display = show ? 'block' : 'none';
}

function setButtonLoading(buttonId, loading = true) {
    const btn = document.getElementById(buttonId);
    if (btn) {
        btn.disabled = loading;
        btn.style.opacity = loading ? '0.6' : '1';
        btn.textContent = loading ? '⏳ ' + getTranslation('pleaseWait') : btn.dataset.originalText || btn.textContent;
    }
}

function showMessage(elementId, message, type = 'error') {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = message;
        el.style.color = type === 'error' ? '#ff6b6b' : '#4caf50';
        el.style.display = 'block';
    }
}

function getTranslation(key) {
    const lang = getCurrentLanguage();
    return (translations[lang] && translations[lang][key]) || (translations.en && translations.en[key]) || key;
}

// ======================== ACCESSIBILITY ========================
function addAccessibilityFeatures() {
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(btn => {
        if (!btn.getAttribute('aria-label')) {
            btn.setAttribute('aria-label', btn.textContent || btn.dataset.translate);
        }
        // Enhanced keyboard support
        btn.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                btn.click();
            }
        });
    });

    // ARIA labels for form inputs
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        const label = input.previousElementSibling;
        if (label && !input.getAttribute('aria-label')) {
            input.setAttribute('aria-label', label.textContent || input.placeholder);
        }
    });

    // High contrast mode support
    if (window.matchMedia('(prefers-contrast: more)').matches) {
        document.body.style.filter = 'contrast(1.2)';
    }

    // Text size adjustment (localStorage preference)
    const savedFontSize = localStorage.getItem('fontSize') || '1';
    document.body.style.fontSize = `${parseFloat(savedFontSize) * 16}px`;
}

// ======================== SESSION MANAGEMENT ========================
function startSessionTimeout() {
    const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes
    let timeoutId;

    function resetTimer() {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            localStorage.removeItem('user');
            localStorage.removeItem('receipt');
            alert(getTranslation('accountLocked'));
            window.location.href = 'login.html';
        }, SESSION_TIMEOUT);
    }

    // Reset timer on user activity
    ['mousedown', 'keydown', 'scroll', 'touchstart'].forEach(event => {
        document.addEventListener(event, resetTimer);
    });

    resetTimer();
}

// ======================== LOGOUT ========================
function logout() {
    try {
        localStorage.removeItem('user');
        localStorage.removeItem('receipt');
        localStorage.removeItem('sessionStartTime');
    } catch (_) { }
    window.location.href = 'login.html';
}

// ======================== AUTHENTICATION ========================

// Toggle between login and signup forms
function toggleForms() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    if (loginForm.style.display === 'none') {
        loginForm.style.display = 'block';
        signupForm.style.display = 'none';
    } else {
        loginForm.style.display = 'none';
        signupForm.style.display = 'block';
    }
}

// Enhanced signup with KYC details
async function signupExtended() {
    const name = document.getElementById('signupName').value.trim();
    const pin = document.getElementById('signupPin').value.trim();
    const aadhar = document.getElementById('aadhar').value.trim();
    const mobile = document.getElementById('mobile').value.trim();
    const email = document.getElementById('email').value.trim();
    const address = document.getElementById('address').value.trim();
    const city = document.getElementById('city').value.trim();
    const state = document.getElementById('state').value.trim();
    const pincode = document.getElementById('pincode').value.trim();
    const messageEl = document.getElementById('message');
    const lang = getCurrentLanguage();
    const t = translations[lang] || translations.en;

    // Validation
    if (!name || !pin) {
        showMessage('message', t.validationError || 'Name and PIN are required', 'error');
        return;
    }

    if (!/^\d{4,6}$/.test(pin)) {
        showMessage('message', 'PIN must be 4-6 digits', 'error');
        return;
    }

    if (aadhar && !/^\d{12}$/.test(aadhar.replace(/\s/g, ''))) {
        showMessage('message', 'Aadhar must be 12 digits', 'error');
        return;
    }

    try {
        const signupBtn = document.querySelector('button[onclick="signupExtended()"]');
        signupBtn.disabled = true;
        showMessage('message', t.pleaseWait || 'Creating account...');

        const res = await fetch(`${API_BASE}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                name, 
                pin,
                aadharNumber: aadhar || null,
                mobileNumber: mobile || null,
                email: email || null,
                address: address || null,
                city: city || null,
                state: state || null,
                pincode: pincode || null
            })
        });

        const data = await res.json();

        if (res.ok) {
            saveUser(data.user);
            showMessage('message', t.transactionSuccess || 'Account created successfully!', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1500);
        } else {
            showMessage('message', data.message || t.serverError, 'error');
            signupBtn.disabled = false;
        }
    } catch (e) {
        console.error(e);
        showMessage('message', t.networkError || 'Network error', 'error');
        document.querySelector('button[onclick="signupExtended()"]').disabled = false;
    }
}

// Simple login/signup (original)
async function signup() {
    const nameEl = document.getElementById('name');
    const pinEl = document.getElementById('pin');
    const messageEl = document.getElementById('message');
    const signupBtn = document.querySelector('button[onclick="signup()"]');

    const name = nameEl.value.trim();
    const pin = pinEl.value.trim();
    const lang = getCurrentLanguage();
    const t = translations[lang] || translations.en;

    // Validation
    if (!name || !pin) {
        showMessage('message', t.validationError, 'error');
        return;
    }

    if (!/^\d{4,6}$/.test(pin)) {
        showMessage('message', 'PIN must be 4-6 digits', 'error');
        return;
    }

    try {
        signupBtn.disabled = true;
        signupBtn.dataset.originalText = signupBtn.textContent;
        showMessage('message', t.pleaseWait);

        const res = await fetch(`${API_BASE}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, pin })
        });

        const data = await res.json();

        if (res.ok) {
            saveUser(data.user);
            showMessage('message', t.transactionSuccess, 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1500);
        } else {
            showMessage('message', data.message || t.serverError, 'error');
            signupBtn.disabled = false;
        }
    } catch (e) {
        console.error(e);
        showMessage('message', t.networkError, 'error');
        signupBtn.disabled = false;
    }
}

async function login() {
    const nameEl = document.getElementById('name');
    const pinEl = document.getElementById('pin');
    const loginBtn = document.querySelector('button[onclick="login()"]');

    const name = nameEl.value.trim();
    const pin = pinEl.value.trim();
    const lang = getCurrentLanguage();
    const t = translations[lang] || translations.en;

    if (!name || !pin) {
        showMessage('message', t.validationError, 'error');
        return;
    }

    try {
        loginBtn.disabled = true;
        loginBtn.dataset.originalText = loginBtn.textContent;
        showMessage('message', t.pleaseWait);

        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, pin })
        });

        const data = await res.json();

        if (res.ok) {
            saveUser(data.user);
            localStorage.setItem('sessionStartTime', Date.now().toString());
            showMessage('message', t.transactionSuccess, 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1500);
        } else {
            const errorMsg = res.status === 403 ? t.accountLocked : (data.message || t.invalidCredentials);
            showMessage('message', errorMsg, 'error');
            loginBtn.disabled = false;
        }
    } catch (e) {
        console.error(e);
        showMessage('message', t.networkError, 'error');
        loginBtn.disabled = false;
    }
}

// ======================== DASHBOARD ========================
async function loadDashboard() {
    const user = getUser();
    if (!user) {
        const app = document.getElementById('dashboardApp');
        if (app) app.style.display = 'none';
        window.location.replace('login.html');
        return;
    }

    const app = document.getElementById('dashboardApp');
    if (app) app.style.display = '';
    // Display user info with account number
    document.getElementById('userInfo').innerHTML = `<strong>User:</strong> ${user.name} | <strong>Account #:</strong> ${user.accountNumber}`;

    startSessionTimeout();
    addAccessibilityFeatures();
    await refreshBalance();
}

async function refreshBalance() {
    const user = getUser();
    if (!user) return;
    const lang = getCurrentLanguage();
    const t = translations[lang] || translations.en;

    try {
        showMessage('balance', t.loadingBalance);
        const res = await fetch(`${API_BASE}/transactions/balance/${user.id}`);
        const data = await res.json();

        if (res.ok) {
            document.getElementById('balance').innerHTML = `<strong>₹ ${data.balance.toFixed(2)}</strong>`;
        } else {
            showMessage('balance', t.error, 'error');
        }
    } catch (e) {
        console.error(e);
        showMessage('balance', t.networkError, 'error');
    }
}

async function loadStatement() {
    const user = getUser();
    if (!user) return;
    const lang = getCurrentLanguage();
    const t = translations[lang] || translations.en;

    try {
        const list = document.getElementById('statement');
        list.innerHTML = `<li>${t.loading}</li>`;

        const res = await fetch(`${API_BASE}/transactions/statement/${user.id}`);
        const data = await res.json();
        list.innerHTML = '';

        if (!data.transactions || data.transactions.length === 0) {
            list.innerHTML = `<li>${t.noTransactions}</li>`;
            return;
        }

        data.transactions.forEach(t => {
            const li = document.createElement('li');
            const meta = t.merchant ? ` • ${t.merchant}` : (t.toName ? ` → ${t.toName}` : '');
            li.innerHTML = `<span>${t.type}${meta}</span><span>₹ ${Number(t.amount).toFixed(2)}</span>`;
            li.setAttribute('role', 'listitem');
            list.appendChild(li);
        });
    } catch (e) {
        console.error(e);
        document.getElementById('statement').innerHTML = `<li style="color: #ff6b6b;">${getTranslation('error')}</li>`;
    }
}

// ======================== TRANSACTIONS ========================
function initTransactionPage() {
    const params = new URLSearchParams(window.location.search);
    const type = params.get('type') || 'transfer';
    const lang = getCurrentLanguage();
    const t = translations[lang] || translations.en;

    const titleText = type === 'bill' ? (t.billPayment || 'Bill Payment') : (t.transfer || 'Transfer');
    document.getElementById('txnTitle').textContent = titleText;

    // Toggle optional fields
    document.getElementById('recipientRow').style.display = type === 'transfer' ? 'block' : 'none';
    document.getElementById('merchantRow').style.display = type === 'bill' ? 'block' : 'none';

    addAccessibilityFeatures();
}

async function submitTransaction(event) {
    event.preventDefault();
    const user = getUser();
    const params = new URLSearchParams(window.location.search);
    const type = params.get('type') || 'transfer';
    const amount = Number(document.getElementById('amount').value);
    const recipientName = document.getElementById('recipientName') ? document.getElementById('recipientName').value.trim() : '';
    const recipientAccountNumber = document.getElementById('recipientAccountNumber') ? document.getElementById('recipientAccountNumber').value.trim().toUpperCase() : '';
    const merchant = document.getElementById('merchant') ? document.getElementById('merchant').value.trim() : '';
    const lang = getCurrentLanguage();
    const t = translations[lang] || translations.en;

    // Validation
    if (amount <= 0) {
        alert(t.enterAmount);
        return;
    }
    if (type === 'transfer' && !recipientName && !recipientAccountNumber) {
        alert('Please enter either recipient name or account number');
        return;
    }
    if (type === 'bill' && !merchant) {
        alert(t.enterMerchant);
        return;
    }

    // Confirmation dialog
    const recipient = recipientAccountNumber ? `Account: ${recipientAccountNumber}` : recipientName;
    const confirmMsg = `${t.confirmTransaction}\n${t.confirmAmount}${amount}\n${type === 'transfer' ? t.confirmTo + ' ' + recipient : 'To: ' + merchant}`;
    if (!confirm(confirmMsg)) return;

    try {
        const confirmBtn = document.querySelector('.btn.primary');
        setButtonLoading('txnForm', true);

        const res = await fetch(`${API_BASE}/transactions/transfer`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: user.id,
                type,
                amount,
                recipientName: recipientName || null,
                recipientAccountNumber: recipientAccountNumber || null,
                merchant: merchant || null
            })
        });

        const data = await res.json();

        if (res.ok) {
            saveReceipt(data.receipt);
            alert(t.transactionSuccess);
            window.location.href = 'receipt.html';
        } else {
            const errorMsg = data.message === 'Recipient not found' ? 'Recipient/Account not found' : (data.message || t.transactionFailed);
            alert(errorMsg);
            setButtonLoading('txnForm', false);
        }
    } catch (e) {
        console.error(e);
        alert(getTranslation('networkError'));
        setButtonLoading('txnForm', false);
    }
}

// ======================== RECEIPT ========================
function loadReceipt() {
    const receipt = getReceipt();
    if (!receipt) {
        window.location.href = 'dashboard.html';
        return;
    }

    const el = document.getElementById('receipt');
    const lang = getCurrentLanguage();
    const t = translations[lang] || translations.en;

    el.innerHTML = `
        <div class="card">
            <h3 style="color: #4caf50; text-align: center;">✓ ${t.transactionSuccess}</h3>
            <p><strong>${t.transactionId}:</strong> ${receipt.transactionId}</p>
            <p><strong>${t.type}:</strong> ${receipt.type.toUpperCase()}</p>
            <p><strong>${t.amount}:</strong> ₹ ${Number(receipt.amount).toFixed(2)}</p>
            <p><strong>${t.date}:</strong> ${receipt.dateIST || new Date(receipt.date).toLocaleString()}</p>
            <p><strong>${t.balanceAfter}:</strong> ₹ ${Number(receipt.balanceAfter).toFixed(2)}</p>
        </div>
    `;

    addAccessibilityFeatures();
}

// ======================== TRANSACTION HISTORY ========================
async function loadAllTransactions() {
    const user = getUser();
    if (!user) return;
    const lang = getCurrentLanguage();
    const t = translations[lang] || translations.en;

    try {
        const list = document.getElementById('allTransactions');
        list.innerHTML = `<li>${t.loading}</li>`;

        const res = await fetch(`${API_BASE}/transactions/all/${user.id}`);
        const data = await res.json();
        list.innerHTML = '';

        if (!data.transactions || data.transactions.length === 0) {
            list.innerHTML = `<li>${t.noTransactions}</li>`;
            return;
        }

        data.transactions.forEach(txn => {
            const li = document.createElement('li');
            const fromTo = txn.fromName && txn.toName ? ` (${txn.fromName} → ${txn.toName})` : '';
            const merchant = txn.merchant ? ` • ${txn.merchant}` : '';
            li.innerHTML = `
                <div>
                    <strong>${txn.type}${fromTo}${merchant}</strong><br>
                    <small>ID: ${txn._id}</small><br>
                    <small>${txn.dateIST || new Date(txn.date).toLocaleString()}</small>
                </div>
                <div><strong>₹ ${Number(txn.amount).toFixed(2)}</strong></div>
            `;
            li.setAttribute('role', 'listitem');
            list.appendChild(li);
        });
    } catch (e) {
        console.error(e);
        document.getElementById('allTransactions').innerHTML = `<li style="color: #ff6b6b;">${getTranslation('error')}</li>`;
    }
}

async function lookupTransaction() {
    const transactionId = document.getElementById('transactionId').value.trim().toUpperCase();
    const lang = getCurrentLanguage();
    const t = translations[lang] || translations.en;

    if (!transactionId) {
        showMessage('transactionDetails', 'Please enter a transaction ID', 'error');
        return;
    }

    try {
        const details = document.getElementById('transactionDetails');
        details.innerHTML = '<div class="card"><p style="text-align: center; color: #d4af37;">Searching...</p></div>';
        
        const res = await fetch(`${API_BASE}/transactions/lookup/${transactionId}`);
        const data = await res.json();

        if (res.ok && data.transaction) {
            const txn = data.transaction;
            details.innerHTML = `
                <div class="card" style="margin-top: 12px;">
                    <h4>📄 ${t.receipt}</h4>
                    <p><strong>Transaction ID:</strong> ${txn.transactionId}</p>
                    <p><strong>Record ID:</strong> ${txn._id}</p>
                    <p><strong>${t.type}:</strong> ${txn.type.toUpperCase()}</p>
                    <p><strong>${t.amount}:</strong> ₹ ${Number(txn.amount).toFixed(2)}</p>
                    <p><strong>${t.date}:</strong> ${txn.dateIST || new Date(txn.date).toLocaleString()}</p>
                    <p><strong>Status:</strong> ${txn.status}</p>
                    ${txn.fromName ? `<p><strong>From:</strong> ${txn.fromName}</p>` : ''}
                    ${txn.toName ? `<p><strong>To:</strong> ${txn.toName}</p>` : ''}
                    ${txn.merchant ? `<p><strong>Merchant:</strong> ${txn.merchant}</p>` : ''}
                    ${txn.note ? `<p><strong>Note:</strong> ${txn.note}</p>` : ''}
                </div>
            `;
        } else {
            details.innerHTML = `<div class="card" style="margin-top: 12px; color: #ff6b6b;"><strong>${t.error}:</strong> ${data.message || t.notFound}</div>`;
        }
    } catch (e) {
        console.error(e);
        document.getElementById('transactionDetails').innerHTML = `<div class="card" style="margin-top: 12px; color: #ff6b6b;"><strong>${t.error}:</strong> ${t.networkError}</div>`;
    }
}

// ======================== ACCOUNT LOOKUP ========================
async function lookupAccountNumber() {
    const accountNumber = document.getElementById('recipientAccountNumber').value.trim().toUpperCase();
    const accountDetailsDiv = document.getElementById('accountDetails');
    const lang = getCurrentLanguage();
    const t = translations[lang] || translations.en;

    if (!accountNumber) {
        accountDetailsDiv.innerHTML = '<p style="color: #ff6b6b;">Please enter an account number</p>';
        return;
    }

    try {
        accountDetailsDiv.innerHTML = '<p style="color: #666;">Looking up account...</p>';

        const res = await fetch(`${API_BASE}/auth/account/${accountNumber}`);
        const data = await res.json();

        if (res.ok) {
            const user = data.user;
            accountDetailsDiv.innerHTML = `
                <div style="background: #f0f8ff; padding: 10px; border-radius: 5px; margin-top: 10px;">
                    <p><strong>Name:</strong> ${user.name}</p>
                    <p><strong>Account #:</strong> ${user.accountNumber}</p>
                    <p style="color: #4caf50;"><strong>✓ Account found</strong></p>
                </div>
            `;
        } else {
            accountDetailsDiv.innerHTML = '<p style="color: #ff6b6b;">❌ Account not found. Please check the account number.</p>';
        }
    } catch (e) {
        console.error(e);
        accountDetailsDiv.innerHTML = '<p style="color: #ff6b6b;">Error looking up account. Please try again.</p>';
    }
}

// ======================== PAGE INITIALIZATION ========================
document.addEventListener('DOMContentLoaded', () => {
    addAccessibilityFeatures();
});
