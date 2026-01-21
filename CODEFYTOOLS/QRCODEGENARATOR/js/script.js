// Global variables
let currentQRCode = null;
let selectedColor = "#4361ee";
let logoImage = null;
let qrSize = 200;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log("QR Code Generator initialized");
    
    // Set up color selection
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            selectedColor = this.getAttribute('data-color');
            console.log("Selected color:", selectedColor);
        });
    });

    // Set up file upload
    document.getElementById('logoUpload').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            console.log("File selected:", file.name, "Size:", file.size);
            
            // Validate file size (max 50KB)
            if (file.size > 50 * 1024) {
                showStatus('Logo file size should be less than 50KB', 'warning');
                this.value = '';
                document.getElementById('fileName').textContent = 'Choose logo image (PNG, JPG, max 50KB)';
                logoImage = null;
                return;
            }

            // Validate file type
            if (!file.type.match('image/jpeg') && !file.type.match('image/png') && !file.type.match('image/jpg')) {
                showStatus('Please upload a JPG or PNG image', 'warning');
                this.value = '';
                document.getElementById('fileName').textContent = 'Choose logo image (PNG, JPG, max 50KB)';
                logoImage = null;
                return;
            }

            document.getElementById('fileName').textContent = file.name;
            
            // Load the image
            const reader = new FileReader();
            reader.onload = function(event) {
                logoImage = new Image();
                logoImage.onload = function() {
                    console.log("Logo image loaded successfully");
                    showStatus('Logo loaded successfully', 'success');
                };
                logoImage.onerror = function() {
                    console.error("Failed to load logo image");
                    showStatus('Failed to load logo image', 'danger');
                    logoImage = null;
                };
                logoImage.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    // Set up QR size slider
    document.getElementById('qrSize').addEventListener('input', function() {
        qrSize = parseInt(this.value);
        document.getElementById('sizeValue').textContent = qrSize;
        console.log("QR size updated:", qrSize);
    });

    // Set up generate button click
    document.getElementById('generateBtn').addEventListener('click', generateQR);
    
    // Set up download button click
    document.getElementById('downloadBtn').addEventListener('click', downloadQR);

    // Allow Enter key to generate QR
    document.getElementById('txtLink').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            generateQR();
        }
    });

    // Generate initial QR code
    setTimeout(() => {
        console.log("Generating initial QR code...");
        generateQR();
    }, 500);
});

// Generate QR Code with loading animation
function generateQR() {
    const link = document.getElementById('txtLink').value.trim();
    const qrcodeDiv = document.getElementById('qrcode');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const generateBtn = document.getElementById('generateBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const addLogo = document.getElementById('addLogoCheck').checked;
    const placeholder = document.querySelector('.placeholder-qr');

    console.log("Generating QR for:", link);

    // Validate input
    if (!link) {
        showStatus('Please enter a valid URL', 'warning');
        return;
    }

    // Add http:// if not present
    let validLink = link;
    if (!validLink.startsWith('http://') && !validLink.startsWith('https://')) {
        validLink = 'https://' + validLink;
        document.getElementById('txtLink').value = validLink;
        console.log("Added protocol to URL:", validLink);
    }

    // Show loading animation
    loadingOverlay.style.display = 'flex';
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> Generating...';
    
    // Hide placeholder
    placeholder.style.display = 'none';
    
    // Clear previous QR code
    qrcodeDiv.innerHTML = '';
    qrcodeDiv.style.display = 'none';
    
    // Simulate processing time for better UX
    setTimeout(() => {
        try {
            console.log("Creating QRCode instance...");
            
            // Generate QR code
            currentQRCode = new QRCode(qrcodeDiv, {
                text: validLink,
                width: qrSize,
                height: qrSize,
                colorDark: selectedColor,
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });

            console.log("QRCode instance created");

            // Wait for QR code to render
            setTimeout(() => {
                // Check if canvas was created
                const canvas = document.querySelector('#qrcode canvas');
                if (!canvas) {
                    throw new Error("Failed to create QR code canvas");
                }

                console.log("QR code canvas created, adding logo...");

                // Add logo if selected and available
                if (addLogo && logoImage) {
                    addLogoToQR(canvas);
                }

                // Show QR code
                qrcodeDiv.style.display = 'block';
                
                // Hide loading animation
                loadingOverlay.style.display = 'none';
                generateBtn.disabled = false;
                generateBtn.innerHTML = '<i class="fas fa-bolt me-2"></i> Generate QR Code';
                
                // Enable download button
                downloadBtn.disabled = false;
                
                // Add animation class
                qrcodeDiv.classList.add('qr-generated');
                
                // Show success message
                showStatus('QR code generated successfully!', 'success');
                
                console.log("QR code generation completed successfully");
                
            }, 100);
            
        } catch (error) {
            console.error("Error generating QR code:", error);
            
            // Hide loading animation on error
            loadingOverlay.style.display = 'none';
            generateBtn.disabled = false;
            generateBtn.innerHTML = '<i class="fas fa-bolt me-2"></i> Generate QR Code';
            
            // Show placeholder again
            placeholder.style.display = 'flex';
            
            showStatus('Error generating QR code. Please try again.', 'danger');
        }
    }, 800); // Simulated processing time
}

// Add logo to QR code
function addLogoToQR(canvas) {
    if (!canvas || !logoImage) {
        console.log("No canvas or logo image available");
        return;
    }

    console.log("Adding logo to QR code...");
    
    const ctx = canvas.getContext('2d');
    const logoSize = qrSize * 0.2; // Logo is 20% of QR size
    const x = (qrSize - logoSize) / 2;
    const y = (qrSize - logoSize) / 2;

    // Draw white background for logo
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 5, y - 5, logoSize + 10, logoSize + 10);
    
    // Draw logo
    ctx.drawImage(logoImage, x, y, logoSize, logoSize);
    
    // Draw border around logo
    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, logoSize, logoSize);
    
    console.log("Logo added to QR code");
}

// Download QR Code as JPG
function downloadQR() {
    if (!currentQRCode) {
        showStatus('Please generate a QR code first', 'warning');
        return;
    }

    const canvas = document.querySelector('#qrcode canvas');
    if (!canvas) {
        showStatus('QR code not found', 'danger');
        return;
    }

    console.log("Downloading QR code...");
    
    // Create download link
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    link.download = `qr-code-${timestamp}.jpg`;
    link.href = canvas.toDataURL('image/jpeg', 0.9);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Show download confirmation
    const downloadBtn = document.getElementById('downloadBtn');
    const originalText = downloadBtn.innerHTML;
    downloadBtn.innerHTML = '<i class="fas fa-check me-2"></i> Downloaded!';
    downloadBtn.disabled = true;
    
    // Reset button text after 2 seconds
    setTimeout(() => {
        downloadBtn.innerHTML = originalText;
        downloadBtn.disabled = false;
    }, 2000);

    showStatus('QR code downloaded successfully!', 'success');
    console.log("QR code downloaded");
}

// Show status message
function showStatus(message, type) {
    const statusDiv = document.getElementById('statusMessage');
    statusDiv.textContent = message;
    
    // Set appropriate alert class
    const alertClasses = {
        'success': 'alert-success',
        'warning': 'alert-warning',
        'danger': 'alert-danger',
        'info': 'alert-info'
    };
    
    // Remove all alert classes
    statusDiv.classList.remove('alert-success', 'alert-warning', 'alert-danger', 'alert-info', 'd-none');
    
    // Add the correct class
    statusDiv.classList.add(alertClasses[type] || 'alert-info');
    
    // Show the alert
    statusDiv.style.display = 'block';
    statusDiv.classList.remove('d-none');
    
    console.log(`Status: ${message} (${type})`);
    
    // Auto hide after 3 seconds
    setTimeout(() => {
        statusDiv.classList.add('d-none');
        statusDiv.style.display = 'none';
    }, 3000);
}