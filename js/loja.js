const catalog = {
  regata: [
    ['Mostarda', 'regata-mostarda'],
    ['Azul-marinho', 'regata-marinho'],
    ['Preta', 'regata-preta'],
    ['Vinho', 'regata-vinho'],
    ['Marrom', 'regata-marrom'],
  ],
  top: [
    ['Azul-marinho', 'top-marinho'],
    ['Nude', 'top-nude'],
    ['Mostarda', 'top-mostarda'],
    ['Preto', 'top-preto'],
    ['Branco', 'top-branco'],
    ['Vinho', 'top-vinho'],
    ['Marrom', 'top-marrom'],
  ],
};

const productDialog = document.querySelector('.product-dialog');
const productPhoto = document.querySelector('#product-photo');
const productTitle = document.querySelector('#product-title');
const productPrice = document.querySelector('#product-price');
const options = document.querySelector('#product-options');
const orderMessage = document.querySelector('#order-message');
const orderWhatsApp = document.querySelector('#order-whatsapp');
const orderStatus = document.querySelector('#order-status');
const sizeSelect = document.querySelector('#product-size');
const cartDialog = document.querySelector('#cart-dialog');
const cartButtons = document.querySelectorAll('[data-open-cart]');
const cartCounters = document.querySelectorAll('[data-cart-count]');
const cartItems = document.querySelector('#cart-items');
const cartSummary = document.querySelector('#cart-summary');
const cartMessage = document.querySelector('#cart-message');
const cartCopyStatus = document.querySelector('#cart-copy-status');
const cartStorage = 'floreatelier-cart';
const productCards = [...document.querySelectorAll('[data-product]')];
const sizes = [...sizeSelect.options].slice(1).map(option => option.value);
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
let selectedProduct;
let cart = [];

function findProduct(key, photo) {
  const card = productCards.find(item => item.dataset.product === key);
  const variant = catalog[key]?.find?.(([, image]) => image === photo);
  if (!card || !variant) return null;
  return {
    key,
    photo,
    name: card.querySelector('.product-name').textContent,
    color: variant[0],
    cents: Number(card.querySelector('strong').textContent.replace(/[^0-9]/g, '')),
  };
}

try {
  const saved = JSON.parse(localStorage.getItem(cartStorage) || '[]');
  if (Array.isArray(saved)) {
    cart = saved.filter(item => item && typeof item.key === 'string' &&
      Object.hasOwn(catalog, item.key) && findProduct(item.key, item.photo) &&
      sizes.includes(item.size) && Number.isInteger(item.quantity) &&
      item.quantity > 0 && item.quantity <= 99);
  }
} catch {
  // The cart stays available for this visit if browser storage is disabled.
}

function whatsappLink(message) {
  const url = new URL('https://wa.me/5511932751540');
  url.searchParams.set('text', message);
  return url.href;
}

function renderCart(status) {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  for (const counter of cartCounters) {
    if (counter.classList.contains('header-count')) {
      counter.textContent = count > 99 ? '99+' : String(count);
      counter.closest('button').setAttribute('aria-label', `Carrinho (${count})`);
    } else {
      counter.textContent = `(${count})`;
    }
  }
  document.querySelector('#cart-status').textContent = status || (count ? '' : 'Seu carrinho está vazio.');
  cartSummary.hidden = !count;
  cartItems.replaceChildren();
  let total = 0;
  const lines = [];
  cart.forEach((item, index) => {
    const product = findProduct(item.key, item.photo);
    const amount = product.cents * item.quantity;
    total += amount;
    const description = `${product.name} · ${product.color} · ${item.size}`;
    lines.push(`${item.quantity}× ${description} — ${currency.format(amount / 100)}`);

    const row = document.createElement('li');
    const image = document.createElement('img');
    image.src = `assets/image/loja/${product.photo}.webp`;
    image.alt = '';
    const detail = document.createElement('div');
    detail.className = 'cart-item-detail';
    const name = document.createElement('strong');
    name.textContent = product.name;
    const variant = document.createElement('span');
    variant.textContent = `${product.color} · Tamanho ${item.size}`;
    const price = document.createElement('strong');
    price.textContent = currency.format(amount / 100);
    detail.append(name, variant, price);
    const controls = document.createElement('span');
    controls.className = 'cart-controls';
    for (const [label, action, delta] of [['−', 'Diminuir quantidade', -1], ['+', 'Aumentar quantidade', 1], ['Remover', 'Remover', -item.quantity]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('aria-label', `${action}: ${description}`);
      button.disabled = delta === 1 && item.quantity === 99;
      button.addEventListener('click', () => {
        item.quantity += delta;
        if (item.quantity === 0) cart.splice(index, 1);
        saveCart();
        const nextRow = cartItems.children[Math.min(index, cartItems.children.length - 1)];
        (nextRow?.querySelector('button') || cartDialog.querySelector('.dialog-close')).focus();
      });
      controls.append(button);
      if (label === '−') controls.append(String(item.quantity));
    }
    detail.append(controls);
    row.append(image, detail);
    cartItems.append(row);
  });
  const subtotal = currency.format(total / 100);
  document.querySelector('#cart-total').textContent = subtotal;
  cartMessage.value = ['Olá, Rosangela! Gostaria de fazer este pedido na Floreatelier:', ...lines,
    `Subtotal das peças: ${subtotal}`, 'Pode confirmar a disponibilidade e a entrega?'].join('\n');
  document.querySelector('#cart-whatsapp').href = whatsappLink(cartMessage.value);
  cartCopyStatus.textContent = '';
}

document.querySelector('#cart-copy').addEventListener('click', async () => {
  const message = cartMessage.value;
  try {
    await navigator.clipboard.writeText(message);
    if (cartDialog.open && cartMessage.value === message) {
      cartCopyStatus.textContent = 'Mensagem copiada.';
    }
  } catch {
    if (cartDialog.open && cartMessage.value === message) {
      cartMessage.focus();
      cartMessage.select();
      cartCopyStatus.textContent = 'A mensagem está selecionada. Use a opção de copiar do seu dispositivo.';
    }
  }
});

function saveCart(status) {
  try {
    localStorage.setItem(cartStorage, JSON.stringify(cart));
  } catch {
    // Keep the current cart in memory.
  }
  renderCart(status);
}

for (const button of cartButtons) {
  button.addEventListener('click', () => {
    renderCart();
    cartDialog.showModal();
  });
}

document.querySelector('#add-cart').addEventListener('submit', event => {
  event.preventDefault();
  const { key, photo } = selectedProduct;
  const size = sizeSelect.value;
  const item = cart.find(line => line.key === key && line.photo === photo && line.size === size);
  if (item && item.quantity === 99) {
    renderCart('Este item já atingiu o limite de 99 unidades no carrinho.');
  } else {
    if (item) item.quantity += 1;
    else cart.push({ key, photo, size, quantity: 1 });
    saveCart('Peça adicionada ao carrinho.');
  }
  productDialog.close();
  cartDialog.showModal();
});

function updateOrderMessage() {
  const { name, color, cents } = selectedProduct;
  const size = sizeSelect.value ? `, tamanho ${sizeSelect.value}` : '';
  orderMessage.value = `Olá, Rosangela! Gostaria de pedir: ${name}, cor ${color}${size}, por ${currency.format(cents / 100)}. Está disponível?`;
  orderWhatsApp.href = whatsappLink(orderMessage.value);
  orderStatus.textContent = '';
}

sizeSelect.addEventListener('change', updateOrderMessage);
renderCart();

document.querySelector('#copy-order').addEventListener('click', async () => {
  const message = orderMessage.value;
  try {
    await navigator.clipboard.writeText(message);
    if (orderMessage.value === message && productDialog.open) {
      orderStatus.textContent = 'Mensagem copiada.';
    }
  } catch {
    if (orderMessage.value === message && productDialog.open) {
      orderMessage.focus();
      orderMessage.select();
      orderStatus.textContent = 'A mensagem está selecionada. Use a opção de copiar do seu dispositivo.';
    }
  }
});


for (const card of document.querySelectorAll('[data-product]')) {
  card.addEventListener('click', () => {
    const name = card.querySelector('.product-name').textContent;
    const colors = catalog[card.dataset.product];
    productTitle.textContent = name;
    productPrice.textContent = card.querySelector('strong').textContent;

    function showColor(color, photo) {
      productPhoto.src = `assets/image/loja/${photo}.webp`;
      productPhoto.alt = `${name} — ${color}`;
      selectedProduct = findProduct(card.dataset.product, photo);
      updateOrderMessage();
    }

    options.replaceChildren(...colors.map(([color, photo], index) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      const text = document.createElement('span');
      input.type = 'radio';
      input.name = 'product-color';
      input.checked = index === 0;
      input.addEventListener('change', () => showColor(color, photo));
      text.textContent = color;
      label.append(input, text);
      return label;
    }));

    sizeSelect.value = '';
    showColor(...colors[0]);
    productDialog.scrollTop = 0;
    productDialog.showModal();
  });
}
