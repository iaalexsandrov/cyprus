// crypto.js
export function initCryptoEngine() {
    const btcPriceEl = document.getElementById('btc-live-price');
    const propertyPrices = document.querySelectorAll('.btc-price span');
    let btcUsd = null;
    let gbpUsd = null;
    let wsConnected = false;

    async function fetchGbpUsd() {
        try {
            const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,gbp');
            const data = await res.json();
            gbpUsd = data.bitcoin.usd / data.bitcoin.gbp;
        } catch (err) { console.error('GBP/USD fetch error', err); }
    }

    function updateCryptoUI() {
        if (!btcUsd || !gbpUsd) return;
        if (btcPriceEl) btcPriceEl.innerText = '$' + btcUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        propertyPrices.forEach(el => {
            const gbpPrice = parseFloat(el.dataset.priceGbp);
            if (!gbpPrice) return;
            const usdPrice = gbpPrice * gbpUsd;
            const btcValue = usdPrice / btcUsd;
            el.innerText = btcValue.toFixed(4) + ' BTC';
        });
    }

    function initBybitWS() {
        const ws = new WebSocket('wss://stream.bybit.com/v5/public/spot');
        ws.onopen = () => {
            wsConnected = true;
            ws.send(JSON.stringify({ op: "subscribe", args: ["tickers.BTCUSDT"] }));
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

    async function fallbackCoinGecko() {
        try {
            const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd');
            const data = await res.json();
            btcUsd = data.bitcoin.usd;
            updateCryptoUI();
        } catch (err) { console.error('Fallback error', err); }
    }

    fetchGbpUsd();
    setInterval(fetchGbpUsd, 300000);
    initBybitWS();
}
