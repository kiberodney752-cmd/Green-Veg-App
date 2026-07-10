const products = [
  { id: 1, name: 'Organic Spinach', price: 4.99, description: 'Fresh baby spinach, perfect for salads and smoothies.' },
  { id: 2, name: 'Local Tomatoes', price: 3.49, description: 'Ripe, juicy tomatoes sourced from nearby farms.' },
  { id: 3, name: 'Carrots', price: 2.99, description: 'Crunchy orange carrots full of vitamins.' },
  { id: 4, name: 'Broccoli', price: 3.99, description: 'Farm-fresh broccoli florets ready to steam or roast.' },
  { id: 5, name: 'Bell Peppers', price: 4.79, description: 'Colorful peppers for salads, stir-fry, and snacks.' },
];

const cart = new Map();
const productGrid = document.getElementById('product-grid');
const cartPanel = document.getElementById('cart-panel');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const viewCartButton = document.getElementById('view-cart-button');
const closeCartButton = document.getElementById('close-cart');
const checkoutButton = document.getElementById('checkout-button');
const orderForm = document.getElementById('order-form');
const orderMessage = document.getElementById('order-message');
const customerName = document.getElementById('customer-name');
const customerPhone = document.getElementById('customer-phone');
const customerAddress = document.getElementById('customer-address');
const paymentMethod = document.getElementById('payment-method');
const mpesaPhone = document.getElementById('mpesa-phone');
const mpesaNumberField = document.getElementById('mpesa-number-field');
const commissionAmountLabel = document.getElementById('commission-amount');
const commissionRecipientLabel = document.getElementById('commission-recipient');

const commissionAmount = 150;
const commissionRecipient = '0796985061';
const loginButton = document.getElementById('login-button');
const loginPanel = document.getElementById('login-panel');
const loginForm = document.getElementById('login-form');
const loginEmail = document.getElementById('login-email');
const loginPhone = document.getElementById('login-phone');
const loginLocation = document.getElementById('login-location');
const userGreeting = document.getElementById('user-greeting');
const locationNote = document.getElementById('location-note');
const locationMap = document.getElementById('location-map');
const mapPreview = document.getElementById('map-preview');

let currentUser = null;

function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}

function togglePaymentFields() {
  if (paymentMethod.value === 'mpesa') {
    mpesaNumberField.classList.remove('hidden');
    mpesaPhone.required = true;
  } else {
    mpesaNumberField.classList.add('hidden');
    mpesaPhone.required = false;
  }
}

function isValidMpesaNumber(value) {
  return /^\+?2547\d{8}$/.test(value.trim());
}

function isValidUserPhone(value) {
  return /^\+?2547\d{8}$/.test(value.trim());
}

function saveUser(user) {
  currentUser = user;
  localStorage.setItem('greenVegUser', JSON.stringify(user));
  updateUserUI();
  updateMapPreview(user.location);
}

function loadUser() {
  const stored = localStorage.getItem('greenVegUser');
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch (error) {
    return null;
  }
}

function updateUserUI() {
  if (currentUser) {
    userGreeting.textContent = `Hello, ${currentUser.email.split('@')[0]}!`;
    loginButton.textContent = 'Edit profile';
    locationNote.classList.remove('hidden');
  } else {
    userGreeting.textContent = 'Welcome, Guest';
    loginButton.textContent = 'Login';
    locationNote.classList.add('hidden');
    mapPreview.classList.add('hidden');
  }
  commissionAmountLabel.textContent = `Ksh ${commissionAmount}`;
  commissionRecipientLabel.textContent = commissionRecipient;
}

function toggleLoginPanel(show = null) {
  const isHidden = loginPanel.classList.contains('hidden');
  const shouldShow = show !== null ? show : isHidden;
  if (shouldShow) {
    loginPanel.classList.remove('hidden');
    loginPanel.scrollIntoView({ behavior: 'smooth' });
  } else {
    loginPanel.classList.add('hidden');
  }
}

function updateMapPreview(location) {
  if (!location) {
    mapPreview.classList.add('hidden');
    locationMap.src = '';
    return;
  }

  const query = encodeURIComponent(location);
  locationMap.src = `https://maps.google.com/maps?q=${query}&output=embed`;
  mapPreview.classList.remove('hidden');
}

loginButton.addEventListener('click', () => toggleLoginPanel());

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const email = loginEmail.value.trim();
  const phone = loginPhone.value.trim();
  const location = loginLocation.value.trim();

  if (!email || !phone || !location) {
    alert('Please enter your email, phone, and delivery location.');
    return;
  }

  if (!isValidUserPhone(phone)) {
    alert('Enter a valid phone number in the format +2547XXXXXXXX.');
    return;
  }

  saveUser({ email, phone, location });
  toggleLoginPanel(false);
});

loginLocation.addEventListener('input', () => updateMapPreview(loginLocation.value));

function renderProducts() {
  productGrid.innerHTML = '';

  products.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'product-card';

    card.innerHTML = `
      <div>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
      </div>
      <div class="price">${formatPrice(product.price)}</div>
      <button class="button button-primary" data-id="${product.id}">Add to cart</button>
    `;

    productGrid.appendChild(card);
  });
}

function renderCart() {
  cartItems.innerHTML = '';

  if (cart.size === 0) {
    cartItems.innerHTML = '<p>Your cart is empty. Add some fresh vegetables!</p>';
    cartTotal.textContent = formatPrice(0);
    orderForm.classList.add('hidden');
    return;
  }

  orderForm.classList.remove('hidden');
  let total = 0;

  cart.forEach((quantity, id) => {
    const product = products.find((item) => item.id === id);
    if (!product) return;

    total += product.price * quantity;

    const item = document.createElement('div');
    item.className = 'cart-item';
    item.innerHTML = `
      <div class="cart-item-info">
        <strong>${product.name}</strong>
        <span>${formatPrice(product.price)} × ${quantity}</span>
      </div>
      <div class="cart-item-controls">
        <button class="button button-secondary" data-action="decrease" data-id="${id}">-</button>
        <button class="button button-secondary" data-action="increase" data-id="${id}">+</button>
        <button class="button button-link" data-action="remove" data-id="${id}">Remove</button>
      </div>
    `;

    cartItems.appendChild(item);
  });

  cartTotal.textContent = formatPrice(total);
}

function updateCart(id, delta) {
  const current = cart.get(id) || 0;
  const next = current + delta;

  if (next <= 0) {
    cart.delete(id);
  } else {
    cart.set(id, next);
  }

  renderCart();
}

function addItemToCart(id) {
  const current = cart.get(id) || 0;
  cart.set(id, current + 1);
  renderCart();
}

productGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;

  const id = Number(button.dataset.id);
  addItemToCart(id);
  cartPanel.classList.remove('hidden');
});

cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === 'increase') {
    updateCart(id, 1);
  } else if (action === 'decrease') {
    updateCart(id, -1);
  } else if (action === 'remove') {
    cart.delete(id);
    renderCart();
  }
});

viewCartButton.addEventListener('click', () => {
  cartPanel.classList.toggle('hidden');
});

closeCartButton.addEventListener('click', () => {
  cartPanel.classList.add('hidden');
});

checkoutButton.addEventListener('click', () => {
  if (cart.size === 0) {
    alert('Please add at least one item to your cart before checkout.');
    return;
  }

  orderForm.scrollIntoView({ behavior: 'smooth' });
});

orderForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (cart.size === 0) {
    alert('Your cart is empty. Add vegetables before placing an order.');
    return;
  }

  const name = customerName.value.trim();
  const phone = customerPhone.value.trim();
  const address = customerAddress.value.trim();
  const payment = paymentMethod.value;
  const mpesaNumber = mpesaPhone.value.trim();

  if (!name || !phone || !address) {
    alert('Please fill in your delivery name, phone, and address.');
    return;
  }

  if (!currentUser) {
    alert('Please log in with your phone, email, and delivery location before placing an order.');
    toggleLoginPanel(true);
    return;
  }

  if (payment === 'mpesa' && !isValidMpesaNumber(mpesaNumber)) {
    alert('Enter a valid M-Pesa phone number in the format +2547XXXXXXXX.');
    return;
  }

  const orderSummary = Array.from(cart.entries()).map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return `${product.name} × ${quantity}`;
  });

  const paymentDetails = payment === 'mpesa'
    ? `We will send an M-Pesa request to ${mpesaNumber}. Please approve the payment on your phone.`
    : 'You selected cash on delivery. Please pay the driver when your vegetables arrive.';

  orderMessage.textContent = `Thanks, ${name}! Your order for ${orderSummary.join(', ')} is confirmed and will be delivered to ${address}. We will use your guaranteed location: ${currentUser.location}. ${paymentDetails} Please send a commission of Ksh ${commissionAmount} to ${commissionRecipient} for every order made.`;
  orderMessage.classList.remove('hidden');
  orderForm.reset();
  cart.clear();
  renderCart();
  togglePaymentFields();
});

paymentMethod.addEventListener('change', togglePaymentFields);

window.addEventListener('load', () => {
  const storedUser = loadUser();
  if (storedUser) {
    currentUser = storedUser;
    loginEmail.value = currentUser.email;
    loginPhone.value = currentUser.phone;
    loginLocation.value = currentUser.location;
    updateUserUI();
    updateMapPreview(currentUser.location);
  }
});

renderProducts();
renderCart();
