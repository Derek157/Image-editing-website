const input = document.getElementById("imageInput");
const canvas = document.getElementById("preview");
const ctx = canvas.getContext("2d", {willReadFrequently: true});

let width = 0;
let height = 0;
let imageData = null;
let originalImageData = null;

// Read image uploaded by user
input.addEventListener("change", async function(event) {

    const file = event.target.files[0];

    if (!file) return;

    const bitmap = await createImageBitmap(file);

    width = bitmap.width;
    height = bitmap.height;

    canvas.width = width;
    canvas.height = height;

    // Draw original image on canvas
    ctx.drawImage(bitmap, 0, 0);

    // Extract pixel information
    imageData = ctx.getImageData(0, 0, width, height);

    // Keep a copy of the original image
    originalImageData = new ImageData(
        new Uint8ClampedArray(imageData.data),
        width,
        height
    );

    bitmap.close();

    console.log("Width:", width);
    console.log("Height:", height);
    console.log("Total pixels:", width * height);

    renderASCII();
    redish();
});


// Get RGB values of a particular pixel
function getPixel(x, y) {
    if (!imageData || x < 0 || x >= width ||
        y < 0 || y >= height) {
        return null;
    }

    const index = (y * width + x) * 4;

    return {
        r: imageData.data[index],
        g: imageData.data[index + 1],
        b: imageData.data[index + 2],
        a: imageData.data[index + 3]
    };
}


// Modify RGB values of a particular pixel
function setPixel(x, y, r, g, b, a = 255) {

    const index = (y * width + x) * 4;

    imageData.data[index] = r;
    imageData.data[index + 1] = g;
    imageData.data[index + 2] = b;
    imageData.data[index + 3] = a;
}


// Display modified pixels on canvas
function renderImage() {
    ctx.putImageData(imageData, 0, 0);
}


// Generate ASCII representation
function renderASCII() {
    const shades = " .:-=+*#%@";

    const newWidth = Math.min(width, 120);
    const newHeight = Math.max(
        1,
        Math.round(height * newWidth / width / 2)
    );

    let output = "";

    for (let y = 0; y < newHeight; y++) {

        for (let x = 0; x < newWidth; x++) {

            const originalX = Math.floor(x * width / newWidth);
            const originalY = Math.floor(y * height / newHeight);

            const p = getPixel(originalX, originalY);

            const level = Math.floor((p.r+p.g+p.b)/3 * 9 / 255);

            output += shades[level];
        }

        output += "\n";
    }

    document.getElementById("ascii").textContent = output;
}

document.getElementById("downloadButton").addEventListener("click",function(){
        if (!imageData) return;
        canvas.toBlob(function(blob) {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "processed_image.png";
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }, "image/png");
});

// restore-button
document.getElementById("restoreButton").addEventListener("click",function(){
    if (!originalImageData) return;
    // imageData=originalImageData;
    ctx.putImageData(originalImageData,0,0);
    rangeInput.value=0;
    updateTrackFill();
    filterButtons.forEach(btn => {
        btn.classList.remove("is-active");
    });
});

// const section = document.getElementById("sliderPanel");
// const rangeInput = document.getElementById("rangeInput");
// const buttons = document.querySelectorAll("filter-card");

// const panels = {
//     brightness: {
//     title: "brightness",
//     min: -100,
//     max: 100,
//     value: 0,
//     },
//     contrast: {
//     title: "contrast",
//     min: -100,
//     max: 100,
//     value: 0
//     },
//     saturation: {
//     title: "Saturation",
//     min: -100,
//     max: 100,
//     value: 0
//     }
// };
// let activeKey=null;
// buttons.forEach((button) => {
//     button.addEventListener("click", () => {
//     const key = button.dataset.panel;

//     // Clicking the currently open button hides the section again
//     if (activeKey === key) {
//         section.hidden = true;
//         activeKey = null;
//         button.setAttribute("aria-expanded", "false");
//         return;
//     }

//     const content = panels[key];
//     section.hidden = false;
//     activeKey = key;

//     buttons.forEach((btn) => {
//         btn.setAttribute("aria-expanded", String(btn === button));
//     });
//     });
// });

// const brightness = document.getElementById("brightness");
// const openSliderBtn = document.getElementById("openSliderBtn");
// const closeSliderBtn = document.getElementById("closeSliderBtn");
// const valueLabel = document.getElementById("valueLabel");

// function updateTrackFill() {
//     const min = Number(rangeInput.min);
//     const max = Number(rangeInput.max);
//     const val = Number(rangeInput.value);
//     const percent = ((val - min) / (max - min)) * 100;

//     rangeInput.style.setProperty("--fill", `${percent}%`);
//     valueLabel.textContent = `${val}%`;
//     applyBrightness();
//     renderImage();
//     renderASCII();
// }

// function setOpen(isOpen) {
//     brightness.classList.toggle("is-open", isOpen);
//     openSliderBtn.setAttribute("aria-expanded", String(isOpen));

//     if (isOpen) {
//     rangeInput.focus();
//     } else {
//     openSliderBtn.focus();
//     }
// }

// openSliderBtn.addEventListener("click", () => {
//     if(originalImageData){
//         setOpen(true);
//     }
//     else{
//         setOpen(false);
//     }
// });
// closeSliderBtn.addEventListener("click", () => setOpen(false));
// rangeInput.addEventListener("input", updateTrackFill);

// document.addEventListener("keydown", (event) => {
//     if (event.key === "Escape" && brightness.classList.contains("is-open")) {
//         setOpen(false);
//     }
// });

// document.addEventListener("click", (event) => {
//     if (
//     brightness.classList.contains("is-open") && !brightness.contains(event.target)) {
//         setOpen(false);
//     }
// });

// updateTrackFill();

const filterButtons = document.querySelectorAll(".filter-card");

filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        if (!originalImageData) {
            alert("Please upload an image first!");
            return;
        }

        // Update selected filter appearance
        filterButtons.forEach(btn => {
            btn.classList.remove("is-active");
        });

        this.classList.add("is-active");

        // Start with the original image
        imageData = new ImageData(
            new Uint8ClampedArray(originalImageData.data),
            width,
            height
        );

        // Identify selected filter
        const filter = this.dataset.filter;

        // Execute corresponding function
        switch (filter) {

            case "grayscale":
                applyGrayscale();
                break;

            case "invert":
                applyInvert();
                break;

            case "sepia":
                applySepia();
                break;

            case "brightness":
                applyBrightness();
                break;

            case "contrast":
                applyContrast();
                break;

            case "red-channel":
                applyRedChannel();
                break;

            case "green-channel":
                applyGreenChannel();
                break;

            case "blue-channel":
                applyBlueChannel();
                break;

            case "saturation":
                applySaturation();
                break;

            case "pixelate":
                applyPixelate();
                break;

            case "posterize":
                applyPosterize();
                break;

            case "pixel-sort":
                applyPixelSort();
                break;

            case "ascii":
                renderASCII();
                return;
        }

        // Display the modified image
        renderImage();

        // Update ASCII representation
        renderASCII();
    });
});

function applyGrayscale() {
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const p = getPixel(x, y);
            const gray = Math.round((p.r + p.g + p.b) / 3);
            setPixel(x, y, gray, gray, gray);
        }
    }
}

function applyInvert() {
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const p = getPixel(x, y);
            setPixel(x, y, 255 - p.r, 255 - p.g, 255 - p.b);
        }
    }
}

function applySepia() {
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const p = getPixel(x, y);
            const r = Math.min(255, Math.round(0.393 * p.r + 0.769 * p.g + 0.189 * p.b));
            const g = Math.min(255, Math.round(0.349 * p.r + 0.686 * p.g + 0.168 * p.b));
            const b = Math.min(255, Math.round(0.272 * p.r + 0.534 * p.g + 0.131 * p.b));
            setPixel(x, y, r, g, b);
        }
    }
}

function applyBrightness() {
    const factor = 1 + 0.2;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const p = getPixel(x, y);
            const r = Math.min(255, Math.round(p.r * factor));
            const g = Math.min(255, Math.round(p.g * factor));
            const b = Math.min(255, Math.round(p.b * factor));
            setPixel(x, y, r, g, b);
        }
    }
}

function applyContrast() {
    const factor = 1.2; // Increase contrast by 20%
    const intercept = 128 * (1 - factor);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const p = getPixel(x, y);
            const r = Math.min(255, Math.max(0, Math.round(p.r * factor + intercept)));
            const g = Math.min(255, Math.max(0, Math.round(p.g * factor + intercept)));
            const b = Math.min(255, Math.max(0, Math.round(p.b * factor + intercept)));
            setPixel(x, y, r, g, b);
        }
    }
}

function applyRedChannel() {
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const p = getPixel(x, y);
            setPixel(x, y, p.r, 0, 0);
        }
    }
}

function applyGreenChannel() {
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const p = getPixel(x, y);
            setPixel(x, y, 0, p.g, 0);
        }
    }
}

function applyBlueChannel() {
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const p = getPixel(x, y);
            setPixel(x, y, 0, 0, p.b);
        }
    }
}

function applySaturation() {
    const factor = 1.5; // Increase saturation by 50%
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const p = getPixel(x, y);
            const gray = Math.round((p.r + p.g + p.b) / 3);
            const r = Math.min(255, Math.round(gray + (p.r - gray) * factor));
            const g = Math.min(255, Math.round(gray + (p.g - gray) * factor));
            const b = Math.min(255, Math.round(gray + (p.b - gray) * factor));
            setPixel(x, y, r, g, b);
        }
    }
}

function applyPixelate() {
    const pixelSize = 10; // Size of the pixel blocks
    for (let y = 0; y < height; y += pixelSize) {
        for (let x = 0; x < width; x += pixelSize) {
            let r=0;
            let g=0;
            let b=0;
            for (let dy = 0; dy < pixelSize; dy++) {
                for (let dx = 0; dx < pixelSize; dx++) {
                    if (x + dx < width && y + dy < height) {
                        const p = getPixel(x+dx,y+dx);
                        r+=p.r;
                        g+=p.g;
                        b+=p.b;
                    }
                }
            }
            r=Math.round(r/pixelSize/pixelSize);
            g=Math.round(g/pixelSize/pixelSize);
            b=Math.round(b/pixelSize/pixelSize);
            for (let dy = 0; dy < pixelSize; dy++){
                for (let dx = 0; dx < pixelSize; dx++){
                    if (x + dx < width && y + dy < height){
                        setPixel(x+dx,y+dy,r,g,b);
                    }
                }
            }
        }
    }
}

function applyPosterize() {
    const levels = 4;
    const step = 255 / (levels - 1);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const p = getPixel(x, y);
            const r = Math.round(Math.round(p.r / step) * step);
            const g = Math.round(Math.round(p.g / step) * step);
            const b = Math.round(Math.round(p.b / step) * step);
            setPixel(x, y, r, g, b);
        }
    }
}

function applyPixelSort() {
    // Sort pixels by brightness in each row
    for (let y = 0; y < height; y++) {
        let rowPixels = [];
        for (let x = 0; x < width; x++) {
            rowPixels.push(getPixel(x, y));
        }
        rowPixels.sort((a, b) => {
            const brightnessA = 0.299 * a.r + 0.587 * a.g + 0.114 * a.b;
            const brightnessB = 0.299 * b.r + 0.587 * b.g + 0.114 * b.b;
            return brightnessA - brightnessB;
        });
        for (let x = 0; x < width; x++) {
            const p = rowPixels[x];
            setPixel(x, y, p.r, p.g, p.b);
        }
    }
}

function roundPixelate() {
    const pixelSize = 10; // Size of the pixel blocks
    for (let y = 0; y < height; y += pixelSize) {
        for (let x = 0; x < width; x += pixelSize) {
            const p = getPixel(x, y);
            for (let dy = 0; dy < pixelSize; dy++) {
                for (let dx = 0; dx < pixelSize; dx++) {
                    if (x + dx < width && y + dy < height) {
                        setPixel(x + dx, y + dy, p.r, p.g, p.b);
                    }
                }
            }
        }
    }
}