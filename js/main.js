// =========================================================================
// ГЛОБАЛЬНІ НАЛАШТУВАННЯ
// =========================================================================

if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

const itemsPerPage = 16;

let currentImages = [];
let currentImageIndex = 0;

// =========================================================================
// ПЕРЕМИКАННЯ КАТЕГОРІЙ (БУКЕТИ / БОКСИ)
// =========================================================================

function switchCategory(category) {
    const bouquetsSection = document.getElementById('bouquets-section');
    const boxesSection = document.getElementById('boxes-section');
    const catalogTitle = document.getElementById('catalog-title');
    const buttons = document.querySelectorAll('.tab-btn');

    if (!bouquetsSection || !boxesSection) return;

    buttons.forEach(btn => btn.classList.remove('active'));

    if (category === 'bouquets') {
        bouquetsSection.style.display = 'block';
        boxesSection.style.display = 'none';
        if (buttons[0]) buttons[0].classList.add('active');
        if (catalogTitle) catalogTitle.innerText = 'Наши Букеты';
    } else {
        bouquetsSection.style.display = 'none';
        boxesSection.style.display = 'block';
        if (buttons[1]) buttons[1].classList.add('active');
        if (catalogTitle) catalogTitle.innerText = 'Наши Боксы';
    }

    localStorage.setItem('currentCategory', category);
}

// =========================================================================
// РЕНДЕРИНГ КАТАЛОГУ БУКЕТІВ
// =========================================================================

function renderCatalog(page = 1) {
    const grid = document.getElementById('catalog-grid');
    if (!grid || typeof products === 'undefined') return;

    const start = (page - 1) * itemsPerPage;
    const pageItems = products.slice(start, start + itemsPerPage);

    grid.innerHTML = pageItems.map(product => `
        <div class="product-card" id="prod-${product.id}" data-aos="fade-up">
            <a href="product.html?id=${product.id}" class="img-link">
                <div class="img-container">
                    ${product.isHit ? '<span class="badge">Хит</span>' : ''}
                    <img src="${product.images[0]}" class="img-default" alt="${product.name}">
                    <img src="${product.images[1] || product.images[0]}" class="img-hover" alt="${product.name}">
                </div>
            </a>
            <h3>${product.name}</h3>
            <p class="product-price">${product.price} р.</p>
            <a href="https://t.me/LuxxFlowers" target="_blank" class="btn-buy">
                <i class="fa-solid fa-bag-shopping"></i> Купить
            </a>
        </div>
    `).join('');

    renderPagination(page);
}

// ПАГІНАЦІЯ
function renderPagination(currentPage) {
    const controls = document.getElementById('pagination-controls');
    if (!controls || typeof products === 'undefined') return;

    const totalPages = Math.ceil(products.length / itemsPerPage);
    if (totalPages <= 1) {
        controls.innerHTML = '';
        return;
    }

    let html = '';

    if (currentPage > 1) {
        html += `<button onclick="goToPage(${currentPage - 1})">←</button>`;
    }

    for (let i = 1; i <= totalPages; i++) {
        html += `
            <button onclick="goToPage(${i})" class="${i === currentPage ? 'active' : ''}">
                ${i}
            </button>
        `;
    }

    if (currentPage < totalPages) {
        html += `<button onclick="goToPage(${currentPage + 1})">→</button>`;
    }

    controls.innerHTML = html;
}

// КЛІК ПО ПАГІНАЦІЇ
function goToPage(page) {
    localStorage.setItem('catalogCurrentPage', page);
    renderCatalog(page);

    const catalog = document.getElementById('catalog');
    if (catalog) {
        catalog.scrollIntoView({ behavior: 'smooth' });
    }
}

// =========================================================================
// РЕНДЕРИНГ СОЛОДКИХ БОКСІВ
// =========================================================================

function renderSweetBoxes() {
    const boxesGrid = document.getElementById('boxes-grid');
    if (!boxesGrid || typeof boxesData === 'undefined') return;

    boxesGrid.innerHTML = boxesData.map(box => `
        <div class="product-card" id="prod-${box.id}" data-aos="fade-up">
            <a href="product.html?id=${box.id}" class="img-link">
                <div class="img-container">
                    ${box.isHit ? '<span class="badge">Хит</span>' : ''}
                    <img src="${box.images[0]}" class="img-default" alt="${box.name}">
                    <img src="${box.images[1] || box.images[0]}" class="img-hover" alt="${box.name}">
                </div>
            </a>
            <h3>${box.name}</h3>
            <p class="product-price">${box.price} р.</p>
            <a href="https://t.me/LuxxFlowers" target="_blank" class="btn-buy">
                <i class="fa-solid fa-bag-shopping"></i> Купить
            </a>
        </div>
    `).join('');
}

// =========================================================================
// ГАЛЕРЕЯ НА СТОРІНЦІ ТОВАРУ
// =========================================================================

function changeImage(index) {
    const img = document.getElementById('current-img');
    if (!img || !currentImages || currentImages.length === 0) return;

    currentImageIndex = index;
    img.src = currentImages[index];

    const thumbs = document.querySelectorAll('.thumbnails img');
    thumbs.forEach((thumb, i) => {
        thumb.classList.toggle('active-thumb', i === index);
    });
}

function navGallery(direction) {
    if (!currentImages || currentImages.length === 0) return;

    if (direction === 'prev') {
        currentImageIndex = (currentImageIndex - 1 + currentImages.length) % currentImages.length;
    } else {
        currentImageIndex = (currentImageIndex + 1) % currentImages.length;
    }

    changeImage(currentImageIndex);
}

// =========================================================================
// ЛАЙТБОКС (ПОВНОЕКРАННИЙ ПЕРЕГЛЯД ФОТО)
// =========================================================================

function openLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');

    if (!lightbox || !lightboxImg || !currentImages[currentImageIndex]) return;

    lightboxImg.src = currentImages[currentImageIndex];
    lightbox.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    lightbox.style.display = 'none';
    document.body.style.overflow = '';
}

function navLightbox(direction) {
    navGallery(direction);
    const lightboxImg = document.getElementById('lightbox-img');
    if (lightboxImg) {
        lightboxImg.src = currentImages[currentImageIndex];
    }
}

// =========================================================================
// ІНІЦІАЛІЗАЦІЯ КОДУ ПРИ ЗАВАНТАЖЕННІ
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
    // Ініціалізація анімацій AOS
    if (typeof AOS !== 'undefined') {
        AOS.init({ once: true });
    }

    // ---------------------------------------------------------------------
    // НАЛАШТУВАННЯ ГОЛОВНОЇ СТОРІНКИ (ІНДЕКС)
    // ---------------------------------------------------------------------
 // ---------------------------------------------------------------------
    // НАЛАШТУВАННЯ ГОЛОВНОЇ СТОРІНКИ (ІНДЕКС)
    // ---------------------------------------------------------------------
    if (document.getElementById('catalog-grid')) {
        let pageToRender = 1;

        // РОЗУМНА ПЕРЕВІРКА: Відновлюємо сторінку ТІЛЬКИ якщо повернулися з товару (є хеш #prod-)
        if (window.location.hash && window.location.hash.startsWith('#prod-')) {
            pageToRender = parseInt(localStorage.getItem('catalogCurrentPage')) || 1;
        } else {
            // Якщо це звичайний рефреш (F5) або чистий захід на сайт — скидаємо на 1 сторінку
            localStorage.setItem('catalogCurrentPage', 1);
        }

        const savedCategory = localStorage.getItem('currentCategory') || 'bouquets';

        // Рендеримо каталог із правильно визначеною сторінкою
        renderCatalog(pageToRender);
        renderSweetBoxes();
        switchCategory(savedCategory);

        // ЗАЛІЗОБЕТОННИЙ СКРОЛ ДО КАРТКИ ТОЧНО ЗВЕРХУ
        if (window.location.hash && window.location.hash.startsWith('#prod-')) {
            setTimeout(() => {
                const target = document.querySelector(window.location.hash);
                if (target) {
                    // 1. Примусово вмикаємо відображення картки без зсувів AOS
                    target.classList.add('aos-animate');

                    // 2. Робимо відступ 140px зверху, щоб картка не ховалася під шапку сайту
                    target.style.scrollMarginTop = '140px';

                    // 3. Скролимо розумним нативним методом
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });

                    // 4. Ефектне підсвічування обраного букета
                    target.style.transition = 'box-shadow 0.4s ease-in-out';
                    target.style.boxShadow = '0 0 25px rgba(255, 255, 255, 0.4)';
                    setTimeout(() => target.style.boxShadow = 'none', 1500);
                }
                // Очищуємо хеш, щоб при звичайному оновленні сторінки не скролило знову
                history.replaceState(null, null, window.location.pathname);
            }, 500); // 500мс дає залізобетонну гарантію, що сітка сайту повністю провантажилася
        }
    }

    // ---------------------------------------------------------------------
    // НАЛАШТУВАННЯ СТОРІНКИ ТОВАРУ (PRODUCT)
    // ---------------------------------------------------------------------
    const mainImg = document.getElementById('current-img');
    if (mainImg) {
        mainImg.addEventListener('click', openLightbox);
    }

    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        lightbox.addEventListener('click', e => {
            if (e.target.id === 'lightbox') {
                closeLightbox();
            }
        });
    }

    const arrow = document.querySelector('.arrow-down');
    if (arrow) {
        arrow.addEventListener('click', e => {
            e.preventDefault();
            const catalog = document.getElementById('catalog');
            if (catalog) {
                catalog.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    // =========================================================================
    // ПРЕМІУМ ПАРАЛАКС З ІНЕРЦІЄЮ
    // =========================================================================
    const heroBg = document.querySelector('.hero-bg');
    if (heroBg) {
        window.addEventListener('scroll', () => {
            requestAnimationFrame(() => {
                const scrolled = window.pageYOffset;
                const scale = 1 + (scrolled / 5000);

                if (scrolled <= window.innerHeight) {
                    heroBg.style.transform = `scale(${scale})`;
                }
            });
        });
    }

    // Оновлюємо AOS після завантаження всього контенту
    if (typeof AOS !== 'undefined') {
        setTimeout(() => {
            AOS.refresh();
        }, 600);
    }
});