(function () {
    'use strict';

    var CONFIG = { apiUrl: '', maxHistory: 12, maxLength: 500 };

    var WELCOME =
        'Hello! 👋 I am the FELTOM assistant.\n' +
        'Hallo · Hola · Bonjour · Ciao · Olá · Merhaba · مرحباً · 你好\n\n' +
        'Ask me anything about FELTOM, our schools, the MATC or studying English in Malta – in your own language.';

    var CHIPS = [
        { label: 'Find a school', q: 'How can I find an accredited English school in Malta?' },
        { label: 'Why Malta?', q: 'Why should I learn English in Malta?' },
        { label: 'MATC for agents', q: 'What is the MATC course?' },
        { label: 'Become a member', q: 'How can my school become a FELTOM member?' },
        { label: 'Contact', q: 'How can I contact FELTOM?' },
    ];

    var FAQ = [
        {
            k: ['school', 'schule', 'escuela', 'école', 'scuola', 'accredit', 'find'],
            a: 'FELTOM has 13 accredited English language schools in Malta and Gozo. You can see all of them here: [Our Schools](schools.html). Look for the FELTOM Accredited logo.',
        },
        {
            k: ['why malta', 'malta', 'weather', 'climate', 'safe', 'sicher'],
            a: 'English is an official language in Malta, the climate is mild and sunny, the island is safe and multicultural. Read more: [Why Malta](why-malta.html).',
        },
        {
            k: ['matc', 'agent', 'agentur', 'course', 'kurs', 'icef'],
            a: 'The MATC (Malta Agents Training Certificate) is a free online course for education agents (about 6 hours, self-paced, with optional exam and certificate). Details: [MATC](matc.html) and [For Agents](agents.html).',
        },
        {
            k: ['member', 'join', 'mitglied', 'beitreten'],
            a: 'To join FELTOM, a school must be registered, have taught English for at least 5 years, and meet our accreditation criteria. See [Become a member](membership.html) or [Join us](join.html).',
        },
        {
            k: ['accreditation', 'akkreditierung', 'logo', 'quality'],
            a: "FELTOM's accreditation scheme benchmarks the quality of member schools (academic management, student support, facilities, operations). More: [Accreditation](accreditation.html).",
        },
        {
            k: ['intern', 'praktikum', 'volunteer', 'career', 'job'],
            a: 'We offer internships, volunteering and careers. See [Join us](join.html) – or write to info@feltom.com.',
        },
        {
            k: ['sponsor', 'partner', 'collaborat'],
            a: 'You can support FELTOM as a sponsor or partner: [Sponsorships](sponsorships.html), [Partnerships](partnerships.html).',
        },
        {
            k: ['contact', 'kontakt', 'email', 'phone', 'telefon', 'address', 'adresse', 'where'],
            a: 'Email: info@feltom.com\nPhone: +356 2131 0927\nAddress: The Exchange Building, 64 Republic Street, Valletta, VLT 1117, Malta\n[Contact page](contact.html)',
        },
    ];

    var FALLBACK_TEXT =
        'I am currently in offline mode and can only answer basic questions. For everything else please contact us: info@feltom.com · +356 2131 0927 ([Contact](contact.html)).';
    var $ = function (s, r) {
        return (r || document).querySelector(s);
    };

    var history = [];
    try {
        history = JSON.parse(sessionStorage.getItem('fc-history') || '[]');
    } catch (e) {}

    var busy = false;

    function save() {
        try {
            sessionStorage.setItem('fc-history', JSON.stringify(history.slice(-CONFIG.maxHistory)));
        } catch (e) {}
    }

    function esc(s) {
        return s
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function format(text) {
        var html = esc(text);
        html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, url) {
            var u = url.replace(/&amp;/g, '&');
            var ok =
                /^(https?:\/\/|mailto:|tel:)/i.test(u) || /^[\w\-\/]+\.html(#[\w\-]*)?$/.test(u);
            if (!ok) return label;
            var ext = /^https?:/i.test(u);
            return (
                '<a href="' +
                esc(u) +
                '"' +
                (ext ? ' target="_blank" rel="noopener noreferrer"' : '') +
                '>' +
                label +
                '</a>'
            );
        });
        html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        html = html.replace(
            /(^|[\s(>])([\w.+-]+@[\w-]+\.[\w.-]+)/g,
            '$1<a href="mailto:$2">$2</a>',
        );
        return html;
    }

    var root = document.createElement('div');
    root.id = 'fc-root';
    root.innerHTML =
        '<button id="fc-launch" type="button" aria-label="Open chat" aria-expanded="false" aria-controls="fc-win">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-5.5A8 8 0 1 1 21 12z"/></svg>' +
        '<span>Need help?</span>' +
        '</button>' +
        '<section id="fc-win" role="dialog" aria-label="FELTOM chat assistant">' +
        '<div id="fc-head">' +
        '<span class="fc-av"><img src="images/icons/feltom-favicon.png" alt=""></span>' +
        '<div><strong>FELTOM Assistant</strong><small>Ask in any language</small></div>' +
        '<button type="button" id="fc-close" aria-label="Close chat"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
        '</div>' +
        '<div id="fc-msgs" role="log" aria-live="polite"></div>' +
        '<form id="fc-form" autocomplete="off">' +
        '<textarea id="fc-in" rows="1" maxlength="' +
        CONFIG.maxLength +
        '" placeholder="Type your question…" aria-label="Your question"></textarea>' +
        '<button id="fc-send" type="submit" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M3 11.5 21 3l-8.5 18-2.2-7.3z"/></svg></button>' +
        '</form>' +
        '<div id="fc-note">AI assistant – answers may contain mistakes. For binding information contact info@feltom.com.</div>' +
        '</section>';
    document.body.appendChild(root);

    var launch = $('#fc-launch'),
        msgs = $('#fc-msgs'),
        input = $('#fc-in'),
        form = $('#fc-form'),
        sendBtn = $('#fc-send');

    function addMsg(role, text) {
        var d = document.createElement('div');
        d.className = 'fc-m ' + role;
        d.innerHTML = format(text);
        msgs.appendChild(d);
        msgs.scrollTop = msgs.scrollHeight;
        return d;
    }

    function showChips() {
        var c = document.createElement('div');
        c.id = 'fc-chips';
        CHIPS.forEach(function (ch) {
            var b = document.createElement('button');
            b.type = 'button';
            b.textContent = ch.label;
            b.addEventListener('click', function () {
                send(ch.q);
            });
            c.appendChild(b);
        });
        msgs.appendChild(c);
    }

    function removeChips() {
        var c = $('#fc-chips');
        if (c) c.remove();
    }

    function render() {
        msgs.innerHTML = '';
        addMsg('bot', WELCOME);
        if (!history.length) showChips();
        history.forEach(function (h) {
            addMsg(h.role === 'user' ? 'user' : 'bot', h.content);
        });
    }

    function open() {
        root.classList.add('open');
        launch.setAttribute('aria-expanded', 'true');
        setTimeout(function () {
            input.focus();
        }, 50);
        msgs.scrollTop = msgs.scrollHeight;
        try {
            sessionStorage.setItem('fc-open', '1');
        } catch (e) {}
    }

    function close() {
        root.classList.remove('open');
        launch.setAttribute('aria-expanded', 'false');
        launch.focus();
        try {
            sessionStorage.removeItem('fc-open');
        } catch (e) {}
    }

    function offlineAnswer(q) {
        var t = q.toLowerCase();
        for (var i = 0; i < FAQ.length; i++) {
            for (var j = 0; j < FAQ[i].k.length; j++) {
                if (t.indexOf(FAQ[i].k[j]) !== -1) return FAQ[i].a;
            }
        }
        return FALLBACK_TEXT;
    }

    function askServer() {
        var ctrl = new AbortController();
        var timer = setTimeout(function () {
            ctrl.abort();
        }, 3e4);
        return fetch(CONFIG.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: history.slice(-CONFIG.maxHistory) }),
            signal: ctrl.signal,
        })
            .then(function (r) {
                clearTimeout(timer);
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
            })
            .then(function (data) {
                if (!data || !data.reply) throw new Error('empty');
                return data.reply;
            });
    }

    function send(text) {
        text = (text || '').trim().slice(0, CONFIG.maxLength);
        if (!text || busy) return;
        busy = true;
        sendBtn.disabled = true;
        removeChips();
        addMsg('user', text);
        history.push({ role: 'user', content: text });
        input.value = '';
        autosize();
        var typing = document.createElement('div');
        typing.className = 'fc-m bot fc-typing';
        typing.setAttribute('aria-label', 'Assistant is typing');
        typing.innerHTML = '<i></i><i></i><i></i>';
        msgs.appendChild(typing);
        msgs.scrollTop = msgs.scrollHeight;
        var p = CONFIG.apiUrl
            ? askServer().catch(function () {
                  return offlineAnswer(text) + '\n\n(Connection problem – offline answer.)';
              })
            : new Promise(function (res) {
                  setTimeout(function () {
                      res(offlineAnswer(text));
                  }, 500);
              });
        p.then(function (reply) {
            typing.remove();
            addMsg('bot', reply);
            history.push({ role: 'assistant', content: reply });
            save();
        }).then(function () {
            busy = false;
            sendBtn.disabled = false;
            input.focus();
        });
    }

    function autosize() {
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 96) + 'px';
    }

    launch.addEventListener('click', open);
    $('#fc-close').addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && root.classList.contains('open')) close();
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        send(input.value);
    });

    input.addEventListener('input', autosize);
    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send(input.value);
        }
    });

    render();
    try {
        if (sessionStorage.getItem('fc-open')) open();
    } catch (e) {}
})();
