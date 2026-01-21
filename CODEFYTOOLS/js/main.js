// Tools Data
const toolsData = [
    {
        id: 1,
        name: "Image Compressor",
        description: "Reduce image file size while maintaining quality. Compress JPG, PNG, WebP images.",
        category: "image",
        icon: "fas fa-compress-alt",
        color: "primary",
        url: "image-compressor.html",
        badges: ["featured", "popular"],
        rating: 4.8,
        users: "10K+",
        featured: true
    },
    {
        id: 2,
        name: "Universal File Converter",
        description: "Convert images to PDF, JPG to PNG, and more. Supports multiple formats.",
        category: "converter",
        icon: "fas fa-exchange-alt",
        color: "success",
        url: "file-converter.html",
        badges: ["featured", "new"],
        rating: 4.9,
        users: "5K+",
        featured: true
    },
    {
        id: 3,
        name: "PDF to Image",
        description: "Convert PDF pages to high-quality images (JPG, PNG, WebP).",
        category: "converter",
        icon: "fas fa-file-pdf",
        color: "danger",
        url: "pdf-to-image.html",
        badges: ["new"],
        rating: 4.7,
        users: "3K+",
        featured: false
    },
    {
        id: 4,
        name: "Code Formatter",
        description: "Beautify and format HTML, CSS, JavaScript, JSON code with proper indentation.",
        category: "code",
        icon: "fas fa-code",
        color: "warning",
        url: "code-formatter.html",
        badges: ["popular"],
        rating: 4.8,
        users: "15K+",
        featured: true
    },
    {
        id: 5,
        name: "Image Resizer",
        description: "Resize images to any dimension while maintaining aspect ratio.",
        category: "image",
        icon: "fas fa-expand-alt",
        color: "info",
        url: "image-resizer.html",
        badges: [],
        rating: 4.6,
        users: "8K+",
        featured: false
    },
    {
        id: 6,
        name: "Background Remover",
        description: "Remove background from images automatically with AI technology.",
        category: "image",
        icon: "fas fa-user-check",
        color: "success",
        url: "bg-remover.html",
        badges: ["featured"],
        rating: 4.9,
        users: "12K+",
        featured: true
    },
    {
        id: 7,
        name: "JSON Validator",
        description: "Validate and format JSON data with syntax highlighting.",
        category: "code",
        icon: "fas fa-brackets-curly",
        color: "warning",
        url: "json-validator.html",
        badges: [],
        rating: 4.7,
        users: "7K+",
        featured: false
    },
    {
        id: 8,
        name: "Text to Speech",
        description: "Convert text to natural sounding speech in multiple languages.",
        category: "text",
        icon: "fas fa-volume-up",
        color: "info",
        url: "text-to-speech.html",
        badges: ["new"],
        rating: 4.5,
        users: "2K+",
        featured: false
    },
    {
        id: 9,
        name: "CSS Minifier",
        description: "Minify and compress CSS files to reduce file size.",
        category: "code",
        icon: "fab fa-css3-alt",
        color: "primary",
        url: "css-minifier.html",
        badges: [],
        rating: 4.6,
        users: "6K+",
        featured: false
    },
    {
        id: 10,
        name: "Color Picker",
        description: "Pick colors from images and generate color palettes.",
        category: "image",
        icon: "fas fa-eye-dropper",
        color: "info",
        url: "color-picker.html",
        badges: [],
        rating: 4.4,
        users: "4K+",
        featured: false
    },
    {
        id: 11,
        name: "Markdown Editor",
        description: "Live markdown editor with preview and HTML export.",
        category: "text",
        icon: "fas fa-markdown",
        color: "primary",
        url: "markdown-editor.html",
        badges: ["popular"],
        rating: 4.8,
        users: "9K+",
        featured: false
    },
    {
        id: 12,
        name: "QR Code Generator",
        description: "Generate QR codes for URLs, text, contact info, and more.",
        category: "converter",
        icon: "fas fa-qrcode",
        color: "dark",
        url: "qr-generator.html",
        badges: ["featured"],
        rating: 4.9,
        users: "11K+",
        featured: true
    }
];

// DOM Elements
const toolsGrid = document.getElementById('toolsGrid');
const recentTools = document.getElementById('recentTools');
const categoryBtns = document.querySelectorAll('.category-btn');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const backToTop = document.getElementById('backToTop');

// State variables
let currentCategory = 'all';
let displayedTools = 12; // Show all tools initially
let allTools = []; // Will be populated from existing cards

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    // Initialize from existing cards
    initializeTools();
    
    // Load recent tools
    loadRecentTools();
    
    // Set up event listeners
    setupEventListeners();
    
    // Set up scroll listener
    setupScrollListener();
});

function initializeTools() {
    // Get all tool cards from the page
    const toolCards = document.querySelectorAll('.tool-card');
    allTools = Array.from(toolCards).map((card, index) => {
        return {
            id: index + 1,
            element: card,
            category: card.dataset.category
        };
    });
}

function setupEventListeners() {
    // Category filter buttons
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const category = this.dataset.category;
            
            // Update active state
            categoryBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Filter tools
            filterToolsByCategory(category);
        });
    });
    
    // Load more button (if needed)
    loadMoreBtn.addEventListener('click', loadMoreTools);
    
    // Back to top
    backToTop.addEventListener('click', scrollToTop);
}

function filterToolsByCategory(category) {
    currentCategory = category;
    
    // Hide all cards first
    allTools.forEach(tool => {
        tool.element.style.display = 'none';
    });
    
    // Show filtered cards
    if (category === 'all') {
        allTools.forEach(tool => {
            tool.element.style.display = 'block';
            tool.element.parentElement.style.display = 'block';
        });
    } else {
        const filteredTools = allTools.filter(tool => tool.category === category);
        filteredTools.forEach(tool => {
            tool.element.style.display = 'block';
            tool.element.parentElement.style.display = 'block';
        });
        
        // Hide other categories
        allTools.forEach(tool => {
            if (tool.category !== category) {
                tool.element.style.display = 'none';
                tool.element.parentElement.style.display = 'none';
            }
        });
    }
}

function loadMoreTools() {
    // Since we're showing all tools initially, this can be used to show more tools later
    // For now, we'll just hide the button
    loadMoreBtn.style.display = 'none';
}

function loadRecentTools() {
    recentTools.innerHTML = '';
    
    // Get recent tools (last 3 added)
    const recent = allTools.slice(-3);
    
    recent.forEach(toolData => {
        const toolCard = toolData.element.cloneNode(true);
        const col = document.createElement('div');
        col.className = 'col-md-4';
        col.appendChild(toolCard);
        recentTools.appendChild(col);
    });
}

function setupScrollListener() {
    window.addEventListener('scroll', function() {
        // Back to top button
        if (window.pageYOffset > 300) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
        
        // Navbar shadow
        const navbar = document.querySelector('.navbar');
        if (window.pageYOffset > 50) {
            navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        }
    });
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Newsletter form submission
document.querySelector('.newsletter-card button').addEventListener('click', function() {
    const emailInput = document.querySelector('.newsletter-card input[type="email"]');
    const email = emailInput.value.trim();
    
    if (!email) {
        alert('Please enter your email address');
        return;
    }
    
    if (!validateEmail(email)) {
        alert('Please enter a valid email address');
        return;
    }
    
    // Simulate subscription
    emailInput.value = '';
    alert('Thank you for subscribing to Codefy Tools updates!');
});

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Also remove the modal initialization from the main.js since we removed modals
// Remove this line if it exists:
// const toolModal = new bootstrap.Modal(document.getElementById('toolModal'));