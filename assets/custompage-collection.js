const quickButtons = document.querySelectorAll(
  ".quick-add-btn[data-variant-id]",
);
console.log("858464836486374");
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

quickButtons.forEach((button) => {
  button.addEventListener("click", () => {
   console.log(" ========== ");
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
        // await refreshCartDrawer();

        // DrawerOpen();
        showSuccessPopup();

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

// /*
//    custom collection popup
// */

document.addEventListener("DOMContentLoaded", () => {
  initializePopup();
  toggleClearFiltersButton();
  initializeSearch();
  updatePricePlaceholders();
});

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

// /*
//    initialize popup
// */

function initializePopup() {
  const buttons = document.querySelectorAll(".open-popup");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
     
      const card = button.closest(".custom-card");
  
      const json = card.querySelector(".product-json").textContent;
      currentProduct = JSON.parse(json);

      openPopup(currentProduct);
    });
  });
}

// /*
//    OPEN POPUP
// */

function openPopup(product) {
 const url = new URL(window.location.href);
  popup.classList.remove("hidden");
  popupTitle.textContent = product.title;
  popupVendor.textContent = product.vendor;
  popupImage.src = product.featured_image;
  popupImage.alt = product.title;
  popupVariant.innerHTML = "";
  product.variants.forEach((variant) => {
    const option = document.createElement("option");
  if (url.searchParams.get("filter.v.availability") === "0") {

    if (variant.inventory_quantity <= 0) {
      option.value = variant.id;
      option.textContent = variant.title;
      option.dataset.price = variant.price / 100;
      option.dataset.inventory = variant.inventory_quantity;
      popupVariant.appendChild(option);
    
    }

  } else if(url.searchParams.get("filter.v.availability") === "1"){
     if (variant.inventory_quantity >=1) {
    option.value = variant.id;
    option.textContent = variant.title;
    option.dataset.price = variant.price / 100;
    option.dataset.inventory = variant.inventory_quantity;
    popupVariant.appendChild(option);
     }
  }else{
      option.value = variant.id;
    option.textContent = variant.title;
    option.dataset.price = variant.price / 100;
    option.dataset.inventory = variant.inventory_quantity;
    popupVariant.appendChild(option);

  }

  });

  updateVariantDetails();
}

// /*
//    CLOSE POPUP
//  */

popupClose.addEventListener("click", closePopup);
popupOverlay.addEventListener("click", closePopup);
function closePopup() {
  popup.classList.add("hidden");
}

// /*
//    variant change
// */

popupVariant.addEventListener("change", updateVariantDetails);

function updateVariantDetails() {
  const selected = popupVariant.options[popupVariant.selectedIndex];
  const inventory = selected.dataset.inventory;
  popupPrice.textContent = selected.dataset.price;
  if (inventory > 0) {
    popupInventory.textContent = inventory + " In Stock";
    popupInventory.style.color = "green";
    document.getElementById("popup-add-cart").disabled = false;
    document.getElementById("popup-add-cart").textContent="Add to Cart";
  } else {
    popupInventory.textContent = "";
    popupInventory.style.color = "red";
    document.getElementById("popup-add-cart").disabled = true;
    document.getElementById("popup-add-cart").textContent="Sold Out";
  }
}

// /*
//    quantity buttons
//  */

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

// /*
//    AJAX ADD TO CART
//  */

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

// /*
//    success popup
// */

const successPopup = document.getElementById("cart-success-popup");
const continueShopping = document.querySelector(".continue-shopping");

function showSuccessPopup() {
  successPopup.classList.remove("hidden");
}

continueShopping.addEventListener("click", () => {
  successPopup.classList.add("hidden");
});

/* 
 close sucess popup when clicking outside   
*/

successPopup.addEventListener("click", (event) => {
  if (event.target === successPopup) {
    successPopup.classList.add("hidden");
  }
});

function loadCollection(url) {
  fetch(url)
    .then((response) => response.text())
    .then((html) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");

      document.querySelector("#CollectionContainer").innerHTML =
        doc.querySelector("#CollectionContainer").innerHTML;

      document.querySelector("#collection-sidebar").innerHTML =
        doc.querySelector("#collection-sidebar").innerHTML;

      document.querySelector(".mobile-view-enable p").innerHTML =
      doc.querySelector(".mobile-view-enable p").innerHTML;

      history.replaceState({}, "", url);

      // Reinitialize events
      updateNoProductsMessage();
      toggleClearFiltersButton();
      resetFiltersOnViewportChange();
      initializeSearch();
      initializePopup();
      updatePricePlaceholders();
    if (!enablePagination) {
  const trigger = document.querySelector("#scroll-trigger");
  if (trigger) {
    observer.observe(trigger);
  }
}
     
    });
}
document.addEventListener("change", function (e) {
  if (!e.target.closest("#CollectionFiltersForm")) return;
  const form = document.getElementById("CollectionFiltersForm");
  // Current URL liya
  const url = new URL(window.location.href);
  // Purane filter parameters
  [...url.searchParams.keys()].forEach((key) => {
    if (key.startsWith("filter.")) {
      url.searchParams.delete(key);
    }
  });

  // Form ke naye filters add
  const formData = new FormData(form);

  for (const [key, value] of formData.entries()) {
    if (value !== "") {
      url.searchParams.append(key, value);
    }
  }
  
  loadCollection(url.pathname + "?" + url.searchParams.toString());
 
});

document.addEventListener("click", function (e) {
  if (e.target.id !== "clear-filters") return;
  const url = new URL(window.location.href);
  [...url.searchParams.keys()].forEach((key) => {
    if (key.startsWith("filter.")) {
      url.searchParams.delete(key);
    }
  });
  if (url.searchParams.has("sort_by")) {
    url.searchParams.delete("sort_by");
  }

  loadCollection(url.pathname + "?" + url.searchParams.toString());
});

document.addEventListener("change", function (e) {
  if (e.target.id !== "sort-by") return;
  const url = new URL(window.location.href);
  url.searchParams.set("sort_by", e.target.value);
  loadCollection(url.pathname + "?" + url.searchParams.toString());

});

function toggleClearFiltersButton() {
  const clearBtn = document.getElementById("clear-filters");
  // console.log(clearBtn);
  // console.log(window.location.search);

  if (!clearBtn) return;
  const params = new URLSearchParams(window.location.search);

  let hasFilters = false;
  // ||key==="sort_by"
  for (const [key, value] of params.entries()) {
    if (key.startsWith("filter.") && value.trim() !== "") {
      hasFilters = true;
      break;
    }
  }
  //  console.log("hasFilters =", hasFilters);

  clearBtn.style.display = hasFilters ? "block" : "none";
}
toggleClearFiltersButton();

let loading = false;

const observer = new IntersectionObserver(
  async (entries) => {
    if (!entries[0].isIntersecting || loading) return;
    const nextPage = document.querySelector("#load-more-link");
    if (!nextPage) return;
    loading = true;
    const response = await fetch(nextPage.href);
    const html = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const newProducts = doc.querySelectorAll(".product-item");
    document.querySelector(".collection-grid").append(...newProducts);
    const newNextLink = doc.querySelector("#load-more-link");
    if (newNextLink) {
      nextPage.href = newNextLink.href;
    } else {
      nextPage.remove();
      observer.disconnect();
    }
    loading = false;
  },
  {
    rootMargin: "300px",
  },
);

// observer.observe(document.querySelector("#scroll-trigger"));

document.addEventListener("submit", function (e) {
  if (e.target.id !== "CollectionFiltersForm") return;

  e.preventDefault();

  const form = e.target;
  const url = new URL(window.location.href);

  // Purane filters
  [...url.searchParams.keys()].forEach((key) => {
    if (key.startsWith("filter.")) {
      url.searchParams.delete(key);
    }
  });

  // Naye filters add
  const formData = new FormData(form);

  for (const [key, value] of formData.entries()) {
    if (value !== "") {
      url.searchParams.append(key, value);
    }
  }
  loadCollection(url.pathname + "?" + url.searchParams.toString());

});

//searchBox
function initializeSearch() {
  const searchBox = document.querySelector(".search-box");
  searchBox.addEventListener("input", () => {
    const searchValue = searchBox.value.toLowerCase().trim();
    const products = document.querySelectorAll(".product-item");
    products.forEach((product) => {
      const title = product
        .querySelector(".custom-card-content h3 a")
        .textContent.toLowerCase();

      if (title.includes(searchValue)) {
        product.style.display = "";
      } else {
        product.style.display = "none";
      }
    });
  
    updatePricePlaceholders();
    updateNoProductsMessage()
  });
}

//resize the window
function resetFiltersOnViewportChange() {
  const isMobile = window.innerWidth <= 768;
  const previous = sessionStorage.getItem("viewport");
  const current = isMobile ? "mobile" : "desktop";


  if (previous && previous !== current) {
    const url = new URL(window.location.href);

    [...url.searchParams.keys()].forEach((key) => {
      if (key.startsWith("filter.")) {
        url.searchParams.delete(key);
      }
    });

   if (url.searchParams.has("sort_by")) {
    url.searchParams.delete("sort_by");
  }
    sessionStorage.setItem("viewport", current);
    loadCollection(url.pathname + "?" + url.searchParams.toString());
    updatePricePlaceholders();
    return;
  }
  updatePricePlaceholders();

  sessionStorage.setItem("viewport", current);
}

resetFiltersOnViewportChange();
window.addEventListener("resize", resetFiltersOnViewportChange);


function updateNoProductsMessage() {
  const productItems = document.querySelectorAll(".product-item");
  const noProductsMessage = document.getElementById("no-products-message");

  // Count only visible products
  const visibleProducts = [...productItems].filter(product => {
    return product.style.display !== "none";
  });

  if (visibleProducts.length === 0) {
    noProductsMessage.style.display = "block";
   
  } else {
    noProductsMessage.style.display = "none";
  }
}
updateNoProductsMessage();
updatePricePlaceholders();



function updatePricePlaceholders() {
  const products = document.querySelectorAll(".product-item");
  const minInput = document.getElementById("min-price-input");
  const maxInput = document.getElementById("max-price-input");

  let minPrice = Infinity;
  let maxPrice = 0;

  products.forEach(product => {
    // Sirf visible products
    if (window.getComputedStyle(product).display !== "none") {
      const price = Number(product.dataset.price) / 100;

      minPrice = Math.min(minPrice, price);
      maxPrice = Math.max(maxPrice, price);
    }
  });

  if (minPrice !== Infinity) {
    minInput.placeholder = `Min  ₹${minPrice}`;
    maxInput.placeholder = `Max  ₹${maxPrice}`;
  } else {
    minInput.placeholder = "Min";
    maxInput.placeholder = "Max";
  }
}
const config = document.getElementById("collection-config");
const enablePagination = config.dataset.pagination === "true";


if (config) {
  const enablePagination = config.dataset.pagination === "true";

  if (!enablePagination) {
    const trigger = document.querySelector("#scroll-trigger");
    if (trigger) {
      observer.observe(trigger);
    }
  }
}