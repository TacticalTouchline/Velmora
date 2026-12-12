// glossaryLink.js — wraps the FIRST mention of an established Velmoran term
// within a container in a quiet link to its glossary.html entry.
//
// Deliberately narrow term list: only phrases specific enough that they can't
// collide with an ordinary English sentence or a proper noun elsewhere on the
// site (a club name, a person's name, a place). Root morphemes like "vel-" or
// "-grad" are left OUT on purpose — they're substrings of dozens of club and
// character names (Radomir, Stravna Velkomir, Rudar Braskov...) and linking
// them would mean firing mid-word, inside names, constantly. Those stay
// glossary-only, for a reader who goes looking.
//
// Case-sensitive by design: e.g. "The Compact" (the era) is linked, but plain
// "compact" (as in "compact, disciplined football") is not, because the two
// are spelled differently in this site's own prose.
(function () {
  var TERMS = [
    { text: 'hall-ball', id: 'gl-hall-ball' },
    { text: 'saga', id: 'gl-saga' },
    { text: 'Warden', id: 'gl-warden' },
    { text: 'the Moot', id: 'gl-moot' },
    { text: 'The Line', id: 'gl-the-line' },
    { text: 'The Collapse', id: 'gl-the-collapse' },
    { text: 'the Uprising', id: 'gl-the-collapse' },
    { text: 'The Charter', id: 'gl-the-charter' },
    { text: 'The Crown Estate', id: 'gl-the-crown-estate' },
    { text: 'The Coast Occupation', id: 'gl-the-coast-occupation' },
    { text: 'The Compact', id: 'gl-the-compact' },
    { text: 'The Thaw', id: 'gl-the-thaw' },
    { text: 'Bellkeepers', id: 'gl-bellkeeper' },
    { text: 'Bellkeeper', id: 'gl-bellkeeper' },
  ];

  function escapeRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Walk a container and link the first (and only the first) occurrence of
  // each term, skipping text already inside a link, a heading, or a script.
  function linkContainer(root, seenIds) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        var tag = p.tagName;
        if (tag === 'A' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'H1' || tag === 'H2' || tag === 'H3') {
          return NodeFilter.FILTER_REJECT;
        }
        if (p.closest('a, script, style, .rail, .chapter-strip')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    var textNodes = [];
    var n;
    while ((n = walker.nextNode())) textNodes.push(n);

    for (var i = 0; i < textNodes.length; i++) {
      var node = textNodes[i];
      var text = node.nodeValue;
      var bestMatch = null;

      for (var t = 0; t < TERMS.length; t++) {
        var term = TERMS[t];
        if (seenIds.has(term.id)) continue; // already linked once on this page
        var re = new RegExp('\\b' + escapeRe(term.text) + '\\b');
        var m = re.exec(text);
        if (m && (!bestMatch || m.index < bestMatch.index)) {
          bestMatch = { index: m.index, length: m[0].length, term: term };
        }
      }

      if (!bestMatch) continue;

      var before = text.slice(0, bestMatch.index);
      var match = text.slice(bestMatch.index, bestMatch.index + bestMatch.length);
      var after = text.slice(bestMatch.index + bestMatch.length);

      var a = document.createElement('a');
      a.href = 'glossary.html#' + bestMatch.term.id;
      a.className = 'gloss-link';
      a.title = 'Look up "' + match + '" in the glossary';
      a.textContent = match;

      var frag = document.createDocumentFragment();
      if (before) frag.appendChild(document.createTextNode(before));
      frag.appendChild(a);
      if (after) frag.appendChild(document.createTextNode(after));
      node.parentNode.replaceChild(frag, node);

      seenIds.add(bestMatch.term.id);
    }
  }

  // Public entry point. Pass one or more container elements (or a selector
  // string) holding the prose to link. Safe to call more than once; each
  // call tracks its own "already linked" set so a long page doesn't end up
  // with the same term linked in five different sections.
  window.linkGlossaryTerms = function (containers) {
    var els = [];
    if (typeof containers === 'string') {
      els = Array.prototype.slice.call(document.querySelectorAll(containers));
    } else if (containers && containers.length) {
      els = Array.prototype.slice.call(containers);
    } else if (containers) {
      els = [containers];
    }
    var seenIds = new Set();
    els.forEach(function (el) { linkContainer(el, seenIds); });
  };
})();
