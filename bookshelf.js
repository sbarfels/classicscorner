const cards = document.querySelector("#cards");
const message = document.querySelector("#message");
const template = document.querySelector("#card-template");
const sortSelect = document.querySelector("#sort");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let books = [];
const state = { status: "read", genre: "All", sort: "title" };

function makeCard(book) {
    const item = template.content.firstElementChild.cloneNode(true)
    const text = {
        title: book.title,
        author: book.author,
        genre: book.genre,
        year: "First published: " + book.year,
        rating: book.rating
            ? "★".repeat(book.rating) + "☆".repeat(5 - book.rating) + ` (${book.rating}/5)`
            : "Not rated yet",
        notes: book.notes
    };
    item.querySelectorAll("[data-field]").forEach(el => {
        el.textContent = text[el.dataset.field];
    });

    const cover = item.querySelector(".cover");
    cover.textContent = book.title;
    if (book.cover) {
        const img = new Image();
        img.alt = "";
        img.onload = () => {
            cover.replaceChildren(img);
            cover.classList.add("has-image");
        };
        img.src = book.cover;
    }

    const card = item.querySelector(".card");
    card.addEventListener("click", () => {
        const flipped = card.getAttribute("aria-pressed") !== "true";
        card.setAttribute("aria-pressed", flipped);
        card.querySelector(".front").setAttribute("aria-hidden", flipped);
        card.querySelector(".back").setAttribute("aria-hidden", !flipped);
        gsap.to(card.querySelector(".card-inner"), {
            rotationY: flipped ? 180 : 0,
            duration: calm ? 0 : 0.7,
            ease: "power2.inOut",
            overwrite: true
        });
    });
    return item;
}

function render() {
    const shown = books
        .filter(b => b.status === state.status)
        .filter(b => state.genre === "All" || b.genre === state.genre)
        .sort((a, b) => state.sort === "author"
            ? (a.authorSort || a.author).localeCompare(b.authorSort || b.author)
            : a.title.replace(/^(the|a|an) /i, "").localeCompare(b.title.replace(/^(the|a|an) /i, "")));

    cards.replaceChildren(...shown.map(makeCard));
    message.textContent = shown.length ? "" : "No books here yet.";

    if (shown.length && !calm) {
        gsap.from(cards.children, { opacity: 0, y: 30, duration: 0.5, stagger: 0.07, ease: "power2.out" });
    }
}