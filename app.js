const products = [
  { id: 1, name: "Abacate maduro", category: "Frutas", price: 8.90, unit: "un", emoji: "🥑", badge: "-15%" },
  { id: 2, name: "Bananas prata", category: "Frutas", price: 6.40, unit: "kg", emoji: "🍌" },
  { id: 3, name: "Maçãs fuji", category: "Frutas", price: 12.90, unit: "kg", emoji: "🍎", badge: "Orgânico" },
  { id: 4, name: "Morango doce", category: "Frutas", price: 9.50, unit: "bandeja", emoji: "🍓" },
  { id: 5, name: "Alface americana", category: "Vegetais", price: 4.20, unit: "un", emoji: "🥬" },
  { id: 6, name: "Tomates cereja", category: "Vegetais", price: 7.90, unit: "250 g", emoji: "🍅" },
  { id: 7, name: "Pão artesanal", category: "Padaria", price: 14.50, unit: "un", emoji: "🥖", badge: "Novo" },
  { id: 8, name: "Croissant de manteiga", category: "Padaria", price: 8.90, unit: "un", emoji: "🥐" },
  { id: 9, name: "Leite integral", category: "Laticínios", price: 6.20, unit: "1 L", emoji: "🥛" },
  { id: 10, name: "Queijo fresco", category: "Laticínios", price: 18.90, unit: "300 g", emoji: "🧀" },
  { id: 11, name: "Iogurte natural", category: "Laticínios", price: 7.40, unit: "2 un", emoji: "🥣" },
  { id: 12, name: "Azeite extra virgem", category: "Mercearia", price: 34.90, unit: "500 ml", emoji: "🫒" }
];

const cart = new Map();
let activeCategory = "Todos";
let searchTerm = "";

const grid = document.getElementById("productGrid");
const emptyState = document.getElementById("emptyState");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");

function formatPrice(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function renderProducts() {
  const filtered = products.filter((product) => {
    const matchesCategory = activeCategory === "Todos" || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });
  grid.innerHTML = filtered.map((product) => `
    <article class="product-card">
      ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
      <button class="favorite" aria-label="Favoritar ${product.name}" data-favorite="${product.id}">♡</button>
      <div class="product-image" role="img" aria-label="${product.name}">${product.emoji}</div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-bottom">
          <div><span class="price">${formatPrice(product.price)}</span><br /><span class="unit">por ${product.unit}</span></div>
          <button class="add-button" aria-label="Adicionar ${product.name}" data-add="${product.id}">+</button>
        </div>
      </div>
    </article>
  `).join("");
  emptyState.hidden = filtered.length !== 0;
}

function renderCart() {
  const entries = [...cart.entries()];
  document.getElementById("cartCount").textContent = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  if (!entries.length) {
    cartItems.innerHTML = `<p class="cart-empty">Seu carrinho está vazio.<br />Escolha algo delicioso.</p>`;
  } else {
    cartItems.innerHTML = entries.map(([id, quantity]) => {
      const product = products.find((item) => item.id === id);
      return `
        <div class="cart-item">
          <div class="cart-item-icon">${product.emoji}</div>
          <div><div class="cart-item-name">${product.name}</div><div class="cart-item-meta">${formatPrice(product.price)} / ${product.unit}</div></div>
          <div class="cart-item-right">
            ${formatPrice(product.price * quantity)}
            <div class="quantity">
              <button data-remove="${id}" aria-label="Remover um">−</button>
              <span>${quantity}</span>
              <button data-add-cart="${id}" aria-label="Adicionar um">+</button>
            </div>
          </div>
        </div>`;
    }).join("");
  }
  const total = entries.reduce((sum, [id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return sum + product.price * quantity;
  }, 0);
  document.getElementById("cartTotal").textContent = formatPrice(total);
}

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}
function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 1800);
}

document.querySelectorAll(".category-card").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-card").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeCategory = button.dataset.category;
    renderProducts();
  });
});

grid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const favoriteButton = event.target.closest("[data-favorite]");
  if (addButton) {
    const id = Number(addButton.dataset.add);
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart();
    showToast("Produto adicionado ao carrinho");
  }
  if (favoriteButton) {
    favoriteButton.classList.toggle("saved");
    favoriteButton.textContent = favoriteButton.classList.contains("saved") ? "♥" : "♡";
  }
});

cartItems.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-cart]");
  const removeButton = event.target.closest("[data-remove]");
  if (addButton) cart.set(Number(addButton.dataset.addCart), cart.get(Number(addButton.dataset.addCart)) + 1);
  if (removeButton) {
    const id = Number(removeButton.dataset.remove);
    const quantity = cart.get(id) - 1;
    if (quantity > 0) cart.set(id, quantity); else cart.delete(id);
  }
  renderCart();
});

document.getElementById("searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  searchTerm = document.getElementById("searchInput").value.trim().toLowerCase();
  renderProducts();
  document.getElementById("produtos").scrollIntoView({ behavior: "smooth" });
});
document.getElementById("searchToggle").addEventListener("click", () => document.getElementById("searchInput").focus());
document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.size) showToast("Seu carrinho está vazio");
  else showToast("Pedido pronto para finalizar");
});

renderProducts();
renderCart();
