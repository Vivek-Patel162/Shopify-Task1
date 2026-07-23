function DrawerOpenClose() {
  const drawer = document.querySelector(".custom-cart-drawer");

  // document.querySelector(".collection-header").onclick = () => {
  //   drawer.classList.add("active");
  // }
  document.querySelector(".drawer-close").onclick = () => {
    drawer.classList.remove("active");
  };
}

function DrawerOpen() {
  const drawer = document.querySelector(".custom-cart-drawer");
  drawer.classList.add("active");
}

function attachCartEvents() {
  document.querySelectorAll(".cart-item1").forEach((item) => {
    const plus = item.querySelector(".qty-plus1");
    const minus = item.querySelector(".qty-minus1");
    const remove = item.querySelector(".remove-item1");
    const quantity = item.querySelector(".DrawerButonquantity");

    const key = item.dataset.key;

    if (plus) {
      plus.addEventListener("click", async () => {
        let qty = Number(quantity.textContent);
        qty++;
        await updateCart(key, qty);
      });
    }

    if (minus) {
      minus.addEventListener("click", async () => {
        let qty = Number(quantity.textContent);
        qty--;
        await updateCart(key, qty);
      });
    }

    if (remove) {
      remove.addEventListener("click", async () => {
        await updateCart(key,0);
      });
    }
  });
}
document.addEventListener("DOMContentLoaded", () => {
  attachCartEvents();
  DrawerOpenClose();
});

async function refreshCartDrawer() {
  const response = await fetch(window.location.pathname);
  const html = await response.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const newDrawer = doc.querySelector("#CustomCartDrawer");
  document.querySelector("#CustomCartDrawer").innerHTML = newDrawer.innerHTML;
  attachCartEvents();
  DrawerOpenClose();
}

async function updateCart(key, quantity) {
  const response = await fetch("/cart/change.js", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: key,
      quantity: quantity,
    }),
  });

  const cart = await response.json();
  await updateFreeGift();
  await refreshCartDrawer();

  const updatedItem = cart.items.find(i => i.key === key);

  if (updatedItem) {
    const itemElement = document.querySelector(`.cart-item1[data-key="${key}"]`);

    if (itemElement) {
      itemElement.querySelector(".cart-price").textContent =
        `Rs. ${(updatedItem.final_line_price / 100).toFixed(2)}`;
    }
  }

  const cart1 = await getCart();
  const emptyMessage = document.querySelector(".EmptyMessage");
  
  if (emptyMessage && (cart1.item_count<=0)) {
  
    emptyMessage.style.display = cart1.item_count <= 0 ? "block" : "none";
  }

}
