const categories = ["Reviews", "Guides", "Multimedia Maniac"];
const posts = window.POSTS || [];
const params = new URLSearchParams(location.search);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function inline(text) {
  return text
    .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("**")
        ? el("strong", { textContent: part.slice(2, -2) })
        : part.startsWith("*")
          ? el("em", { textContent: part.slice(1, -1) })
          : part,
    );
}

function plain(item) {
  if (typeof item === "string") return item.replace(/\*/g, "");
  return Object.values(item).flat().map(plain).join(" ");
}

function renderBody(item) {
  if (typeof item === "string") return el("p", {}, ...inline(item));
  if (item.h2) return el("h2", {}, ...inline(item.h2));
  if (item.h3) return el("h3", {}, ...inline(item.h3));
  const items = item.ul || item.ol;
  if (items)
    return el(
      item.ul ? "ul" : "ol",
      {},
      ...items.map((t) => el("li", {}, ...inline(t))),
    );
  return null;
}

const list = document.querySelector("#post-list");
if (list) {
  const search = document.querySelector("#search");
  const tabs = document.querySelector("#tabs");
  const current = categories.includes(params.get("category"))
    ? params.get("category")
    : "All";
  const linkFor = (c) =>
    c === "All" ? "blog.html" : "blog.html?category=" + encodeURIComponent(c);
  const count = (c) => posts.filter((p) => p.category === c).length;

  ["All", ...categories].forEach((c) => {
    const a = el("a", { href: linkFor(c), textContent: c });
    if (c === current) a.setAttribute("aria-current", "true");
    tabs.append(a);
  });
  categories.forEach((c) =>
    document
      .querySelector("#category-list")
      .append(
        el(
          "li",
          {},
          el("a", { href: linkFor(c), textContent: `${c} (${count(c)})` }),
        ),
      ),
  );

  function render() {
    const query = search.value.trim().toLowerCase();
    const shown = posts.filter(
      (p) =>
        (current === "All" || p.category === current) &&
        [p.title, p.subtitle, p.preview, ...p.body]
          .join(" ")
          .toLowerCase()
          .includes(query),
    );
    list.replaceChildren(
      ...shown.map((p) =>
        el(
          "li",
          {},
          el(
            "a",
            {
              className: "preview",
              href: "post.html?id=" + encodeURIComponent(p.id),
            },
            el("img", { src: p.image, alt: "" }),
            el(
              "span",
              { className: "preview-text" },
              el("span", { className: "tag", textContent: p.category }),
              el("strong", { textContent: p.title }),
              el("span", { textContent: p.preview }),
            ),
          ),
        ),
      ),
    );
    document.querySelector("#empty").textContent = shown.length
      ? ""
      : "No posts match. Try another search or category.";
  }
  search.addEventListener("input", render);
  render();
} else {
  const main = document.querySelector("#post");
  const post = posts.find((p) => p.id === params.get("id"));
  const back = el("a", { href: "blog.html", textContent: "Back to all posts" });
  if (post) {
    document.title = post.title + " - The Classics Corner";
    main.replaceChildren(
      back,
      el("span", { className: "tag", textContent: post.category }),
      el("h1", { textContent: post.title }),
      el("p", { className: "subtitle", textContent: post.subtitle || "" }),
      el("img", { src: post.image, alt: "" }),
      ...post.body.map(renderBody),
    );
  } else {
    main.replaceChildren(
      el("p", { textContent: "That post wasn't found." }),
      back,
    );
  }
}
