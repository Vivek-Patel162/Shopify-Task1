const filterBtn = document.querySelector(".filter-toggle");
const filterBox = document.querySelector(".vendor-filter");

const loaderP = document.querySelector(".products-loader");
const productsGrid = document.querySelector(".products-grid");
const viewCartButton=document.querySelector(".view-cart-btn");
 viewCartButton.onclick = () => {
  console.log("\\\\\\\\\\");
//   // console.log("vksk");
// // successPopup.classList.add("hidden");
// updateFreeGift();
// refreshCartDrawer();
// DrawerOpen();

window.location.href = "/cart";
}



filterBtn.addEventListener("click", () => {
  filterBox.classList.toggle("active");
});

/* 
   custom collection popup
*/

document.addEventListener("DOMContentLoaded", () => {
  initializePopup();
});

/* 
   VENDOR FILTER
 */

const checkboxes = document.querySelectorAll(".vendor-checkbox");
const products = document.querySelectorAll(".product-item");

if (checkboxes.length) {
  checkboxes.forEach((checkbox) => {

     
    checkbox.addEventListener("change", function () {

 const section = this.closest(".custom-collection");
       const fill = section.querySelector(".progress-fill");
       const bar = document.querySelector(".progress-bar");


const allCheckbox = document.querySelector(
        '.vendor-checkbox[value="all"]',

      );
  

bar.style.background = "white";

// Red moving progress
fill.style.background = "grey";
fill.style.display = "block";
fill.style.width = "0%";



loaderP.classList.remove("hidden");
productsGrid.classList.add("hidden");

    fill.classList.remove("animate");
    void fill.offsetWidth;
    fill.classList.add("animate");


  setTimeout(() => {
     
      
      // If "All" clicked
      if (this.value === "all") {
        if (this.checked) {
          checkboxes.forEach((cb) => {
            if (cb.value !== "all") cb.checked = false;
          });

          products.forEach((product) => {
            product.style.display = "";
          });
        }
           productsGrid.classList.remove("hidden");
    loaderP.classList.add("hidden");
   
        return;
      }

      // Uncheck All
      allCheckbox.checked = false;

      const selected = [...checkboxes]
        .filter((cb) => cb.checked && cb.value !== "all")
        .map((cb) => cb.value);
     
      // If nothing selected
      if (selected.length === 0) {
        allCheckbox.checked = true;
        products.forEach((product) => {
          product.style.display = "";
        });
         loaderP.classList.add("hidden");
    productsGrid.classList.remove("hidden");
    fill.classList.remove("animate");

        return;
      }
      products.forEach((product) => {
     
        if (selected.includes(product.dataset.vendor)) {
          product.style.display = "";
        } else {
          product.style.display = "none";
        }
      });

    
     productsGrid.classList.remove("hidden");
    loaderP.classList.add("hidden");
     fill.classList.remove("animate");

  }, 1000);

    });
 
  });
}

/* 
   popup variables
*/

const popup = document.getElementById("custom-collection-popup");
const popupImage = document.getElementById("popup-product-image");
const popupTitle = document.getElementById("popup-product-title");
const popupVendor = document.getElementById("popup-product-vendor");
const popupVariant = document.getElementById("popup-variant-select");
const popupPrice = document.getElementById("popup-price");
const popupInventory = document.getElementById("popup-inventory");
const popupQuantity = document.getElementById("popup-quantity");
const popupClose = document.querySelector(".popup-close");
const popupOverlay = document.querySelector(".popup-overlay");
let currentProduct = null;

/*
   initialize popup 
*/

function initializePopup() {
  const buttons = document.querySelectorAll(".open-popup");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".custom-product-card");
      const json = card.querySelector(".product-json").textContent;
      currentProduct = JSON.parse(json);
   
      openPopup(currentProduct);
    });
  });
}

/*
   OPEN POPUP
*/

function openPopup(product) {
  popup.classList.remove("hidden");
  popupTitle.textContent = product.title;
  popupVendor.textContent = product.vendor;
  popupImage.src = product.featured_image;
  popupImage.alt = product.title;
  popupVariant.innerHTML = "";
  product.variants.forEach((variant) => {
    const option = document.createElement("option");
    option.value = variant.id;
    option.textContent = variant.title;
    option.dataset.price = variant.price/100;
    option.dataset.inventory = variant.inventory_quantity;
    popupVariant.appendChild(option);
  });

  updateVariantDetails();
}

/* 
   CLOSE POPUP
 */

popupClose.addEventListener("click", closePopup);
popupOverlay.addEventListener("click", closePopup);
function closePopup() {
  popup.classList.add("hidden");
}

/*
   variant change 
*/

popupVariant.addEventListener("change", updateVariantDetails);

function updateVariantDetails() {
  const selected = popupVariant.options[popupVariant.selectedIndex];
  const inventory = selected.dataset.inventory;
  popupPrice.textContent = selected.dataset.price;
  if (inventory > 0) {
    popupInventory.textContent = inventory + " In Stock";
    popupInventory.style.color="green";
    document.getElementById("popup-add-cart").disabled = false;
  } else {
    popupInventory.textContent = "Out Of Stock";
    popupInventory.style.color = "red";
    document.getElementById("popup-add-cart").disabled = true;
  }
}

/* 
   quantity buttons
 */

const minusBtn = document.querySelector(".qty-minus");
const plusBtn = document.querySelector(".qty-plus");
minusBtn.addEventListener("click", () => {
  let qty = Number(popupQuantity.value);

  if (qty > 1) {
    popupQuantity.value = qty - 1;
  }
});

plusBtn.addEventListener("click", () => {
  let qty = Number(popupQuantity.value);

  popupQuantity.value = qty + 1;
});

/* 
   AJAX ADD TO CART
 */

const addButton = document.getElementById("popup-add-cart");
const loader = document.getElementById("popup-loader");
addButton.addEventListener("click", addToCart);

function addToCart() {
  loader.classList.remove("hidden");
  console.log("Adding to cart:");
  addButton.disabled = true;

  fetch("/cart/add.js", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      id: popupVariant.value,

      quantity: Number(popupQuantity.value),
    }),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Add To Cart Failed");
      }

      return response.json();
    })

    .then((data) => {
      loader.classList.add("hidden");
      addButton.disabled = false;
      closePopup();

      
   updateFreeGift();      
   refreshCartDrawer();




      showSuccessPopup();
      updateCartBubble();
      document.dispatchEvent(new CustomEvent("cart:refresh"));
    })

    .catch((error) => {
      loader.classList.add("hidden");
      addButton.disabled = false;

      alert(error.message);
    });
}

function updateCartBubble() {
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

/* 
   success popup
*/

const successPopup = document.getElementById("cart-success-popup");
const continueShopping = document.querySelector(".continue-shopping");

function showSuccessPopup() {
  successPopup.classList.remove("hidden");
}

continueShopping.addEventListener("click", () => {
  successPopup.classList.add("hidden");
 updateFreeGift();

});

/* 
 close sucess popup when clicking outside   
*/

successPopup.addEventListener("click", (event) => {
  if (event.target === successPopup) {
    successPopup.classList.add("hidden");
  }
});

/* 
   esc key closes popups 
 */

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    popup.classList.add("hidden");
    successPopup.classList.add("hidden");
  }
});

/*
   direct add to cart buttons
   (Single Variant Products)
*/

const quickButtons = document.querySelectorAll(
  ".quick-add-btn[data-variant-id]",
);

quickButtons.forEach((button) => {
  button.addEventListener("click", () => {
    console.log("Quick Add to Cart Clicked");
    const variantId = button.dataset.variantId;

    button.disabled = true;

    button.textContent = "Adding...";

    fetch("/cart/add.js", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        id: variantId,
        quantity: 1,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to add product.");
        }

        return response.json();
      })

      .then(async () => {
        button.disabled = false;
        button.textContent = "Add To Cart";


        await updateFreeGift();     
        await refreshCartDrawer();

        DrawerOpen();

        const cart = await fetch("/cart.js").then((res) => res.json());

        const cartBubble = document.querySelector(".cart-count-bubble");
        if (cartBubble) {
          if (cart.item_count > 0) {
            cartBubble.innerHTML = `
                <span aria-hidden="true">${cart.item_count}</span>
                <span class="visually-hidden">
                    ${cart.item_count} items
                </span>
            `;
            cartBubble.classList.remove("hidden");
          } else {
            cartBubble.classList.add("hidden");
          }
        }
      })
      .catch((error) => {
        button.disabled = false;

        button.textContent = "Add To Cart";

        alert(error.message);
      });
  });
});

/* 
   reset popup content when closed
 */

function resetPopup() {
  popupQuantity.value = 1;
  popupVariant.innerHTML = "";
  popupImage.src = "";
  popupTitle.textContent = "";
  popupVendor.textContent = "";
  popupPrice.textContent = "";
  popupInventory.textContent = "";
}

/* 
   override close popup function to reset content
*/

function closePopup() {
  popup.classList.add("hidden");
  resetPopup();
}

// product loader







