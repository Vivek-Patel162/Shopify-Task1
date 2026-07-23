function initializeMobileDrawer() {

    const menu = document.getElementById("main-menu");
    const menuButtons = document.querySelectorAll("#main-menu button");
    const panels = document.querySelectorAll(".drawer-panel");

    const removeAll = document.querySelector(".remove-all");
    const clearBtn = document.querySelector(".panel-clear");

  
menuButtons.forEach(button => {
    button.addEventListener("click", () => {
        // Main menu hide
        menu.classList.add("hide");
        // Sab panels hide
        panels.forEach(panel => panel.classList.remove("active"));
        // Jis button par click hua uska panel show
        const panelId = button.dataset.target;
        document.getElementById(panelId).classList.add("active");
        clearBtn.dataset.filter = panelId;

        // Footer change
        removeAll.classList.add("hide");
        clearBtn.classList.add("show");

    });

});
document.querySelectorAll(".back-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        panels.forEach(panel => panel.classList.remove("active"));
        menu.classList.remove("hide");
        removeAll.classList.remove("hide");
        clearBtn.classList.remove("show");

    });

});

//open close
  const drawer = document.querySelector(".mobile-filter-drawer");
const closeBtn = document.getElementById("drawer-close");

closeBtn.addEventListener("click", () => {
    drawer.classList.remove("active");
});

const openBtn = document.querySelector(".mobile-filter-btn");

openBtn.addEventListener("click", () => {
    drawer.classList.add("active");
});

  
//apply button
const applyBtn=document.querySelector(".apply-btn");
applyBtn.addEventListener("click", () => {
    // drawer.classList.remove("active");
  const form = document.getElementById("sortingFromDrawer");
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

  loadCollection1(url.pathname + "?" + url.searchParams.toString());
});

    // clear event

    clearBtn.addEventListener("click", () => {
    const panel = clearBtn.dataset.filter;
    const url = new URL(window.location.href);
    switch (panel) {

        case "availability-panel":
            url.searchParams.delete("filter.v.availability");
            break;

        case "vendors-panel":
            url.searchParams.delete("filter.p.vendor");
            break;

        case "price-panel":
            url.searchParams.delete("filter.v.price.gte");
            url.searchParams.delete("filter.v.price.lte");
            break;

        case "sort-panel":
            url.searchParams.delete("sort_by");
            break;
    }

    loadCollection1(url.pathname + "?" + url.searchParams.toString());

});
}



 initializeMobileDrawer();
 updatePricePlaceholders1();






document.addEventListener("change", function (e) {
  if (e.target.id !== "mobile-sort-by") return;
  const url = new URL(window.location.href);
  url.searchParams.set("sort_by", e.target.value);
  loadCollection1(url.pathname + "?" + url.searchParams.toString());
});





document.addEventListener("click", function (e) {
  if (e.target.id !== "remove-all") return;
  const url = new URL(window.location.href);
  [...url.searchParams.keys()].forEach((key) => {
    if (key.startsWith("filter.")) {
      url.searchParams.delete(key);
    }
  });
  url.searchParams.delete("sort_by");

  loadCollection1(url.pathname + "?" + url.searchParams.toString());
});
  // const url = new URL(window.location.href);
  // loadCollection1(url.pathname + "?" + url.searchParams.toString());
  










function loadCollection1(url) {
  const drawer = document.querySelector(".mobile-filter-drawer");
  const isDrawerOpen = drawer.classList.contains("active");
console.log("drawer");
  fetch(url)
    .then((response) => response.text())
    .then((html) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");

      document.querySelector("#CollectionContainer").innerHTML =
        doc.querySelector("#CollectionContainer").innerHTML;

      document.querySelector("#collection-sidebar").innerHTML =
      doc.querySelector("#collection-sidebar").innerHTML;


        document.querySelector(".mobile-view-enable").innerHTML =
        doc.querySelector(".mobile-view-enable").innerHTML;
    
        document.querySelector("#mobile-filter-container").innerHTML =
        doc.querySelector("#mobile-filter-container").innerHTML;

if (isDrawerOpen) {
    document
        .querySelector(".mobile-filter-drawer")
        .classList.add("active");
}



      history.replaceState({}, "", url);

      // Reinitialize events
      updatePricePlaceholders1();
      updateNoProductsMessage();
      toggleClearFiltersButton();
      initializeSearch();
      initializeMobileDrawer();
      initializePopup();
      observer.observe(document.querySelector("#scroll-trigger"));
    });
}


// document.addEventListener("change", function (e) {
//   // if (!e.target.closest("#sortingFromDrawer")) return;

// });
function updatePricePlaceholders1() {
  const products = document.querySelectorAll(".product-item");
  const minInput = document.getElementById("min-price-input1");
  const maxInput = document.getElementById("max-price-input1");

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