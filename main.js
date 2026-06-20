document.addEventListener('DOMContentLoaded', () => {

    // =====================================================
    // 1. Custom Cursor Logic
    // =====================================================
    const cursorDot = document.getElementById('cursorDot');
    const cursorCircle = document.getElementById('cursorCircle');
    const body = document.body;

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        document.addEventListener('mousemove', (e) => {
            const { clientX: x, clientY: y } = e;

            cursorDot.style.left = `${x}px`;
            cursorDot.style.top = `${y}px`;

            cursorCircle.style.left = `${x}px`;
            cursorCircle.style.top = `${y}px`;
        });

        document.querySelectorAll('a, button, .nav-link').forEach(el => {
            el.addEventListener('mouseenter', () => body.classList.add('hovering-link'));
            el.addEventListener('mouseleave', () => body.classList.remove('hovering-link'));
        });

        document.querySelectorAll('[data-cursor="view"]').forEach(el => {
            el.addEventListener('mouseenter', () => {
                body.classList.add('hovering-view');
                cursorCircle.innerText = "VIEW";
            });
            el.addEventListener('mouseleave', () => {
                body.classList.remove('hovering-view');
                cursorCircle.innerText = "";
            });
        });
    }

    // =====================================================
    // 2. Navbar Scroll Effect
    // =====================================================
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('bg-white', 'shadow-sm');
            navbar.classList.remove('navbar-dark');
        } else {
            navbar.classList.remove('bg-white', 'shadow-sm');
        }
    });

    // =====================================================
    // 3. CRYPTO ENGINE (GBP → BTC)
    // =====================================================
    const btcPriceEl = document.getElementById('btc-live-price');
    const propertyPrices = document.querySelectorAll('.btc-price span');

    let btcUsd = null;   // BTC / USD
    let gbpUsd = null;   // GBP / USD
    let wsConnected = false;

    // ---------- GBP → USD (REST, редко)
    async function fetchGbpUsd() {
        try {
            const res = await fetch(
                'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,gbp'
            );
            const data = await res.json();

            // GBP → USD через BTC (надёжно без FX API)
            gbpUsd = data.bitcoin.usd / data.bitcoin.gbp;
        } catch (err) {
            console.error('GBP/USD fetch error', err);
        }
    }

    // ---------- UI Update
    function updateCryptoUI() {
        if (!btcUsd || !gbpUsd) return;

        // BTC Widget
        if (btcPriceEl) {
            btcPriceEl.innerText =
                '$' + btcUsd.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                });
        }

        // Property cards
        propertyPrices.forEach(el => {
            const gbpPrice = parseFloat(el.dataset.priceGbp);
            if (!gbpPrice) return;

            const usdPrice = gbpPrice * gbpUsd;
            const btcValue = usdPrice / btcUsd;

            el.innerText = btcValue.toFixed(4) + ' BTC';
        });
    }

    // ---------- Bybit WebSocket (BTCUSDT)
    function initBybitWS() {
        const ws = new WebSocket('wss://stream.bybit.com/v5/public/spot');

        ws.onopen = () => {
            wsConnected = true;
            ws.send(JSON.stringify({
                op: "subscribe",
                args: ["tickers.BTCUSDT"]
            }));
        };

        ws.onmessage = (event) => {
            const msg = JSON.parse(event.data);
            if (msg.topic === "tickers.BTCUSDT" && msg.data?.lastPrice) {
                btcUsd = parseFloat(msg.data.lastPrice);
                updateCryptoUI();
            }
        };

        ws.onerror = ws.onclose = () => {
            if (wsConnected) {
                wsConnected = false;
                fallbackCoinGecko();
            }
        };
    }

    // ---------- Fallback BTC price
    async function fallbackCoinGecko() {
        try {
            const res = await fetch(
                'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd'
            );
            const data = await res.json();
            btcUsd = data.bitcoin.usd;
            updateCryptoUI();
        } catch (err) {
            console.error('Fallback error', err);
        }
    }

    // ---------- Init Crypto
    fetchGbpUsd();
    setInterval(fetchGbpUsd, 300000); // 5 минут
    initBybitWS();

    // =====================================================
    // 4. Smooth Scroll
    // =====================================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

});
