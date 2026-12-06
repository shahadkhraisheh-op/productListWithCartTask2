
const productsContainer = document.getElementById("products-container");
const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");

const emptyCart = document.getElementById("empty-cart");
const cartSummary = document.getElementById("cart-summary");
const orderTotal = document.getElementById("order-total");

const confirmButton = document.getElementById("confirm-order");

const confirmationDialog = document.getElementById("confirmation-dialog");
const confirmationItems = document.getElementById("confirmation-items");
const confirmationTotal = document.getElementById("confirmation-total");

const newOrderButton = document.getElementById("new-order");

let products = [];
let cart = {};



async function loadProducts() {

    try {

        const response = await fetch("./data.json");

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        products = await response.json();

        renderProducts();
        renderCart();

    } catch (error) {

        console.error("Error loading products:", error);

        productsContainer.textContent =
            "Unable to load products. Please try again.";

    }

}


function renderProducts() {

    productsContainer.innerHTML = "";

    products.forEach((product, index) => {

        const quantity = cart[index] || 0;

        const productCard = document.createElement("article");

        productCard.className = "product-card";

        if (quantity > 0) {
            productCard.classList.add("selected");
        }

        productCard.innerHTML = `

            <div class="product-image">

                <picture>

                    <source
                        media="(min-width: 1000px)"
                        srcset="${product.image.desktop}"
                    >

                    <source
                        media="(min-width: 600px)"
                        srcset="${product.image.tablet}"
                    >

                    <img
                        src="${product.image.mobile}"
                        alt="${product.name}"
                    >

                </picture>

            </div>


            ${
                quantity === 0

                ? `
                    <button
                        type="button"
                        class="add-cart-button"
                        data-action="add"
                        data-index="${index}"
                        aria-label="Add ${product.name} to cart"
                    >

                        <img
                            src="/assets/images/icon-add-to-cart.svg"
                            alt=""
                        >

                        Add to Cart

                    </button>
                `

                : `
                    <div class="quantity-controls">

                        <button
                            type="button"
                            class="quantity-button"
                            data-action="decrease"
                            data-index="${index}"
                            aria-label="Decrease ${product.name} quantity"
                        >

                            <img
                                src="./assets/images/icon-decrement-quantity.svg"
                                alt=""
                            >

                        </button>


                        <span class="quantity-value">
                            ${quantity}
                        </span>


                        <button
                            type="button"
                            class="quantity-button"
                            data-action="increase"
                            data-index="${index}"
                            aria-label="Increase ${product.name} quantity"
                        >

                            <img
                                src="./assets/images/icon-increment-quantity.svg"
                                alt=""
                            >

                        </button>

                    </div>
                `
            }


            <div class="product-info">

                <span class="product-category">
                    ${product.category}
                </span>

                <h3 class="product-name">
                    ${product.name}
                </h3>

                <span class="product-price">
                    $${product.price.toFixed(2)}
                </span>

            </div>

        `;

        productsContainer.appendChild(productCard);

    });

}


function updateQuantity(index, change) {

    const currentQuantity = cart[index] || 0;

    const newQuantity = currentQuantity + change;

    if (newQuantity <= 0) {

        delete cart[index];

    } else {

        cart[index] = newQuantity;

    }

    renderProducts();
    renderCart();

}


productsContainer.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const index = Number(button.dataset.index);

    const action = button.dataset.action;

    if (action === "add" || action === "increase") {

        updateQuantity(index, 1);

    } else if (action === "decrease") {

        updateQuantity(index, -1);

    }

});


function getCartProducts() {

    return Object.keys(cart).map(index => {

        const product = products[Number(index)];

        return {
            ...product,
            id: Number(index),
            quantity: cart[index]
        };

    });

}



function getCartCount() {

    return Object.values(cart).reduce(
        (total, quantity) => total + quantity,
        0
    );

}


function getCartTotal() {

    return getCartProducts().reduce(
        (total, product) => {

            return total + product.price * product.quantity;

        },
        0
    );

}



function renderCart() {

    const cartProducts = getCartProducts();

    cartItemsContainer.innerHTML = "";

    cartCount.textContent = getCartCount();

    if (cartProducts.length === 0) {

        emptyCart.classList.remove("hidden");

        cartSummary.classList.add("hidden");

        return;

    }

    emptyCart.classList.add("hidden");

    cartSummary.classList.remove("hidden");


    cartProducts.forEach(product => {

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        const itemTotal = product.price * product.quantity;

        cartItem.innerHTML = `

            <div class="cart-item-info">

                <p class="cart-item-name">
                    ${product.name}
                </p>

                <div class="cart-item-details">

                    <span class="cart-item-quantity">
                        ${product.quantity}x
                    </span>

                    <span class="cart-item-price">
                        @ $${product.price.toFixed(2)}
                    </span>

                    <span class="cart-item-total">
                        $${itemTotal.toFixed(2)}
                    </span>

                </div>

            </div>


            <button
                class="remove-button"
                type="button"
                data-remove="${product.id}"
                aria-label="Remove ${product.name} from cart"
            >

                <img
                    src="./assets/images/icon-remove-item.svg"
                    alt=""
                >

            </button>

        `;

        cartItemsContainer.appendChild(cartItem);

    });


    orderTotal.textContent = `$${getCartTotal().toFixed(2)}`;

}



cartItemsContainer.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-remove]");

    if (!button) {
        return;
    }

    const index = Number(button.dataset.remove);

    delete cart[index];

    renderProducts();
    renderCart();

});


confirmButton.addEventListener("click", function() {

    if (getCartCount() === 0) {
        return;
    }

    renderConfirmation();

    confirmationDialog.showModal();

    newOrderButton.focus();

});

function renderConfirmation() {

    confirmationItems.innerHTML = "";

    const cartProducts = getCartProducts();

    cartProducts.forEach(product => {

        const confirmationItem = document.createElement("div");

        confirmationItem.className = "confirmation-item";

        const itemTotal = product.price * product.quantity;

        confirmationItem.innerHTML = `

            <img
                src="${product.image.thumbnail}"
                alt=""
            >

            <div class="confirmation-item-info">

                <p class="confirmation-item-name">
                    ${product.name}
                </p>

                <span class="confirmation-item-quantity">

                    ${product.quantity}x

                    &nbsp; @ $${product.price.toFixed(2)}

                </span>

            </div>

            <strong class="confirmation-item-total">
                $${itemTotal.toFixed(2)}
            </strong>

        `;

        confirmationItems.appendChild(confirmationItem);

    });


    confirmationTotal.textContent =
        `$${getCartTotal().toFixed(2)}`;

}

newOrderButton.addEventListener("click", function() {

    cart = {};

    renderProducts();
    renderCart();

    confirmationDialog.close();

    productsContainer.querySelector("button")?.focus();

});

loadProducts();
