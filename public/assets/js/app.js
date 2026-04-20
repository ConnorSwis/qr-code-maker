(() => {
  const QRLibrary = window.QRCodeStyling;
  if (!QRLibrary) {
    console.error("qr-code-styling is not available.");
    return;
  }

  const byId = (id) => document.getElementById(id);

  const elements = {
    dataInput: byId("dataInput"),
    sizeInput: byId("sizeInput"),
    marginInput: byId("marginInput"),
    dotStyle: byId("dotStyle"),
    cornerStyle: byId("cornerStyle"),
    foregroundInput: byId("foregroundInput"),
    backgroundInput: byId("backgroundInput"),
    ecLevel: byId("ecLevel"),
    logoInput: byId("logoInput"),
    logoSize: byId("logoSize"),
    logoMarginToggle: byId("logoMarginToggle"),
    filenameInput: byId("filename"),
    qrMount: byId("qr"),
    downloadPngBtn: byId("downloadPng"),
    downloadSvgBtn: byId("downloadSvg"),
  };

  if (Object.values(elements).some((el) => !el)) {
    console.error("QR Maker failed to initialize due to missing DOM elements.");
    return;
  }

  const clamp = (value, min, max, fallback) => {
    const numeric = Number.parseInt(value, 10);
    const normalized = Number.isNaN(numeric) ? fallback : numeric;
    return Math.max(min, Math.min(max, normalized));
  };

  const debounce = (fn, ms = 180) => {
    let timeoutId = null;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), ms);
    };
  };

  const readAsDataURL = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const safeName = (name) =>
    String(name)
      .trim()
      .replace(/[^a-z0-9\-_]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase() || "qr-code";

  const getSize = () => clamp(elements.sizeInput.value, 128, 1024, 320);
  const getMargin = () => clamp(elements.marginInput.value, 0, 32, 4);
  const getLogoScale = () => clamp(elements.logoSize.value, 10, 80, 22) / 100;
  const getLogoPadding = () =>
    elements.logoMarginToggle.checked ? Math.round(getSize() * 0.02) : 0;

  const qr = new QRLibrary({
    width: getSize(),
    height: getSize(),
    type: "canvas",
    data: elements.dataInput.value,
    margin: getMargin(),
    qrOptions: { errorCorrectionLevel: elements.ecLevel.value },
    dotsOptions: {
      color: elements.foregroundInput.value,
      type: elements.dotStyle.value,
    },
    cornersSquareOptions: {
      color: elements.foregroundInput.value,
      type: elements.cornerStyle.value,
    },
    cornersDotOptions: {
      color: elements.foregroundInput.value,
      type: elements.cornerStyle.value,
    },
    backgroundOptions: { color: elements.backgroundInput.value },
    image: undefined,
    imageOptions: {
      crossOrigin: "anonymous",
      imageSize: getLogoScale(),
      margin: getLogoPadding(),
      hideBackgroundDots: true,
    },
  });

  qr.append(elements.qrMount);

  const updateQrData = debounce(() => {
    qr.update({ data: elements.dataInput.value });
  }, 120);

  const updateDimensions = () => {
    const size = getSize();
    qr.update({ width: size, height: size, margin: getMargin() });
  };

  const updateStyles = () => {
    qr.update({
      dotsOptions: {
        color: elements.foregroundInput.value,
        type: elements.dotStyle.value,
      },
      cornersSquareOptions: {
        color: elements.foregroundInput.value,
        type: elements.cornerStyle.value,
      },
      cornersDotOptions: {
        color: elements.foregroundInput.value,
        type: elements.cornerStyle.value,
      },
      backgroundOptions: { color: elements.backgroundInput.value },
    });
  };

  const updateQrOptions = () => {
    qr.update({
      qrOptions: { errorCorrectionLevel: elements.ecLevel.value },
      imageOptions: {
        crossOrigin: "anonymous",
        imageSize: getLogoScale(),
        margin: getLogoPadding(),
        hideBackgroundDots: true,
      },
    });
  };

  elements.dataInput.addEventListener("input", updateQrData);
  elements.sizeInput.addEventListener("input", updateDimensions);
  elements.marginInput.addEventListener("input", updateDimensions);
  elements.dotStyle.addEventListener("change", updateStyles);
  elements.cornerStyle.addEventListener("change", updateStyles);
  elements.foregroundInput.addEventListener("input", updateStyles);
  elements.backgroundInput.addEventListener("input", updateStyles);
  elements.ecLevel.addEventListener("change", updateQrOptions);
  elements.logoSize.addEventListener("input", updateQrOptions);
  elements.logoMarginToggle.addEventListener("change", updateQrOptions);

  elements.logoInput.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const dataUrl = await readAsDataURL(file);
      qr.update({ image: dataUrl });
    } catch (error) {
      console.error("Failed to load logo image.", error);
    }
  });

  elements.downloadPngBtn.addEventListener("click", () => {
    qr.download({
      name: safeName(elements.filenameInput.value || "qr-code"),
      extension: "png",
    });
  });

  elements.downloadSvgBtn.addEventListener("click", () => {
    qr.download({
      name: safeName(elements.filenameInput.value || "qr-code"),
      extension: "svg",
    });
  });
})();
