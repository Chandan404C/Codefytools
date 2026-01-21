// DOM Elements
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const dropzone = document.getElementById('dropzone');
const convertBtn = document.getElementById('convertBtn');
const clearBtn = document.getElementById('clearBtn');
const downloadAllBtn = document.getElementById('downloadAllBtn');
const formatOptions = document.getElementById('formatOptions');
const qualitySlider = document.getElementById('qualitySlider');
const qualityValue = document.getElementById('qualityValue');
const pdfOptions = document.getElementById('pdfOptions');
const imageOptions = document.getElementById('imageOptions');
const conversionSettings = document.getElementById('conversionSettings');
const fileInfo = document.getElementById('fileInfo');
const emptyState = document.getElementById('emptyState');
const conversionResults = document.getElementById('conversionResults');
const convertedFilesList = document.getElementById('convertedFilesList');
const progressContainer = document.getElementById('progressContainer');
const conversionProgress = document.getElementById('conversionProgress');
const progressPercent = document.getElementById('progressPercent');
const statusMessage = document.getElementById('statusMessage');
const statusText = document.getElementById('statusText');
const fileCount = document.getElementById('fileCount');
const quickActions = document.querySelectorAll('.quick-action');

// State variables
let files = [];
let selectedFormat = 'pdf';
let convertedFiles = [];
let conversionQueue = [];
let isConverting = false;

// Initialize
init();

function init() {
    // Event Listeners
    uploadBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelection);
    convertBtn.addEventListener('click', startConversion);
    clearBtn.addEventListener('click', clearAllFiles);
    downloadAllBtn.addEventListener('click', downloadAllFiles);
    qualitySlider.addEventListener('input', updateQualityValue);
    
    // Quick action buttons
    quickActions.forEach(btn => {
        btn.addEventListener('click', function() {
            const format = this.dataset.format;
            selectFormat(format);
            showStatus(`Quick convert to ${format.toUpperCase()} selected`, 'info');
        });
    });

    // Drag and drop
    setupDragAndDrop();
    
    // Initialize format options
    initializeFormatOptions();
}

function setupDragAndDrop() {
    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.style.borderColor = '#4361ee';
        dropzone.style.backgroundColor = '#e6ebff';
    });

    dropzone.addEventListener('dragleave', () => {
        dropzone.style.borderColor = '#c1d8ff';
        dropzone.style.backgroundColor = '#f8fbff';
    });

    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.style.borderColor = '#c1d8ff';
        dropzone.style.backgroundColor = '#f8fbff';
        
        const droppedFiles = Array.from(e.dataTransfer.files);
        handleFiles(droppedFiles);
    });
}

function handleFileSelection(e) {
    const selectedFiles = Array.from(e.target.files);
    handleFiles(selectedFiles);
}

function handleFiles(fileList) {
    const validFiles = fileList.filter(file => {
        const isValidImage = file.type.startsWith('image/');
        const isValidPDF = file.type === 'application/pdf';
        const maxSize = 25 * 1024 * 1024; // 25MB
        
        if (!isValidImage && !isValidPDF) {
            showStatus(`Skipped ${file.name}: Unsupported file type`, 'warning');
            return false;
        }
        
        if (file.size > maxSize) {
            showStatus(`Skipped ${file.name}: File too large (max 25MB)`, 'warning');
            return false;
        }
        
        return true;
    });

    if (validFiles.length > 0) {
        files.push(...validFiles);
        updateFileList();
        showStatus(`Added ${validFiles.length} file(s)`, 'success');
    }
    
    // Reset file input to allow selecting same file again
    fileInput.value = '';
}

function updateFileList() {
    const selectedFilesDiv = document.getElementById('selectedFiles');
    const fileInfoDiv = document.getElementById('fileInfo');
    
    if (files.length === 0) {
        selectedFilesDiv.innerHTML = '';
        fileInfoDiv.innerHTML = emptyState.outerHTML;
        conversionSettings.style.display = 'none';
        conversionResults.style.display = 'none';
        fileCount.textContent = '0 files';
        convertBtn.disabled = true;
        return;
    }
    
    // Update file count
    fileCount.textContent = `${files.length} file${files.length > 1 ? 's' : ''}`;
    
    // Show selected files preview
    let filesHTML = '<div class="mb-3"><strong>Selected Files:</strong></div>';
    filesHTML += '<div class="d-flex flex-wrap gap-2">';
    
    files.forEach((file, index) => {
        const fileType = file.type.split('/')[1] || file.type.split('/')[0];
        const fileSize = formatFileSize(file.size);
        const icon = getFileIcon(file.type);
        
        filesHTML += `
            <div class="file-preview fade-in">
                <div class="d-flex align-items-center">
                    <div class="file-icon ${fileType} rounded p-2 me-3">
                        <i class="${icon} fa-lg"></i>
                    </div>
                    <div class="file-info">
                        <h6 class="mb-1 text-truncate" style="max-width: 200px;">${file.name}</h6>
                        <div class="file-size">${fileSize} • ${fileType.toUpperCase()}</div>
                    </div>
                    <button class="btn btn-sm btn-outline-danger ms-3" onclick="removeFile(${index})">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    filesHTML += '</div>';
    selectedFilesDiv.innerHTML = filesHTML;
    
    // Show file info
    const firstFile = files[0];
    const previewHTML = `
        <div class="file-preview fade-in">
            <div class="d-flex align-items-center">
                <div class="file-icon ${firstFile.type.split('/')[1]} rounded p-3 me-3">
                    <i class="${getFileIcon(firstFile.type)} fa-2x"></i>
                </div>
                <div>
                    <h5>${firstFile.name}</h5>
                    <div class="text-muted">
                        <div>Type: ${firstFile.type}</div>
                        <div>Size: ${formatFileSize(firstFile.size)}</div>
                        <div>Last Modified: ${new Date(firstFile.lastModified).toLocaleDateString()}</div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    fileInfo.innerHTML = previewHTML;
    
    // Show conversion settings
    conversionSettings.style.display = 'block';
    convertBtn.disabled = false;
    
    // Auto-select format based on first file
    autoSelectFormat();
}

function getFileIcon(mimeType) {
    if (mimeType.includes('pdf')) return 'fas fa-file-pdf';
    if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return 'fas fa-file-image';
    if (mimeType.includes('png')) return 'fas fa-image';
    if (mimeType.includes('gif')) return 'fas fa-file-image';
    if (mimeType.includes('webp')) return 'fab fa-webp';
    if (mimeType.includes('bmp')) return 'fas fa-file-image';
    return 'fas fa-file';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function initializeFormatOptions() {
    const formats = [
        { id: 'pdf', name: 'PDF', icon: 'fas fa-file-pdf', desc: 'Document', color: 'danger' },
        { id: 'jpg', name: 'JPG', icon: 'fas fa-file-image', desc: 'High Quality', color: 'success' },
        { id: 'png', name: 'PNG', icon: 'fas fa-image', desc: 'Transparency', color: 'info' },
        { id: 'webp', name: 'WebP', icon: 'fab fa-webp', desc: 'Modern Format', color: 'warning' },
        { id: 'gif', name: 'GIF', icon: 'fas fa-file-image', desc: 'Animation', color: 'secondary' },
        { id: 'bmp', name: 'BMP', icon: 'fas fa-file-image', desc: 'Uncompressed', color: 'dark' }
    ];
    
    formatOptions.innerHTML = '';
    
    formats.forEach(format => {
        const col = document.createElement('div');
        col.className = 'col-6 col-md-4';
        col.innerHTML = `
            <div class="format-option" data-format="${format.id}">
                <i class="${format.icon} text-${format.color}"></i>
                <div class="format-name">${format.name}</div>
                <div class="format-desc">${format.desc}</div>
            </div>
        `;
        
        col.querySelector('.format-option').addEventListener('click', () => {
            selectFormat(format.id);
        });
        
        formatOptions.appendChild(col);
    });
}

function autoSelectFormat() {
    if (files.length === 0) return;
    
    const firstFile = files[0];
    const currentFormat = firstFile.type.split('/')[1] || firstFile.type.split('/')[0];
    
    // Auto-select different format
    let targetFormat = 'pdf'; // Default
    if (currentFormat.includes('pdf')) targetFormat = 'jpg';
    else if (currentFormat.includes('jpg') || currentFormat.includes('jpeg')) targetFormat = 'png';
    else if (currentFormat.includes('png')) targetFormat = 'webp';
    else if (currentFormat.includes('webp')) targetFormat = 'jpg';
    
    selectFormat(targetFormat);
}

function selectFormat(format) {
    selectedFormat = format;
    
    // Update active state
    document.querySelectorAll('.format-option').forEach(option => {
        option.classList.remove('active');
        if (option.dataset.format === format) {
            option.classList.add('active');
        }
    });
    
    // Show/hide options based on format
    if (format === 'pdf') {
        pdfOptions.style.display = 'block';
        imageOptions.style.display = 'none';
    } else {
        pdfOptions.style.display = 'none';
        imageOptions.style.display = 'block';
    }
    
    // Update quick action buttons
    quickActions.forEach(btn => {
        if (btn.dataset.format === format) {
            btn.classList.remove('btn-outline-primary', 'btn-outline-success', 'btn-outline-info', 'btn-outline-warning');
            btn.classList.add('btn-primary');
        } else {
            btn.classList.remove('btn-primary');
            const formatColor = getFormatColor(btn.dataset.format);
            btn.classList.add(`btn-outline-${formatColor}`);
        }
    });
}

function getFormatColor(format) {
    const colors = {
        'pdf': 'primary',
        'jpg': 'success',
        'png': 'info',
        'webp': 'warning',
        'gif': 'secondary',
        'bmp': 'dark'
    };
    return colors[format] || 'primary';
}

function updateQualityValue() {
    qualityValue.textContent = `${qualitySlider.value}%`;
}

function removeFile(index) {
    files.splice(index, 1);
    updateFileList();
    showStatus('File removed', 'info');
}

function clearAllFiles() {
    files = [];
    convertedFiles = [];
    updateFileList();
    conversionResults.style.display = 'none';
    downloadAllBtn.style.display = 'none';
    showStatus('All files cleared', 'info');
}

function showStatus(message, type = 'info') {
    statusText.textContent = message;
    statusMessage.className = `alert alert-${type} fade-in`;
    statusMessage.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        statusMessage.style.display = 'none';
    }, 5000);
}

async function startConversion() {
    if (files.length === 0 || isConverting) return;
    
    isConverting = true;
    convertBtn.disabled = true;
    convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Converting...';
    
    // Show progress
    progressContainer.style.display = 'block';
    conversionProgress.style.width = '0%';
    progressPercent.textContent = '0';
    
    // Clear previous results
    convertedFiles = [];
    convertedFilesList.innerHTML = '';
    conversionResults.style.display = 'block';
    
    // Process files
    let processedCount = 0;
    const totalFiles = files.length;
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        try {
            showStatus(`Converting ${file.name}...`, 'info');
            
            const convertedBlob = await convertFile(file, selectedFormat);
            
            if (convertedBlob) {
                const convertedFile = {
                    name: generateFileName(file.name, selectedFormat),
                    blob: convertedBlob,
                    size: convertedBlob.size,
                    format: selectedFormat
                };
                
                convertedFiles.push(convertedFile);
                addConvertedFileToUI(convertedFile, i);
            }
            
            // Update progress
            processedCount++;
            const progress = Math.round((processedCount / totalFiles) * 100);
            conversionProgress.style.width = `${progress}%`;
            progressPercent.textContent = progress;
            
        } catch (error) {
            console.error('Conversion error:', error);
            showStatus(`Failed to convert ${file.name}: ${error.message}`, 'danger');
        }
    }
    
    // Finish up
    isConverting = false;
    convertBtn.disabled = false;
    convertBtn.innerHTML = '<i class="fas fa-sync-alt me-2"></i>Convert Now';
    
    if (convertedFiles.length > 0) {
        showStatus(`Successfully converted ${convertedFiles.length} file(s)`, 'success');
        downloadAllBtn.style.display = convertedFiles.length > 1 ? 'block' : 'none';
    } else {
        showStatus('No files were converted successfully', 'warning');
    }
}

async function convertFile(file, targetFormat) {
    return new Promise((resolve, reject) => {
        if (targetFormat === 'pdf') {
            convertToPDF(file).then(resolve).catch(reject);
        } else {
            convertImageFormat(file, targetFormat).then(resolve).catch(reject);
        }
    });
}

async function convertImageFormat(file, targetFormat) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const img = new Image();
            
            img.onload = function() {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                
                const ctx = canvas.getContext('2d');
                
                // Fill with white background for JPG conversion
                if (targetFormat === 'jpg' || targetFormat === 'jpeg') {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                
                ctx.drawImage(img, 0, 0);
                
                // Convert to target format
                const quality = qualitySlider.value / 100;
                let mimeType;
                
                switch(targetFormat) {
                    case 'jpg':
                    case 'jpeg':
                        mimeType = 'image/jpeg';
                        break;
                    case 'png':
                        mimeType = 'image/png';
                        break;
                    case 'webp':
                        mimeType = 'image/webp';
                        break;
                    case 'gif':
                        mimeType = 'image/gif';
                        break;
                    case 'bmp':
                        mimeType = 'image/bmp';
                        break;
                    default:
                        mimeType = 'image/png';
                }
                
                canvas.toBlob(blob => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('Conversion failed'));
                    }
                }, mimeType, quality);
            };
            
            img.onerror = reject;
            img.src = e.target.result;
        };
        
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

async function convertToPDF(file) {
    return new Promise((resolve, reject) => {
        // Check if file is PDF already
        if (file.type === 'application/pdf') {
            resolve(file);
            return;
        }
        
        // For images, convert to PDF
        const reader = new FileReader();
        
        reader.onload = async function(e) {
            try {
                const img = new Image();
                
                img.onload = async function() {
                    const { jsPDF } = window.jspdf;
                    const pdf = new jsPDF();
                    
                    const pageSize = document.getElementById('pageSize').value;
                    const orientation = document.getElementById('pageOrientation').value;
                    const mergeFiles = document.getElementById('mergeFiles').checked;
                    
                    // Set PDF size
                    let pdfWidth, pdfHeight;
                    switch(pageSize) {
                        case 'a4':
                            pdfWidth = orientation === 'portrait' ? 210 : 297;
                            pdfHeight = orientation === 'portrait' ? 297 : 210;
                            break;
                        case 'letter':
                            pdfWidth = orientation === 'portrait' ? 216 : 279;
                            pdfHeight = orientation === 'portrait' ? 279 : 216;
                            break;
                        case 'legal':
                            pdfWidth = orientation === 'portrait' ? 216 : 356;
                            pdfHeight = orientation === 'portrait' ? 356 : 216;
                            break;
                        case 'a3':
                            pdfWidth = orientation === 'portrait' ? 297 : 420;
                            pdfHeight = orientation === 'portrait' ? 420 : 297;
                            break;
                        default:
                            pdfWidth = 210;
                            pdfHeight = 297;
                    }
                    
                    // Convert mm to points (1 mm = 2.83465 points)
                    const widthPt = pdfWidth * 2.83465;
                    const heightPt = pdfHeight * 2.83465;
                    
                    // Calculate image dimensions to fit page
                    const imgRatio = img.width / img.height;
                    const pageRatio = widthPt / heightPt;
                    
                    let finalWidth, finalHeight;
                    
                    if (imgRatio > pageRatio) {
                        finalWidth = widthPt;
                        finalHeight = widthPt / imgRatio;
                    } else {
                        finalHeight = heightPt;
                        finalWidth = heightPt * imgRatio;
                    }
                    
                    // Center image on page
                    const x = (widthPt - finalWidth) / 2;
                    const y = (heightPt - finalHeight) / 2;
                    
                    // Add image to PDF
                    pdf.addImage(img, 'JPEG', x, y, finalWidth, finalHeight);
                    
                    // Convert to blob
                    const pdfBlob = pdf.output('blob');
                    resolve(pdfBlob);
                };
                
                img.onerror = () => reject(new Error('Failed to load image'));
                img.src = e.target.result;
                
            } catch (error) {
                reject(error);
            }
        };
        
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
    });
}

function generateFileName(originalName, targetFormat) {
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, "");
    const timestamp = new Date().getTime();
    return `${nameWithoutExt}_converted_${timestamp}.${targetFormat}`;
}

function addConvertedFileToUI(file, index) {
    const fileItem = document.createElement('div');
    fileItem.className = 'converted-file-item fade-in';
    fileItem.innerHTML = `
        <div class="converted-file-info">
            <i class="${getFileIconByFormat(file.format)} fa-2x me-3 text-${getFormatColor(file.format)}"></i>
            <div>
                <h6 class="mb-1">${file.name}</h6>
                <div class="text-muted small">${formatFileSize(file.size)} • ${file.format.toUpperCase()}</div>
            </div>
        </div>
        <button class="btn btn-sm btn-success download-single" data-index="${index}">
            <i class="fas fa-download me-1"></i> Download
        </button>
    `;
    
    convertedFilesList.appendChild(fileItem);
    
    // Add download event listener
    fileItem.querySelector('.download-single').addEventListener('click', function() {
        downloadSingleFile(parseInt(this.dataset.index));
    });
}

function getFileIconByFormat(format) {
    const icons = {
        'pdf': 'fas fa-file-pdf',
        'jpg': 'fas fa-file-image',
        'jpeg': 'fas fa-file-image',
        'png': 'fas fa-image',
        'webp': 'fab fa-webp',
        'gif': 'fas fa-file-image',
        'bmp': 'fas fa-file-image'
    };
    return icons[format] || 'fas fa-file';
}

function downloadSingleFile(index) {
    if (convertedFiles[index]) {
        const file = convertedFiles[index];
        const url = URL.createObjectURL(file.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showStatus(`Downloaded ${file.name}`, 'success');
    }
}

function downloadAllFiles() {
    if (convertedFiles.length === 0) return;
    
    if (convertedFiles.length === 1) {
        downloadSingleFile(0);
        return;
    }
    
    // For multiple files, create a zip (simplified - in reality you'd need a zip library)
    // Here we'll download them one by one with a delay
    let downloadedCount = 0;
    
    convertedFiles.forEach((file, index) => {
        setTimeout(() => {
            const url = URL.createObjectURL(file.blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            downloadedCount++;
            if (downloadedCount === convertedFiles.length) {
                showStatus(`All ${convertedFiles.length} files downloaded`, 'success');
            }
        }, index * 500); // Stagger downloads
    });
}