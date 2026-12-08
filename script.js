// Store active cart, order history, and active order progress
let cart = [];
let orderHistory = [];
let activeOrder = null;
let orderCounter = 100;

// Select DOM elements
const dashToggleBtn = document.getElementById("dashToggleBtn");
const threeDashDrawer = document.getElementById("threeDashDrawer");
const quickCartBtn = document.getElementById("quickCartBtn");
const drawerTabButtons = document.querySelectorAll(".drawer-tab-btn");
const backMenuButtons = document.querySelectorAll(".back-menu-btn");
const appViews = document.querySelectorAll(".app-view");

const filterButtons = document.querySelectorAll(".filter-btn");
const menuCategories = document.querySelectorAll(".menu-category");
const addButtons = document.querySelectorAll(".add-btn");

const cartItemsContainer = document.getElementById("cartItemsContainer");
const cartTotalEl = document.getElementById("cartTotal");
const navCartCountEl = document.getElementById("navCartCount");
const drawerCartCountEl = document.getElementById("drawerCartCount");
const historyCountEl = document.getElementById("historyCount");
const clearCartBtn = document.getElementById("clearCartBtn");
const orderForm = document.getElementById("orderForm");
const orderConfirmation = document.getElementById("orderConfirmation");
const orderHistoryList = document.getElementById("orderHistoryList");
const orderProgressBox = document.getElementById("orderProgressBox");

// Open or close the top-left three-dash drawer
dashToggleBtn.addEventListener("click", function () {
    threeDashDrawer.classList.toggle("open-drawer");
});

// Switch between the 4 sections (Menu, Cart & Checkout, Order History, Order Progress)
function switchView(viewId) {
    for (let i = 0; i < appViews.length; i++) {
        if (appViews[i].id === viewId) {
            appViews[i].classList.remove("hidden-box");
        } else {
            appViews[i].classList.add("hidden-box");
        }
    }

    for (let j = 0; j < drawerTabButtons.length; j++) {
        const btnView = drawerTabButtons[j].getAttribute("data-view");
        if (btnView === viewId) {
            drawerTabButtons[j].classList.add("active-tab");
        } else {
            drawerTabButtons[j].classList.remove("active-tab");
        }
    }

    threeDashDrawer.classList.remove("open-drawer");
}

for (let i = 0; i < drawerTabButtons.length; i++) {
    drawerTabButtons[i].addEventListener("click", function (e) {
        const targetView = e.currentTarget.getAttribute("data-view");
        switchView(targetView);
    });
}

for (let i = 0; i < backMenuButtons.length; i++) {
    backMenuButtons[i].addEventListener("click", function () {
        switchView("menu-view");
    });
}

quickCartBtn.addEventListener("click", function () {
    switchView("cart-view");
});

// Category filter buttons
for (let i = 0; i < filterButtons.length; i++) {
    filterButtons[i].addEventListener("click", function (e) {
        const selectedCategory = e.currentTarget.getAttribute("data-category");

        for (let j = 0; j < filterButtons.length; j++) {
            filterButtons[j].classList.remove("active-filter");
        }
        e.currentTarget.classList.add("active-filter");

        for (let k = 0; k < menuCategories.length; k++) {
            const boxCategory = menuCategories[k].getAttribute("data-category");
            if (selectedCategory === "all" || boxCategory === selectedCategory) {
                menuCategories[k].classList.remove("hidden-box");
            } else {
                menuCategories[k].classList.add("hidden-box");
            }
        }
    });
}

// Helper to get quantity of a named item in cart
function getItemQuantityByName(name) {
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].name === name) {
            return cart[i].quantity;
        }
    }
    return 0;
}

// Add item to cart when an Add button is clicked
for (let i = 0; i < addButtons.length; i++) {
    addButtons[i].addEventListener("click", function (e) {
        const itemName = e.currentTarget.getAttribute("data-name");
        const itemPrice = parseInt(e.currentTarget.getAttribute("data-price"), 10);
        addItemToCart(itemName, itemPrice);
    });
}

// Update menu card controls: show "Add" when qty is 0, or "- 1 +" when qty >= 1
function syncMenuControls() {
    for (let i = 0; i < addButtons.length; i++) {
        const btn = addButtons[i];
        const itemName = btn.getAttribute("data-name");
        const itemPrice = parseInt(btn.getAttribute("data-price"), 10);
        const qty = getItemQuantityByName(itemName);
        const parent = btn.parentNode;

        const existingBox = parent.querySelector(`.inline-qty-box[data-for="${itemName}"]`);
        if (existingBox !== null) {
            parent.removeChild(existingBox);
        }

        if (qty > 0) {
            btn.classList.add("hidden-box");

            const qtyBox = document.createElement("div");
            qtyBox.className = "inline-qty-box";
            qtyBox.setAttribute("data-for", itemName);

            const minusBtn = document.createElement("button");
            minusBtn.type = "button";
            minusBtn.className = "qty-btn";
            minusBtn.textContent = "-";
            minusBtn.addEventListener("click", function () {
                changeItemQuantityByName(itemName, -1);
            });

            const countSpan = document.createElement("span");
            countSpan.className = "inline-qty-count";
            countSpan.textContent = qty;

            const plusBtn = document.createElement("button");
            plusBtn.type = "button";
            plusBtn.className = "qty-btn";
            plusBtn.textContent = "+";
            plusBtn.addEventListener("click", function () {
                addItemToCart(itemName, itemPrice);
            });

            qtyBox.appendChild(minusBtn);
            qtyBox.appendChild(countSpan);
            qtyBox.appendChild(plusBtn);
            parent.insertBefore(qtyBox, btn.nextSibling);
        } else {
            btn.classList.remove("hidden-box");
        }
    }
}

function addItemToCart(name, price) {
    let foundItem = null;

    for (let i = 0; i < cart.length; i++) {
        if (cart[i].name === name) {
            foundItem = cart[i];
            break;
        }
    }

    if (foundItem !== null) {
        foundItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    renderCart();
}

function changeItemQuantityByName(name, delta) {
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].name === name) {
            cart[i].quantity += delta;
            if (cart[i].quantity <= 0) {
                cart.splice(i, 1);
            }
            break;
        }
    }

    renderCart();
}

function changeItemQuantity(index, delta) {
    if (index < 0 || index >= cart.length) {
        return;
    }

    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    renderCart();
}

function removeCartItem(index) {
    if (index < 0 || index >= cart.length) {
        return;
    }

    cart.splice(index, 1);
    renderCart();
}

function renderCart() {
    cartItemsContainer.innerHTML = "";
    let totalAmount = 0;
    let totalCount = 0;

    if (cart.length === 0) {
        const emptyMsg = document.createElement("p");
        emptyMsg.className = "empty-cart-msg";
        emptyMsg.textContent = "Your cart is empty. Go to Menu and tap Add on any item.";
        cartItemsContainer.appendChild(emptyMsg);
    } else {
        for (let i = 0; i < cart.length; i++) {
            const item = cart[i];
            const itemSubtotal = item.price * item.quantity;
            totalAmount += itemSubtotal;
            totalCount += item.quantity;

            const row = document.createElement("div");
            row.className = "cart-row";

            const info = document.createElement("span");
            info.className = "cart-item-info";
            info.textContent = `${item.name} - Rs. ${item.price} x ${item.quantity} = Rs. ${itemSubtotal}`;

            const controls = document.createElement("div");
            controls.className = "cart-controls";

            const minusBtn = document.createElement("button");
            minusBtn.type = "button";
            minusBtn.className = "qty-btn";
            minusBtn.textContent = "-";
            minusBtn.addEventListener("click", function () {
                changeItemQuantity(i, -1);
            });

            const plusBtn = document.createElement("button");
            plusBtn.type = "button";
            plusBtn.className = "qty-btn";
            plusBtn.textContent = "+";
            plusBtn.addEventListener("click", function () {
                changeItemQuantity(i, 1);
            });

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "remove-btn";
            removeBtn.textContent = "Remove";
            removeBtn.addEventListener("click", function () {
                removeCartItem(i);
            });

            controls.appendChild(minusBtn);
            controls.appendChild(plusBtn);
            controls.appendChild(removeBtn);

            row.appendChild(info);
            row.appendChild(controls);
            cartItemsContainer.appendChild(row);
        }
    }

    cartTotalEl.textContent = totalAmount;
    navCartCountEl.textContent = totalCount;
    drawerCartCountEl.textContent = totalCount;
    historyCountEl.textContent = orderHistory.length;
    syncMenuControls();
}

// Clear cart
clearCartBtn.addEventListener("click", function () {
    cart = [];
    renderCart();
});

// Render Order History (Column 3)
function renderOrderHistory() {
    orderHistoryList.innerHTML = "";
    historyCountEl.textContent = orderHistory.length;

    if (orderHistory.length === 0) {
        const emptyMsg = document.createElement("p");
        emptyMsg.className = "empty-cart-msg";
        emptyMsg.textContent = "No orders placed yet. Place an order from Cart & Checkout to see it here.";
        orderHistoryList.appendChild(emptyMsg);
        return;
    }

    for (let i = orderHistory.length - 1; i >= 0; i--) {
        const order = orderHistory[i];
        const card = document.createElement("div");
        card.className = "history-card";

        const title = document.createElement("p");
        title.className = "cart-item-info";
        title.textContent = `Order #${order.id} - ${order.studentName} | Total: Rs. ${order.total}`;

        const details = document.createElement("p");
        details.textContent = `Items: ${order.itemsSummary} | Notes: ${order.notes} | Status: ${order.status}`;

        card.appendChild(title);
        card.appendChild(details);
        orderHistoryList.appendChild(card);
    }
}

// Render Order Progress (Column 4)
function renderOrderProgress() {
    orderProgressBox.innerHTML = "";

    if (activeOrder === null) {
        const emptyMsg = document.createElement("p");
        emptyMsg.className = "empty-cart-msg";
        emptyMsg.textContent = "No active order right now. Place a pre-order to track whether it is ready!";
        orderProgressBox.appendChild(emptyMsg);
        return;
    }

    const header = document.createElement("h3");
    header.className = "category-title";
    header.textContent = `Order #${activeOrder.id} for ${activeOrder.studentName}`;

    const itemsLine = document.createElement("p");
    itemsLine.className = "body-copy";
    itemsLine.textContent = `Items: ${activeOrder.itemsSummary} (Total: Rs. ${activeOrder.total})`;

    const statusLine = document.createElement("p");
    statusLine.className = "cart-total-text";
    statusLine.textContent = `Current Status: ${activeOrder.status}`;

    const stepsRow = document.createElement("div");
    stepsRow.className = "progress-steps";

    const step1 = document.createElement("div");
    step1.className = "progress-step done-step";
    step1.textContent = "1. Order Received";

    const step2 = document.createElement("div");
    step2.className = activeOrder.step >= 2 ? "progress-step done-step" : "progress-step";
    step2.textContent = "2. Preparing in Kitchen";

    const step3 = document.createElement("div");
    step3.className = activeOrder.step >= 3 ? "progress-step ready-step" : "progress-step";
    step3.textContent = activeOrder.step >= 3 ? "3. Ready for Pickup!" : "3. Not Ready Yet";

    stepsRow.appendChild(step1);
    stepsRow.appendChild(step2);
    stepsRow.appendChild(step3);

    orderProgressBox.appendChild(header);
    orderProgressBox.appendChild(itemsLine);
    orderProgressBox.appendChild(statusLine);
    orderProgressBox.appendChild(stepsRow);
}

// Submit Pre-Order
orderForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const nameInput = document.getElementById("studentName");
    const notesInput = document.getElementById("pickupNotes");

    const studentName = nameInput.value.trim();
    const pickupNotes = notesInput.value.trim();

    if (cart.length === 0) {
        orderConfirmation.classList.remove("hidden-box");
        orderConfirmation.textContent = "Please add at least one item from the menu before placing your order.";
        return;
    }

    let orderTotal = 0;
    let summaryLines = [];
    for (let i = 0; i < cart.length; i++) {
        const lineTotal = cart[i].price * cart[i].quantity;
        orderTotal += lineTotal;
        summaryLines.push(`${cart[i].quantity} x ${cart[i].name}`);
    }

    orderCounter += 1;
    const newOrder = {
        id: orderCounter,
        studentName: studentName,
        itemsSummary: summaryLines.join(", "),
        total: orderTotal,
        notes: pickupNotes.length > 0 ? pickupNotes : "None",
        status: "Order Received (Preparing)",
        step: 1
    };

    orderHistory.push(newOrder);
    activeOrder = newOrder;

    // Progress updates automatically so you can demo Ready vs Not Ready
    setTimeout(function () {
        if (activeOrder && activeOrder.id === newOrder.id) {
            activeOrder.step = 2;
            activeOrder.status = "Preparing in Kitchen (Not Ready Yet)";
            renderOrderHistory();
            renderOrderProgress();
        }
    }, 5000);

    setTimeout(function () {
        if (activeOrder && activeOrder.id === newOrder.id) {
            activeOrder.step = 3;
            activeOrder.status = "Ready for Pickup at Café mingo's!";
            renderOrderHistory();
            renderOrderProgress();
        }
    }, 12000);

    cart = [];
    renderCart();
    renderOrderHistory();
    renderOrderProgress();

    nameInput.value = "";
    notesInput.value = "";

    // Jump straight to Order Progress view after placing order
    switchView("progress-view");
});

document.addEventListener("DOMContentLoaded", function () {
    renderCart();
    renderOrderHistory();
    renderOrderProgress();
});