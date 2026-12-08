// Sends the favourite request for one listing
async function toggleFavourite(id) {
    const res = await fetch("/listings/" + id + "/favourite", {
        method: "POST",
        headers: { "Accept": "application/json" },
    });
    if (!res.ok) throw new Error("Request failed");
    return res.json();
}

// Heart buttons and Remove buttons on the Experiences, My listings and Favourites pages
document.addEventListener("click", async function (e) {
    const heart = e.target.closest(".fav-btn");
    const removeBtn = e.target.closest(".fav-remove");
    const btn = heart || removeBtn;
    if (!btn) return;
    e.preventDefault();

    // Logged-out visitors are sent to the login page
    const pageData = document.getElementById("page-data");
    if (pageData && pageData.dataset.loggedIn !== "true") {
        window.location.href = "/login";
        return;
    }

    try {
        let data = await toggleFavourite(btn.dataset.id);

        // The Remove button must always remove. If the listing was already removed
        // somewhere else (for example in another tab), the first click added it back,
        // so send the request once more.
        if (removeBtn && data.favourited) {
            data = await toggleFavourite(btn.dataset.id);
        }

        if (heart) {
            heart.classList.toggle("active", data.favourited);
            heart.setAttribute("aria-pressed", data.favourited);
        }

        // On the Favourites page, a card that is no longer a favourite disappears
        const grid = btn.closest("[data-remove-on-unfavourite]");
        if (grid && !data.favourited) {
            const item = btn.closest(".my-card") || btn.closest(".wl-card");
            if (item) item.remove();

            if (!grid.querySelector(".wl-card")) {
                grid.remove();
                const empty = document.getElementById("fav-empty");
                if (empty) empty.hidden = false;
            }
        }
    } catch (err) {
        console.error(err);
    }
});