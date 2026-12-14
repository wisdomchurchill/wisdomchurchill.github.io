# Wisdom Churchill, portfolio

My developer portfolio and the projects it shows. Everything runs as static files, so it is hosted for free on GitHub Pages.

| Folder | What it is |
|---|---|
| `index.html` | The portfolio itself |
| `projects/demo/` | Demo, a website template marketplace (categories, search, live previews in device frames, cart, demo checkout) |
| `projects/bazaarly/` | Bazaarly, a full online store (search, filters, product pages, cart, demo checkout, orders) |
| `projects/asanka/` | Asanka, a restaurant website (menu, pickup ordering, table booking) |
| `projects/taskboard/` | Taskboard, a drag-and-drop project board |
| `api/` | Bazaarly API in Python and Flask, with tests (runs locally, see `api/README.md`) |

All projects are built with plain HTML, CSS and JavaScript. Brands, products, reviews and the restaurant are invented for the demos, and nothing takes payment. Product and food photos come from [Unsplash](https://unsplash.com) and are used under the Unsplash License.

## Make it yours

Name and email live in the `CONFIG` block near the bottom of `index.html`. The profile photo is `wisdom.jpg`; replace it with another 4:5 portrait to change it.

## Publish on GitHub Pages

1. Create a new public repository on GitHub, for example `portfolio`.
2. Upload every file and folder in this folder to it (drag them into **Add file > Upload files**, or push with Git).
3. In the repository go to **Settings > Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After a minute your site is live at `https://YOUR-USERNAME.github.io/portfolio/`.

Tip: name the repository `YOUR-USERNAME.github.io` and the address becomes simply `https://YOUR-USERNAME.github.io/`.

With Git:

```bash
git init
git add .
git commit -m "First version of my portfolio"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/portfolio.git
git push -u origin main
```
