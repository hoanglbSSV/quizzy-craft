(() => {
  const style = document.createElement('style');
  style.textContent = `
    .portrait .src {
      right: 132px;
      bottom: 365px;
      font-size: 17px;
      color: #fff9;
    }
    .portrait .chip {
      top: 184px;
      color: #fff;
    }
    .wt-pop {
      left: 52px;
      right: 104px;
      color: #ffd600;
      line-height: 1.03;
      letter-spacing: .02em;
      -webkit-text-stroke: 12px #090d0a;
      paint-order: stroke fill;
      text-shadow: 0 8px #090d0a, 0 18px 34px #000b;
    }
    .wt-pop .w { color: #fff; }
    .wt-pop span { display: block; }
    .wt-pop span + span { margin-top: 12px; }
    .wt-top {
      height: 630px;
      background: linear-gradient(180deg, #0a130e94, #0a130e41 56%, transparent);
    }
  `;
  document.head.append(style);
})();
