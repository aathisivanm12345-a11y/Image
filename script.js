// --- 1. Configuration (CRITICAL: REPLACE YOUR KEY!) ---
const API_KEY = '0a15ce98119b440fa28e2037da435b3f'; 
const BASE_URL = 'https://newsapi.org/v2/top-headlines';
let allArticles = []; // Global storage for fetched articles

// --- 2. DOM Elements ---
const newsFeed = document.getElementById('news-feed');
const detailView = document.getElementById('article-detail');
const newsGrid = document.getElementById('news-feed');
const banner = document.getElementById('feature-banner');
const navItems = document.querySelectorAll('.nav-item');
const searchButton = document.getElementById('search-btn');
const searchInput = document.getElementById('search-input');
const backButton = document.getElementById('back-to-home');


// --- 3. Core Function: Fetching Data from API ---
async function fetchNews(category, query = '') {
    // 1. Show Loading State
    newsFeed.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; font-size: 1.5em; color: var(--primary-color);">Fetching the latest headlines...</p>';
    
    // 2. Build the API URL
    let url = `${BASE_URL}?country=us&apiKey=${API_KEY}`;
    if (query) {
        url = `${BASE_URL}?q=${query}&apiKey=${API_KEY}`;
    } else if (category && category !== 'general') {
        url += `&category=${category}`;
    }

    try {
        const response = await fetch(url);
        if (!response.ok) {
             // Handle 401 (API Key issue) or other status codes
            const errorData = await response.json();
            throw new Error(`API Error: ${response.status} - ${errorData.message || 'Failed to fetch data.'}`);
        }
        const data = await response.json();
        
        // Filter out articles with missing essential info (title, image)
        allArticles = data.articles.filter(article => article.title && article.urlToImage); 
        
        renderArticles(allArticles);

    } catch (error) {
        console.error("Error fetching news:", error);
        newsFeed.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; color: red;">
            Failed to load news. ${error.message}. Please check your API Key and try again.
        </p>`;
    }
}


// --- 4. Rendering Articles ---
function renderArticles(articles) {
    newsFeed.innerHTML = ''; // Clear previous content

    if (articles.length === 0) {
        newsFeed.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; font-size: 1.2em;">No articles found for this search/category.</p>';
        return;
    }

    articles.forEach((article, index) => {
        const card = document.createElement('article');
        card.classList.add('article-card');

        // Use index as a unique ID to retrieve the article object later
        card.setAttribute('data-id', index); 
        // Add a delay for staggered animation
        card.style.animationDelay = `${index * 0.1}s`;

        card.innerHTML = `
            <img src="${article.urlToImage}" 
                 alt="${article.title || 'News Article Image'}" 
                 class="article-image" 
                 onerror="this.onerror=null; this.src='https://via.placeholder.com/400x200?text=Image+Not+Available';">
            <div class="article-content">
                <h3>${article.title}</h3>
                <p>Source: ${article.source.name}</p>
                <p class="summary">${article.description ? article.description.substring(0, 100) + '...' : 'No summary available.'}</p>
                <button class="read-more-btn" data-id="${index}">Read Full Article &rarr;</button>
            </div>
        `;
        newsFeed.appendChild(card);
    });

    // Attach event listeners to the new buttons
    document.querySelectorAll('.read-more-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const articleIndex = e.target.dataset.id;
            showArticleDetail(articleIndex);
        });
    });
}


// --- 5. Single Article View (SPA Navigation) ---
function showArticleDetail(index) {
    const article = allArticles[index];
    
    // 1. Hide the grid and banner, show the detail view
    newsGrid.classList.add('hidden');
    banner.classList.add('hidden');
    detailView.classList.remove('hidden');

    // 2. Populate the detail view elements
    document.getElementById('detail-title').textContent = article.title;
    document.getElementById('detail-image').src = article.urlToImage;
    document.getElementById('detail-image').alt = article.title;
    document.getElementById('detail-source').textContent = article.source.name;
    document.getElementById('detail-date').textContent = new Date(article.publishedAt).toLocaleDateString();
    
    // Note: News API provides only a summary/stub (`content` and `description`).
    // We combine them to make the detail view look substantial.
    const fullText = (article.content || article.description || 'No full content text available.').replace(/\[\+\d+ chars\]/g, ''); // Clean up the API's content stub
    document.getElementById('detail-content').textContent = 
        fullText + '\n\n---\n\nFor the complete, original article, please click the link below.';

    document.getElementById('detail-link').href = article.url;

    // Scroll to the top of the detail page for a smooth transition
    window.scrollTo({ top: 0, behavior: 'smooth' });
}


// --- 6. Event Handlers ---

// Back button handler
backButton.addEventListener('click', () => {
    detailView.classList.add('hidden');
    newsGrid.classList.remove('hidden');
    banner.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Category Filtering handler
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const category = e.target.dataset.category;
        
        // Reset view to grid and banner
        detailView.classList.add('hidden');
        newsGrid.classList.remove('hidden');
        banner.classList.remove('hidden');

        // Update active class
        navItems.forEach(i => i.classList.remove('active'));
        e.target.classList.add('active');

        // Fetch new data
        fetchNews(category);
    });
});

// Search functionality handler
function handleSearch() {
    const query = searchInput.value.trim();
    if (query) {
        // Remove active category styling during search
        navItems.forEach(item => item.classList.remove('active'));
        searchInput.value = ''; // Clear input after searching
        
        // Reset view to grid and banner
        detailView.classList.add('hidden');
        newsGrid.classList.remove('hidden');
        banner.classList.remove('hidden');

        fetchNews(null, query);
    }
}

searchButton.addEventListener('click', handleSearch);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

// Mobile Menu Toggle handler
const menuToggle = document.querySelector('.menu-toggle');
const categoriesNav = document.querySelector('.categories');
menuToggle.addEventListener('click', () => {
    categoriesNav.classList.toggle('show');
});


// --- 7. Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    fetchNews('general'); // Load the default 'general' news on startup
});