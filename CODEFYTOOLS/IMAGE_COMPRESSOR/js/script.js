// DOM Elements
const imageInput = document.getElementById("imageInput");
const uploadBtn = document.getElementById("uploadBtn");
const dropArea = document.getElementById("dropArea");
const sizeSlider = document.getElementById("sizeSlider");
const targetSizeText = document.getElementById("targetSize");
const qualityIndicator = document.getElementById("qualityIndicator");

const originalSizeText = document.getElementById("originalSize");
const compressedSizeText = document.getElementById("compressedSize");
const originalSizeBadge = document.getElementById("originalSizeBadge");
const compressedSizeBadge = document.getElementById("compressedSizeBadge");
const originalDimensions = document.getElementById("originalDimensions");
const compressedDimensions = document.getElementById("compressedDimensions");
const reductionPercent = document.getElementById("reductionPercent");
const compressionProgress = document.getElementById("compressionProgress");

const originalImage = document.getElementById("originalImage");
const compressedImage = document.getElementById("compressedImage");
const downloadBtn = document.getElementById("downloadBtn");
const compressBtn = document.getElementById("compressBtn");
const resetBtn = document.getElementById("resetBtn");

const controlsSection = document.getElementById("controlsSection");
const previewSection = document.getElementById("previewSection");

let originalImg = null;
let isProcessing = false;

// Event Listeners
uploadBtn.addEventListener("click", () => imageInput.click());
imageInput.addEventListener("change", handleImageUpload);
compressBtn.addEventListener("click", compressToTargetSize);
resetBtn.addEventListener("click", resetApp);
sizeSlider.addEventListener("input", updateSliderValue);

// Drag and drop functionality
dropArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropArea.style.borderColor = "#4361ee";
    dropArea.style.transform = "translateY(-5px)";
});

dropArea.addEventListener("dragleave", () => {
    dropArea.style.borderColor = "#c1d8ff";
    dropArea.style.transform = "translateY(0)";
});

dropArea.addEventListener("drop", (e) => {
    e.preventDefault();
    dropArea.style.borderColor = "#c1d8ff";
    dropArea.style.transform = "translateY(0)";
    
    if (e.dataTransfer.files.length) {
        imageInput.files = e.dataTransfer.files;
        handleImageUpload();
    }
});

// Handle image upload
function handleImageUpload() {
    const file = imageInput.files[0];
    if (!file) return;
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        alert("File size exceeds 10MB. Please choose a smaller image.");
        return;
    }
    
    const originalKB = Math.round(file.size / 1024);
    originalSizeText.innerText = originalKB + " KB";
    originalSizeBadge.innerText = originalKB + " KB";
    
    // Enable controls
    sizeSlider.disabled = false;
    compressBtn.disabled = false;
    
    // Set slider range based on original size
    const minSize = Math.max(10, Math.floor(originalKB * 0.05)); // Minimum 5% of original
    const maxSize = Math.min(originalKB, 5000); // Cap at 5000KB or original size
    const defaultSize = Math.floor(originalKB * 0.5); // Default to 50% of original
    
    sizeSlider.min = minSize;
    sizeSlider.max = maxSize;
    sizeSlider.value = defaultSize;
    
    updateSliderValue();
    
    // Show controls and preview sections
    controlsSection.style.display = "block";
    previewSection.style.display = "block";
    
    // Load and display original image
    const reader = new FileReader();
    reader.onload = e => {
        originalImg = new Image();
        originalImg.src = e.target.result;
        originalImage.src = originalImg.src;
        
        originalImg.onload = () => {
            originalDimensions.innerText = `${originalImg.width} × ${originalImg.height}`;
            // Auto-compress after image loads
            compressToTargetSize();
        };
    };
    reader.readAsDataURL(file);
}

// Update slider value display
function updateSliderValue() {
    targetSizeText.innerText = sizeSlider.value;
    
    // Calculate and display approximate quality
    const originalKB = parseInt(originalSizeText.innerText) || 100;
    const targetKB = parseInt(sizeSlider.value);
    const qualityEstimate = Math.min(100, Math.round((targetKB / originalKB) * 100));
    qualityIndicator.innerText = `Quality: ${qualityEstimate}%`;
}

// Compression function
function compressToTargetSize() {
    if (!originalImg || isProcessing) return;
    
    isProcessing = true;
    compressBtn.disabled = true;
    compressBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Compressing...';
    
    const targetKB = parseInt(sizeSlider.value);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    
    canvas.width = originalImg.width;
    canvas.height = originalImg.height;
    ctx.drawImage(originalImg, 0, 0);
    
    let quality = 0.95;
    let compressedData = "";
    let finalSizeKB = 0;
    let iterations = 0;
    const maxIterations = 20;
    
    // Use binary search for better performance
    let low = 0.05;
    let high = 0.95;
    
    while (iterations < maxIterations) {
        quality = (low + high) / 2;
        compressedData = canvas.toDataURL("image/jpeg", quality);
        finalSizeKB = Math.round((compressedData.length * 3) / 4 / 1024);
        
        if (Math.abs(finalSizeKB - targetKB) <= 5 || (high - low) < 0.05) {
            break;
        }
        
        if (finalSizeKB > targetKB) {
            high = quality;
        } else {
            low = quality;
        }
        
        iterations++;
    }
    
    // Fallback if binary search didn't get close enough
    if (finalSizeKB > targetKB + 10) {
        while (quality > 0.05 && finalSizeKB > targetKB + 10) {
            quality -= 0.05;
            compressedData = canvas.toDataURL("image/jpeg", quality);
            finalSizeKB = Math.round((compressedData.length * 3) / 4 / 1024);
        }
    }
    
    // Update UI with results
    compressedImage.src = compressedData;
    compressedSizeText.innerText = finalSizeKB + " KB";
    compressedSizeBadge.innerText = finalSizeKB + " KB";
    compressedDimensions.innerText = `${originalImg.width} × ${originalImg.height}`;
    
    // Calculate reduction percentage
    const originalKB = parseInt(originalSizeText.innerText);
    const reduction = Math.round(((originalKB - finalSizeKB) / originalKB) * 100);
    reductionPercent.innerText = `${reduction}%`;
    
    // Update progress bar
    const progressWidth = Math.min(100, Math.round((finalSizeKB / originalKB) * 100));
    compressionProgress.style.width = `${100 - progressWidth}%`;
    
    // Update download button
    downloadBtn.href = compressedData;
    downloadBtn.style.display = "inline-block";
    
    // Reset button state
    isProcessing = false;
    compressBtn.disabled = false;
    compressBtn.innerHTML = '<i class="fas fa-compress-alt me-2"></i>Compress Now';
    
    // Show quality after compression
    const qualityDisplay = Math.round(quality * 100);
    qualityIndicator.innerText = `Quality: ${qualityDisplay}%`;
}

// Reset application
function resetApp() {
    imageInput.value = "";
    originalImg = null;
    
    // Reset displays
    originalSizeText.innerText = "-";
    compressedSizeText.innerText = "-";
    originalSizeBadge.innerText = "-";
    compressedSizeBadge.innerText = "-";
    originalDimensions.innerText = "-";
    compressedDimensions.innerText = "-";
    reductionPercent.innerText = "-";
    targetSizeText.innerText = "-";
    qualityIndicator.innerText = "Quality: -";
    
    // Reset images
    originalImage.src = "";
    compressedImage.src = "";
    
    // Reset progress bar
    compressionProgress.style.width = "0%";
    
    // Hide sections
    controlsSection.style.display = "none";
    previewSection.style.display = "none";
    
    // Hide download button
    downloadBtn.style.display = "none";
    
    // Reset slider
    sizeSlider.disabled = true;
    sizeSlider.value = 500;
    compressBtn.disabled = true;
}

// Initialize app
resetApp();



// converter js 




