/*
 * Site search for /search.html.
 *
 * Documentation results come first, from the Domino documentation search
 * (/roos/Documentation.nsf/json?searchView...). Website results follow, from
 * Google's Programmable Search Element (cse.js, loaded by roos.js), which
 * replaces the Custom Search JSON API that Google turns off on 2027-01-01.
 * The Element's `ready` callback hands us its results so both lists render in
 * one style, and web hits for a doc already listed above are dropped.
 *
 * This file must load before cse.js: window.__gcse is read once at startup.
 */
(function () {
    'use strict';

    var GNAME = 'roos-web';
    var DOCS_SEARCH = '/roos/Documentation.nsf/json?searchView&SearchFuzzy=TRUE&Query=';
    var DOCS_VIEW = '/roos/Documentation.nsf/webDocs?searchView&SearchFuzzy=TRUE&Query=';
    var DOCS_FIRST = 3;   // docs shown before the website results
    var DOCS_PAGE = 10;   // added by each "show more"
    var DOC_ID = /\b([A-Z]{4}-[A-Z0-9]{6})\b/;

    var ICON_DOC = '<svg aria-hidden="true" style="vertical-align:middle; margin-right:6px;" width="1em" height="1em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M4 1h5v1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V6h1v7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z"/><path d="M9 4.5V1l5 5h-3.5A1.5 1.5 0 0 1 9 4.5z"/><path fill-rule="evenodd" d="M5 11.5a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5zm0-2a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0-2a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5z"/></svg>';
    var ICON_WEB = '<svg aria-hidden="true" style="vertical-align:middle; margin-right:6px;" width="0.8em" height="0.8em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M1.018 7.5h2.49c.03-.877.138-1.718.312-2.5H1.674a6.958 6.958 0 0 0-.656 2.5zM2.255 4H4.09a9.266 9.266 0 0 1 .64-1.539 6.7 6.7 0 0 1 .597-.933A7.024 7.024 0 0 0 2.255 4zM8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zm-.5 1.077c-.67.204-1.335.82-1.887 1.855-.173.324-.33.682-.468 1.068H7.5V1.077zM7.5 5H4.847a12.5 12.5 0 0 0-.338 2.5H7.5V5zm1 2.5V5h2.653c.187.765.306 1.608.338 2.5H8.5zm-1 1H4.51a12.5 12.5 0 0 0 .337 2.5H7.5V8.5zm1 2.5V8.5h2.99a12.495 12.495 0 0 1-.337 2.5H8.5zm-1 1H5.145c.138.386.295.744.468 1.068.552 1.035 1.218 1.65 1.887 1.855V12zm-2.173 2.472a6.695 6.695 0 0 1-.597-.933A9.267 9.267 0 0 1 4.09 12H2.255a7.024 7.024 0 0 0 3.072 2.472zM1.674 11H3.82a13.651 13.651 0 0 1-.312-2.5h-2.49c.062.89.291 1.733.656 2.5zm8.999 3.472A7.024 7.024 0 0 0 13.745 12h-1.834a9.278 9.278 0 0 1-.641 1.539 6.688 6.688 0 0 1-.597.933zM10.855 12H8.5v2.923c.67-.204 1.335-.82 1.887-1.855A7.98 7.98 0 0 0 10.855 12zm1.325-1h2.146c.365-.767.594-1.61.656-2.5h-2.49a13.65 13.65 0 0 1-.312 2.5zm.312-3.5h2.49a6.959 6.959 0 0 0-.656-2.5H12.18c.174.782.282 1.623.312 2.5zM11.91 4a9.277 9.277 0 0 0-.64-1.539 6.692 6.692 0 0 0-.597-.933A7.024 7.024 0 0 1 13.745 4h-1.834zm-1.055 0H8.5V1.077c.67.204 1.335.82 1.887 1.855.173.324.33.682.468 1.068z"/></svg>';

    var state = {
        query: '',
        scope: 'all',      // 'all' = docs + web, 'web' = web only
        docs: [],
        docsShown: 0,
        docsPromise: Promise.resolve([]),
        docsSeq: 0,
        lastWeb: null      // last results the Element handed us, to redraw
    };

    // ---------- documentation search ----------

    // The Domino "json" form writes its hits into an inline script as a JS
    // object literal (unescaped backslashes, trailing comma), so JSON.parse
    // fails on it. Read each { "content", "htmlTitle", "formattedUrl" } entry.
    var ENTRY = /\{\s*"content":\s*"((?:[^"\\]|\\.)*)",\s*"htmlTitle":\s*"((?:[^"\\]|\\.)*)",\s*"formattedUrl":\s*"((?:[^"\\]|\\.)*)"\s*\}/g;

    function unescapeLiteral(s) {
        // \" and \\ are real escapes; anything else (C:\Users) was a literal backslash.
        return s.replace(/\\(["\\\/])/g, '$1');
    }

    function decodeEntities(s) {
        // Domino titles carry HTML entities (&amp;). Parse as inert text.
        return new DOMParser().parseFromString('<!doctype html><body>' + s, 'text/html').body.textContent || '';
    }

    function normalizeDocUrl(url) {
        // A few entries are written as /docsRBEH-XXXXXX?Open (missing slash).
        return url.replace(/\/docs([A-Z]{4}-[A-Z0-9]{6})/, '/docs/$1');
    }

    function parseDocs(html) {
        var start = html.indexOf('{"results":[');
        if (start < 0) {
            return [];
        }
        var end = html.indexOf(']}', start);
        var body = html.slice(start, end < 0 ? undefined : end + 2);
        var seen = {};
        var docs = [];
        var m;
        ENTRY.lastIndex = 0;
        while ((m = ENTRY.exec(body)) !== null) {
            var url = canonicalUrl(normalizeDocUrl(unescapeLiteral(m[3])));
            var id = (url.match(DOC_ID) || [])[1] || url;
            if (seen[id]) {
                continue;  // the view lists some docs twice
            }
            seen[id] = true;
            docs.push({
                id: id,
                url: url,
                title: decodeEntities(unescapeLiteral(m[2])),
                snippet: decodeEntities(unescapeLiteral(m[1])).replace(/\|/g, ' ')
            });
        }
        return docs;
    }

    function fetchDocs(query) {
        return fetch(DOCS_SEARCH + encodeURIComponent(query), { credentials: 'same-origin' })
            .then(function (res) {
                if (!res.ok) {
                    throw new Error('HTTP ' + res.status);
                }
                return res.text();
            })
            .then(parseDocs)
            .catch(function (err) {
                console.warn('Documentation search unavailable', err);
                return [];
            });
    }

    // ---------- rendering ----------

    function el(tag, attrs, children) {
        var node = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) {
            if (k === 'text') {
                node.textContent = attrs[k];
            } else if (k === 'html') {
                node.innerHTML = attrs[k];  // only for our own static icons
            } else {
                node.setAttribute(k, attrs[k]);
            }
        });
        (children || []).forEach(function (c) {
            if (c) {
                node.appendChild(c);
            }
        });
        return node;
    }

    function queryTerms(query) {
        return query.toLowerCase().split(/[\s"]+/).filter(function (t) {
            return t.length > 1 && !/^(and|or|not|the)$/.test(t);
        });
    }

    // Text with the query's words in bold, built as nodes (no HTML injection).
    function highlighted(text, terms) {
        var frag = document.createDocumentFragment();
        if (!terms.length) {
            frag.appendChild(document.createTextNode(text));
            return frag;
        }
        var re = new RegExp('(' + terms.map(function (t) {
            return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }).join('|') + ')', 'gi');
        text.split(re).forEach(function (part, i) {
            frag.appendChild(i % 2 ? el('b', { text: part }) : document.createTextNode(part));
        });
        return frag;
    }

    function resultRow(kind, url, title, snippet, terms) {
        var link = el('a', { href: url, 'class': 'search-result-title' });
        link.innerHTML = kind === 'doc' ? ICON_DOC : ICON_WEB;
        link.appendChild(highlighted(title, terms));
        return el('div', { 'class': 'search-result search-result-' + kind }, [
            link,
            el('div', { 'class': 'search-result-url', text: url.replace(/^https?:\/\//, '') }),
            snippet ? el('div', { 'class': 'search-result-snippet' }, [highlighted(snippet, terms)]) : null
        ]);
    }

    function renderDocs() {
        var box = document.getElementById('docs-results');
        if (!box) {
            return;
        }
        box.textContent = '';
        if (state.scope !== 'all' || !state.query) {
            box.classList.add('hidden');
            return;
        }
        box.classList.remove('hidden');
        var terms = queryTerms(state.query);
        var total = state.docs.length;
        var header = el('h3', { 'class': 'search-section-title' });
        header.innerHTML = ICON_DOC;
        header.appendChild(document.createTextNode('Documentation'));
        if (total) {
            header.appendChild(el('small', { text: ' ' + total + (total === 1 ? ' result' : ' results') }));
        }
        box.appendChild(header);

        if (!total) {
            box.appendChild(el('p', { 'class': 'search-empty', text: 'No documentation matches.' }));
            return;
        }
        var list = el('div', { 'class': 'search-result-list' });
        state.docs.slice(0, state.docsShown).forEach(function (d) {
            list.appendChild(resultRow('doc', d.url, d.title, d.snippet, terms));
        });
        box.appendChild(list);

        var actions = el('div', { 'class': 'search-more' });
        if (state.docsShown < total) {
            var more = el('button', { type: 'button', 'class': 'btn btn-default btn-sm',
                text: 'Show ' + Math.min(DOCS_PAGE, total - state.docsShown) + ' more documentation results' });
            more.addEventListener('click', function () {
                state.docsShown += DOCS_PAGE;
                renderDocs();
            });
            actions.appendChild(more);
        }
        actions.appendChild(el('a', { href: DOCS_VIEW + encodeURIComponent(state.query),
            text: 'Open in documentation search' }));
        box.appendChild(actions);
    }

    // The Element hands back Google click-tracking links
    // (www.google.com/url?...&q=<real url>); show and link the real page.
    function realUrl(url) {
        try {
            var u = new URL(url, location.href);
            if (/(^|\.)google\.[a-z.]+$/.test(u.hostname) && u.pathname === '/url') {
                return u.searchParams.get('q') || u.searchParams.get('url') || url;
            }
        } catch (e) {
            // not a URL; fall through
        }
        return url;
    }

    // One canonical host for every result: https://roos.com/...
    function canonicalUrl(url) {
        return url.replace(/^https?:\/\/(www\.)?roos\.com(?=[\/?#]|$)/i, 'https://roos.com');
    }

    function renderWeb(div, results) {
        var docIds = {};
        if (state.scope === 'all') {
            state.docs.forEach(function (d) { docIds[d.id] = true; });
        }
        var terms = queryTerms(state.query);
        var list = el('div', { 'class': 'search-result-list' });
        var shown = 0;
        (results || []).forEach(function (r) {
            var url = canonicalUrl(realUrl(r.unescapedUrl || r.url || ''));
            if (!url) {
                return;
            }
            var id = (url.match(DOC_ID) || [])[1];
            if (id && docIds[id]) {
                return;  // already listed under Documentation
            }
            list.appendChild(resultRow('web', url, r.titleNoFormatting || url,
                r.contentNoFormatting || '', terms));
            shown += 1;
        });
        var old = div.querySelector('.roos-web-results');
        if (old) {
            old.remove();
        }
        var wrap = el('div', { 'class': 'roos-web-results' });
        var header = el('h3', { 'class': 'search-section-title' });
        header.innerHTML = ICON_WEB;
        header.appendChild(document.createTextNode('Website'));
        wrap.appendChild(header);
        wrap.appendChild(shown ? list : el('p', { 'class': 'search-empty',
            text: results && results.length ? 'Every website result on this page is listed under Documentation.' : 'No website matches.' }));
        div.insertBefore(wrap, div.firstChild);
    }

    // ---------- Programmable Search Element hooks ----------

    window.__gcse = window.__gcse || {};
    window.__gcse.searchCallbacks = {
        web: {
            starting: function (gname, query) {
                if (gname === GNAME && query && query !== state.query) {
                    // A search started from the Element itself (e.g. on load).
                    startDocs(query);
                }
                return query;
            },
            ready: function (gname, query, promos, results, div) {
                if (gname !== GNAME) {
                    return false;  // header modal box: let Google draw it
                }
                state.lastWeb = { div: div, results: results };
                var seq = state.docsSeq;
                // Draw now, then again once docs are in so duplicates drop out.
                renderWeb(div, results);
                state.docsPromise.then(function () {
                    if (seq === state.docsSeq && state.lastWeb && state.lastWeb.results === results) {
                        renderWeb(div, results);
                    }
                });
                return true;  // we drew the results; Google adds its footer/paging
            }
        }
    };

    // ---------- page wiring ----------

    function startDocs(query) {
        state.query = query;
        state.docs = [];
        state.docsShown = DOCS_FIRST;
        var seq = ++state.docsSeq;
        var box = document.getElementById('docs-results');
        if (state.scope === 'all' && box) {
            box.classList.remove('hidden');
            box.textContent = '';
            box.appendChild(el('p', { 'class': 'search-empty', text: 'Searching documentation…' }));
        } else {
            renderDocs();
        }
        state.docsPromise = state.scope === 'all' ? fetchDocs(query) : Promise.resolve([]);
        state.docsPromise.then(function (docs) {
            if (seq !== state.docsSeq) {
                return;  // a newer search replaced this one
            }
            state.docs = docs;
            renderDocs();
        });
    }

    function webElement() {
        var cse = window.google && google.search && google.search.cse && google.search.cse.element;
        return cse ? cse.getElement(GNAME) : null;
    }

    function setConcept(label) {
        var span = document.getElementById('search_concept');
        if (span) {
            span.textContent = label;
        }
    }

    function runSearch(query, scope, push) {
        query = (query || '').trim();
        var fail = document.getElementById('searchFail2');
        if (!query) {
            if (fail) {
                fail.classList.remove('hidden');
            }
            return;
        }
        if (fail) {
            fail.classList.add('hidden');
        }
        if (scope === 'docs') {
            location.href = DOCS_VIEW + encodeURIComponent(query);
            return;
        }
        state.scope = scope === 'web' ? 'web' : 'all';
        setConcept(state.scope === 'web' ? 'Web' : 'All');
        if (push) {
            var params = new URLSearchParams({ query: query });
            if (state.scope === 'web') {
                params.set('scope', 'web');
            }
            history.pushState({ query: query, scope: state.scope }, '', '?' + params.toString());
        }
        startDocs(query);
        var web = webElement();
        if (web) {
            web.execute(query);
        }
    }

    var SCOPES = { 'All': 'all', 'Web': 'web', 'Documentation': 'docs' };

    window.roosSiteSearch = function () {
        var input = document.getElementById('query');
        var concept = (document.getElementById('search_concept') || {}).textContent || 'All';
        runSearch(input ? input.value : '', SCOPES[concept.trim()] || 'all', true);
        return false;
    };

    function fromUrl() {
        var params = new URLSearchParams(location.search);
        var query = params.get('query') || params.get('q') || '';
        var input = document.getElementById('query');
        if (input) {
            input.value = query;
        }
        state.scope = params.get('scope') === 'web' ? 'web' : 'all';
        setConcept(state.scope === 'web' ? 'Web' : 'All');
        return query;
    }

    document.addEventListener('DOMContentLoaded', function () {
        var query = fromUrl();
        if (query) {
            // The Element runs the URL's ?query= itself once cse.js loads
            // (data-queryParameterName="query"); start docs in parallel.
            startDocs(query);
        }
    });

    window.addEventListener('popstate', function () {
        var query = fromUrl();
        if (query) {
            startDocs(query);
            var web = webElement();
            if (web) {
                web.execute(query);
            }
        }
    });
})();
