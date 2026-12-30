/* eslint-disable no-unused-vars */
/* eslint-disable no-undef */
/* requires:
autogrow.min.js
bootstrap-hover-dropdown.min.js
cookieconsent.min.js
datatables.min.js
jquery.ImageMapResize.js
jquery.magnific-popup.min.js
jquery.qtip.js
jquery.roundabout.min.js
js.cookie.min.js
loadbottom.js
loadtop.js
owl.carousel.min.js
*/

function getEl(selector, root) {
    return (root || document).querySelector(selector);
}

function getEls(selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
}

function hideElement(el) {
    if (!el) {
        return;
    }
    el.style.display = 'none';
}

function showElement(el) {
    if (!el) {
        return;
    }
    if (el.style.display === 'none') {
        el.style.display = '';
    }
}

function toggleElementVisibility(el) {
    if (!el) {
        return;
    }
    const style = window.getComputedStyle(el);
    if (style.display === 'none') {
        el.style.display = '';
    } else {
        el.style.display = 'none';
    }
}

function setHTML(target, html) {
    const el = typeof target === 'string' ? getEl(target) : target;
    if (el) {
        el.innerHTML = html;
    }
}

function setText(target, text) {
    const el = typeof target === 'string' ? getEl(target) : target;
    if (el) {
        el.textContent = text;
    }
}

function updateNavbarOnScroll() {
    const navbar = getEl('.navbar');
    if (!navbar) {
        return;
    }
    const hasScrolled = window.scrollY > 50;
    const isWide = window.innerWidth > 991;
    if (hasScrolled) {
        navbar.classList.add('navbar-offset', 'navbar-fixed-top');
        navbar.classList.remove('navbar-static-top');
        document.body.style.paddingTop = isWide ? '70px' : '40px';
    } else {
        navbar.classList.remove('navbar-offset', 'navbar-fixed-top');
        navbar.classList.add('navbar-static-top');
        document.body.style.paddingTop = '0px';
    }
}

window.addEventListener('scroll', updateNavbarOnScroll);
window.addEventListener('resize', updateNavbarOnScroll);

function filterParts() {
    getEls('.product').forEach(showElement);

    const minFreq = parseInt(getEl('#amount')?.value || '0', 10);
    const maxFreq = parseInt(getEl('#amount2')?.value || '0', 10);

    for (let i = 0; i < minFreq; i += 1) {
        getEls("div[data-frequency='" + i + "']").forEach(hideElement);
    }

    const cassini16 = getEl('#cassini16')?.checked;
    const cassini8 = getEl('#cassini8')?.checked;
    const ri7100a = getEl('#ri7100a')?.checked;

    if (cassini16 || cassini8 || ri7100a) {
        getEls('div.product:not([data-model])').forEach(hideElement);
    }
    if (cassini16 && cassini8 && !ri7100a) {
        getEls('div[data-model="ri7100a"]').forEach(hideElement);
    }
    if (cassini16 && !cassini8 && ri7100a) {
        getEls('div[data-model="cassini8"]').forEach(hideElement);
    }
    if (cassini16 && !cassini8 && !ri7100a) {
        getEls('div[data-model="cassini8"]').forEach(hideElement);
        getEls('div[data-model="ri7100a"]').forEach(hideElement);
    }
    if (!cassini16 && cassini8 && ri7100a) {
        getEls('div[data-model="cassini16"]').forEach(hideElement);
    }
    if (!cassini16 && cassini8 && !ri7100a) {
        getEls('div[data-model="cassini16"]').forEach(hideElement);
        getEls('div[data-model="ri7100a"]').forEach(hideElement);
    }
    if (!cassini16 && !cassini8 && ri7100a) {
        getEls('div[data-model="cassini16"]').forEach(hideElement);
        getEls('div[data-model="cassini8"]').forEach(hideElement);
    }

    for (let i = maxFreq; i < 200; i += 1) {
        getEls("div[data-frequency='" + i + "']").forEach(hideElement);
    }
}

function onDocumentReady(callback) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', callback);
    } else {
        callback();
    }
}

function initPlugins() {
    getEls('.tooltip-init').forEach((el) => {
        if (typeof jQuery !== 'undefined') {
            jQuery(el).tooltip();
        }
    });

    getEls('.popover-init').forEach((el) => {
        if (typeof jQuery !== 'undefined') {
            jQuery(el).popover();
        }
    });

    getEls('.show-image').forEach((el) => {
        if (typeof jQuery !== 'undefined') {
            jQuery(el).magnificPopup({ type: 'image' });
        }
    });

    if (typeof jQuery !== 'undefined') {
        jQuery('#section-partners #partners-slider').owlCarousel({
            dots: false,
            autoplayTimeout: 2500,
            autoplay: true,
            responsive: {
                0: { items: 1 },
                767: { items: 2 },
                992: { items: 3 },
                1200: { items: 4 }
            },
            loop: true
        });

        jQuery('#jumbotron-slider').owlCarousel({
            items: 1,
            dots: false,
            loop: false,
            rewind: true,
            nav: true,
            navText: ["<svg class='svg-inline--fa fa-angle-left' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-left' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M41.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 256 246.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z'></path></svg>", "<svg class='svg-inline--fa fa-angle-right' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-right' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M278.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L210.7 256 73.4 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z'></path></svg>"],
            autoplay: true,
            autoplayHoverPause: true
        });

        jQuery('#jumbotron-eshop-slider').owlCarousel({
            autoPlay: 5000,
            navigation: true,
            singleItem: true,
            transitionStyle: 'fade',
            navigationText: ["<svg class='svg-inline--fa fa-angle-left' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-left' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M41.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 256 246.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z'></path></svg>", "<svg class='svg-inline--fa fa-angle-right' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-right' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M278.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L210.7 256 73.4 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z'></path></svg>"]
        });

        jQuery('#portfolio-slider').owlCarousel({
            autoPlay: 5000,
            navigation: true,
            singleItem: true,
            slideSpeed: 500,
            navigationText: ["<svg class='svg-inline--fa fa-angle-left' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-left' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M41.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 256 246.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z'></path></svg>", "<svg class='svg-inline--fa fa-angle-right' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-right' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M278.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L210.7 256 73.4 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z'></path></svg>"]
        });

        jQuery('#about-us-slider').owlCarousel({
            autoPlay: 5000,
            singleItem: true,
            transitionStyle: 'fade'
        });

        jQuery('#testimonials-slider').owlCarousel({
            autoPlay: 5000,
            singleItem: true,
            transitionStyle: 'fadeUp'
        });

        jQuery('#features-default-carousel #owl-carousel-default').owlCarousel({
            stopOnHover: true,
            autoPlay: 5000,
            navigation: true,
            singleItem: true,
            slideSpeed: 500,
            transitionStyle: 'fade',
            navigationText: ["<svg class='svg-inline--fa fa-angle-left' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-left' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M41.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 256 246.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z'></path></svg>", "<svg class='svg-inline--fa fa-angle-right' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-right' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M278.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L210.7 256 73.4 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z'></path></svg>"]
        });

        jQuery('#features-fade-carousel #owl-carousel-fade').owlCarousel({
            autoPlay: 5000,
            navigation: true,
            singleItem: true,
            transitionStyle: 'fade',
            navigationText: ["<svg class='svg-inline--fa fa-angle-left' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-left' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M41.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 256 246.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z'></path></svg>", "<svg class='svg-inline--fa fa-angle-right' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-right' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M278.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L210.7 256 73.4 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z'></path></svg>"]
        });

        jQuery('#features-owl-carousel #carousel-wrapper').owlCarousel({
            autoPlay: 3000,
            items: 4,
            itemsDesktop: [1199, 3],
            itemsDesktopSmall: [991, 2]
        });

        getEls('.owl-carousel.hidden-control').forEach((el) => {
            el.addEventListener('mouseenter', () => {
                const prev = el.querySelector('.owl-prev');
                const next = el.querySelector('.owl-next');
                if (prev) {
                    prev.style.transition = 'opacity 0.3s, left 0.3s';
                    prev.style.opacity = '1';
                    prev.style.left = '20px';
                }
                if (next) {
                    next.style.transition = 'opacity 0.3s, right 0.3s';
                    next.style.opacity = '1';
                    next.style.right = '20px';
                }
            });
            el.addEventListener('mouseleave', () => {
                const prev = el.querySelector('.owl-prev');
                const next = el.querySelector('.owl-next');
                if (prev) {
                    prev.style.transition = 'opacity 0.3s, left 0.3s';
                    prev.style.opacity = '0';
                    prev.style.left = '40px';
                }
                if (next) {
                    next.style.transition = 'opacity 0.3s, right 0.3s';
                    next.style.opacity = '0';
                    next.style.right = '40px';
                }
            });
        });

        getEls('.catalogCategoriesSlider').forEach((slider) => {
            jQuery(slider).owlCarousel({
                autoplayTimeout: 4000,
                autoplay: true,
                responsive: {
                    0: { items: 1 },
                    767: { items: 2 },
                    992: { items: 3 },
                    1200: { items: 4 }
                },
                rewind: jQuery(slider).find('img').length > 4,
                autoplayHoverPause: true,
                nav: true,
                navText: ["<svg class='svg-inline--fa fa-angle-left' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-left' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M41.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 256 246.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z'></path></svg>", "<svg class='svg-inline--fa fa-angle-right' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='angle-right' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 512'><path fill='currentColor' d='M278.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L210.7 256 73.4 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z'></path></svg>"],
                dots: true,
                lazyLoad: true
            });
        });

        if (getEl('#eshop-slider') && getEls('#eshop-slider .item img').length > 0) {
            jQuery('#eshop-slider').owlCarousel({
                autoplayHoverPause: true,
                autoplayTimeout: 2500,
                autoplay: true,
                items: sliderNumProduct(getEls('#eshop-slider .item img').length),
                rewind: true,
                margin: 3
            });
        }
    }
}

function replaceTitleAttributes() {
    const elements = document.querySelectorAll('abbr[title]');
    for (let i = 0; i < elements.length; i += 1) {
        elements[i].setAttribute('data-title', elements[i].title);
        elements[i].removeAttribute('title');
    }
}

onDocumentReady(function () {
    updateNavbarOnScroll();

    getEls("a.scroll[href^='#']").forEach((link) => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const hash = this.hash;
            const target = getEl(hash);
            if (!target) {
                return;
            }
            const y = target.getBoundingClientRect().top + window.scrollY - 110;
            window.scrollTo({ top: y, behavior: 'smooth' });
            history.pushState(null, '', hash);
        });
    });

    getEl('#reset-password-toggle')?.addEventListener('click', () => {
        toggleElementVisibility(getEl('#reset-password'));
    });

    getEls('.addtocart').forEach((el) => {
        el.addEventListener('click', () => {
            getEl('#eshop-cart-alert')?.classList.toggle('active');
        });
    });

    getEl('#eshop-cart-alert .close')?.addEventListener('click', () => {
        getEl('#eshop-cart-alert')?.classList.toggle('active');
    });

    getEl('#billing-address-toggle')?.addEventListener('click', () => {
        toggleElementVisibility(getEl('#billing-address'));
    });

    replaceTitleAttributes();

    (function () {
        const cx = '016663888408278794732:a1ud06__nsq';
        const gcse = document.createElement('script');
        gcse.type = 'text/javascript';
        gcse.async = true;
        gcse.src = (document.location.protocol === 'https:' ? 'https:' : 'http:') +
            '//cse.google.com/cse.js?cx=' + cx;
        const s = document.getElementsByTagName('script')[0];
        s.parentNode.insertBefore(gcse, s);
    })();

    const username = Cookies.get('username');
    if (username) {
        const usernameEl = getEl('#username');
        if (usernameEl) {
            usernameEl.innerHTML = "<svg class='svg-inline--fa fa-user' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='user' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 448 512'><path fill='currentColor' d='M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512l388.6 0c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304l-91.4 0z'></path></svg>" + username;
        }
        getEl('#logout')?.classList.remove('hidden');
        getEl('#newuser')?.classList.add('hidden');
    }

    getEl('#docSearchButton')?.addEventListener('click', goSearch);
    getEl('#docSearchButton2')?.addEventListener('click', goSearch2);
    getEl('#docSearchButton3')?.addEventListener('click', goSearch3);
    getEl('#docSearchButton4')?.addEventListener('click', goSearch4);

    const imgNumProduct = getEls('#productImg img').length - 1;
    const sourceLinkEl = getEl('#eshop-slider img:first-child');
    const sourcelink = sourceLinkEl ? sourceLinkEl.getAttribute('src') : '';
    const productDetailImage = getEl('#product-detail-image');
    const productDetailImageLink = getEl('#product-detail-image-link');

    if (imgNumProduct <= 0) {
        if (productDetailImage) {
            productDetailImage.src = '/images/no-image-available.png';
        }
        if (productDetailImageLink) {
            productDetailImageLink.href = '#';
        }
    } else {
        if (productDetailImage) {
            productDetailImage.src = sourcelink;
        }
        if (productDetailImageLink) {
            productDetailImageLink.href = sourcelink;
        }
    }

    if (imgNumProduct > 1) {
        getEls('img').forEach((img) => {
            img.classList.add('img-responsive', 'centerImg');
        });
        getEls('#eshop-slider img').forEach((img) => {
            const parent = img.parentNode;
            if (parent && parent.classList.contains('item')) {
                return;
            }
            const wrapper = document.createElement('div');
            wrapper.className = 'item';
            if (parent) {
                parent.insertBefore(wrapper, img);
                wrapper.appendChild(img);
            }
        });
    }

    function sliderNumProduct(count) {
        return count <= 4 ? count : 4;
    }

    if (imgNumProduct > 1) {
        getEls('#eshop-slider .item img').forEach((img) => {
            img.addEventListener('mouseenter', () => {
                const source = img.getAttribute('src');
                if (productDetailImage && source) {
                    productDetailImage.src = source;
                }
                if (productDetailImageLink && source) {
                    productDetailImageLink.href = source;
                }
            });
        });
    } else {
        getEl('#eshop-slider')?.remove();
    }

    if (imgNumProduct <= 4) {
        getEls('.owl-controls').forEach((el) => el.remove());
    }

    initPlugins();
});

function logout() {
    Cookies.remove('username');
    const usernameEl = getEl('#username');
    if (usernameEl) {
        usernameEl.innerHTML = "<svg class='svg-inline--fa fa-lock' aria-hidden='true' focusable='false' data-prefix='fas' data-icon='lock' role='img' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 448 512'><path fill='currentColor' d='M144 144l0 48 160 0 0-48c0-44.2-35.8-80-80-80s-80 35.8-80 80zM80 192l0-48C80 64.5 144.5 0 224 0s144 64.5 144 144l0 48 16 0c35.3 0 64 28.7 64 64l0 192c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 256c0-35.3 28.7-64 64-64l16 0z'></path></svg> Sign in";
    }
    getEl('#logout')?.classList.add('hidden');
    getEl('#newuser')?.classList.remove('hidden');
}

// Finds a docs search box. On Domino pages the whole page sits inside
// Domino's own <form>, and a <form> nested in another form is dropped by the
// browser, so document.docsSearch can be undefined even though its <input>
// is on the page. Look in the form first, then by id.
function findSearchInput(formName, ids) {
    const form = window.document[formName];
    for (const id of ids) {
        if (form && form[id] && form[id].value !== undefined) return form[id];
    }
    for (const id of ids) {
        const el = document.getElementById(id);
        if (el) return el;
    }
    return null;
}

function goSearch() {
    const input = findSearchInput('docsSearch', ['query']);
    if (!input) return true;
    const searchPhrase = input.value.toString();
    if (searchPhrase === '') {
        getEl('#searchFail')?.classList.remove('hidden');
        input.value = '';
        input.focus();
        return true;
    }
    const searchString = '/roos/Documentation.nsf/webDocs?searchView&SearchFuzzy=TRUE&Query=' + encodeURIComponent(searchPhrase);
    getEl('#searchFail')?.classList.add('hidden');
    input.value = '';
    location.href = searchString;
    return true;
}

function goSearch2() {
    const docSearch2 = window.document.docsSearch2;
    const searchPhrase2 = docSearch2.query2.value.toString();
    if (searchPhrase2 === '') {
        getEl('#searchFail2')?.classList.remove('hidden');
        docSearch2.query2.value = '';
        docSearch2.query2.focus();
        return true;
    }
    const searchString2 = '/roos/Documentation.nsf/webDocs?searchView&SearchFuzzy=TRUE&Query=' + encodeURI(searchPhrase2);
    getEl('#searchFail2')?.classList.add('hidden');
    docSearch2.query2.value = searchPhrase2;
    location.href = searchString2;
    return true;
}

function goSearch3() {
    const docSearch3 = window.document.docsSearch3;
    const searchPhrase3 = docSearch3.query3.value.toString();
    if (searchPhrase3 === '') {
        getEl('#searchFail3')?.classList.remove('hidden');
        docSearch3.query3.value = '';
        docSearch3.query3.focus();
        return true;
    }
    const searchString3 = '/roos/Documentation.nsf/webDocs?searchView&SearchFuzzy=TRUE&Query=' + encodeURI(searchPhrase3);
    getEl('#searchFail3')?.classList.add('hidden');
    docSearch3.query3.value = '';
    location.href = searchString3;
    return true;
}

function goSearch4() {
    // The search box on the documentation search page (docsSearch4). Its input
    // has been id="query" and id="query4" in different versions of the form.
    const input = findSearchInput('docsSearch4', ['query4', 'query']);
    if (!input) return true;
    const searchPhrase4 = input.value.toString();
    if (searchPhrase4 === '') {
        getEl('#searchFail4')?.classList.remove('hidden');
        input.value = '';
        input.focus();
        return true;
    }
    const searchString4 = '/roos/Documentation.nsf/webDocs?searchView&SearchFuzzy=TRUE&Query=' + encodeURIComponent(searchPhrase4);
    getEl('#searchFail4')?.classList.add('hidden');
    getEl('#documentSearch')?.classList.add('active');
    location.href = searchString4;
    return true;
}

function hasCookie() {
    const str = document.cookie.split('; ');
    const result = {};
    for (let i = 0; i < str.length; i += 1) {
        const cur = str[i].split('=');
        result[cur[0]] = cur[1];
    }
    return result.username != null;
}

function doSearch5() {
    const docSearch5 = window.document.docsSearch5;
    const searchPhrase5 = docSearch5.query5.value.toString();
    if (searchPhrase5 === '') {
        getEl('#searchFail5')?.classList.remove('hidden');
        docSearch5.query5.value = '';
        docSearch5.query5.focus();
        return true;
    }
    const searchString5 = encodeURI(searchPhrase5).split('#')[0];
    location.href = '/search.html?query=' + decodeURI(searchString5);
    return;
}

// "All" and "Web" go to /search.html, which lists documentation results first
// and then website results from Google's Programmable Search Element
// (public/js/site-search.js). The Custom Search JSON API that the old search
// called directly is turned off by Google on 2027-01-01.
function roosSearchGo(query, concept) {
	var q = encodeURIComponent((query || '').trim());
	switch (concept) {
		case 'Web':
			location.href = '/search.html?scope=web&query=' + q;
			break;
		case 'Documentation':
			location.href = '/roos/Documentation.nsf/webDocs?searchView&SearchFuzzy=TRUE&Query=' + q;
			break;
		default:
			location.href = '/search.html?query=' + q;
	}
	return true;
}

function searchModal() {
	var concept = document.getElementById('search_concept_modal');
	return roosSearchGo(window.document.modalSearch.query.value, concept ? concept.textContent.trim() : 'All');
}

function searchBar() {
	var concept = document.getElementById('search_concept');
	return roosSearchGo(window.document.search.query.value, concept ? concept.textContent.trim() : 'All');
}

// Kept for callers on Domino pages: send them to the merged search page.
function goSearch5(identifier = null, docs = null, query = null, target = null) {
	var phrase = query;
	if (phrase == null && identifier != null && identifier.dataset) {
		phrase = identifier.dataset.q;
	}
	if (phrase == null && window.document.docsSearch5) {
		phrase = window.document.docsSearch5.query5.value;
	}
	if (!phrase) {
		var fail = document.getElementById('searchFail5');
		if (fail) {
			fail.classList.remove('hidden');
		}
		return true;
	}
	return roosSearchGo(phrase, 'All');
}
