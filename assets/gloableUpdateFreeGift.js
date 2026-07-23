console.log("kdfksjdfklsjdfksdfdskldf");
const config2 = document.getElementById("free-gift-config1");
const MIN_CART_AMOUNT = config2.dataset.minimum;

// if (!config2) return;
const FREE_GIFT_VARIANT_ID = config2.dataset.variantId;

console.log("kdksdskdjskl", FREE_GIFT_VARIANT_ID);

async function getCart() {
  const response = await fetch("/cart.js");
  return await response.json();
}

// //add free gift
async function addFreeGift() {
  console.log(FREE_GIFT_VARIANT_ID);
  await fetch("/cart/add.js", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: FREE_GIFT_VARIANT_ID,
      quantity: 1,
    }),
  });
}
async function removeFreeGift() {
  const cart = await getCart();

  const gift = cart.items.find(
    (item) => item.variant_id == FREE_GIFT_VARIANT_ID,
  );

  // if (!gift) return;

  await fetch("/cart/change.js", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: gift.key, // line item key
      quantity: 0,
    }),
  });
  console.log(";lkdksdksdkdks");
}
async function updateFreeGift() {
  const cart = await getCart();
  const subtotal = cart.items_subtotal_price / 100;

  const giftExists = cart.items.some(
    (item) => item.variant_id == FREE_GIFT_VARIANT_ID,
  );

  if (subtotal >= MIN_CART_AMOUNT) {
    console.log("giftExists");
    if (!giftExists) {
      console.log("added Recent Product");
      await addFreeGift();
      await updateCartBubble();
      return true;
     
    }
  } else {
    if (giftExists) {
      await removeFreeGift();
      await updateCartBubble();
      return true;
     
    }
  }
  return false;
 
}

async function updateCartBubble() {
  fetch("/cart.js")
    .then((response) => response.json())
    .then((cart) => {
      const bubbles = document.querySelectorAll(".cart-count-bubble span");
      bubbles.forEach((bubble) => {
        bubble.textContent = cart.item_count;
      });
      const cartBubble = document.querySelector(".cart-count-bubble");
      if (cartBubble) {
        if (cart.item_count > 0) {
          cartBubble.classList.remove("hidden");
        } else {
          cartBubble.classList.add("hidden");
        }
      }
    });
}
