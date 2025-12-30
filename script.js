// Wordly Dictionary - Single Page Application
// API: Free Dictionary API (https://dictionaryapi.dev/)

// DOM Elements
const searchForm = document.getElementById('search-form');
const wordInput = document.getElementById('word-input');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const resultsContainer = document.getElementById('results-container');

// API Base URL
const API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

// Event Listeners
searchForm.addEventListener('submit', handleSearch);

// Handle form submission
async function handleSearch(event) {
    event.preventDefault(); // Prevent page reload (SPA behavior)
    
    const word = wordInput.value.trim();
    
    if (!word) {
        showError('Please enter a word to search');
        return;
    }
    
    // Clear previous results and errors
    clearResults();
    hideError();
    
    // Show loading spinner
    showLoading();
    
    try {
        // Fetch word data from API
        const data = await fetchWordData(word);
        
        // Hide loading
        hideLoading();
        
        // Display results
        displayWordData(data);
        
    } catch (error) {
        // Hide loading
        hideLoading();
        
        // Show error message
        showError(error.message || 'Failed to fetch word data. Please try again.');
    }
}

// Fetch word data from API
async function fetchWordData(word) {
    const response = await fetch(`${API_URL}${encodeURIComponent(word)}`);
    
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(`Word "${word}" not found. Please check spelling.`);
        } else {
            throw new Error(`API error: ${response.statusText}`);
        }
    }
    
    return await response.json();
}

// Display word data
function displayWordData(data) {
    // Get the first entry (API returns array)
    const wordData = data[0];
    
    // Create word card HTML
    const wordCard = createWordCard(wordData);
    
    // Add to results container with animation
    resultsContainer.innerHTML = wordCard;
    resultsContainer.classList.add('fade-in');
    
    // Add event listeners to audio buttons
    setupAudioButtons();
    
    // Add event listeners to synonym badges
    setupSynonymButtons();
}

// Create word card HTML
function createWordCard(wordData) {
    const { word, phonetic, phonetics, meanings } = wordData;
    
    // Get first audio URL if available
    const audioUrl = phonetics.find(p => p.audio)?.audio;
    
    // Generate definitions HTML
    const definitionsHtml = meanings.map(meaning => `
        <div class="mb-4">
            <div class="d-flex align-items-center mb-3">
                <span class="badge bg-secondary part-of-speech me-2">
                    ${meaning.partOfSpeech}
                </span>
                <h5 class="mb-0">${meaning.partOfSpeech.charAt(0).toUpperCase() + meaning.partOfSpeech.slice(1)}</h5>
            </div>
            
            ${meaning.definitions.map((def, index) => `
                <div class="definition-item mb-3">
                    <h6 class="text-dark">${index + 1}. ${def.definition}</h6>
                    ${def.example ? `
                        <div class="example p-3 mt-2 mb-3">
                            <strong>Example:</strong> "${def.example}"
                        </div>
                    ` : ''}
                    ${def.synonyms && def.synonyms.length > 0 ? `
                        <div class="mt-2">
                            <strong>Synonyms:</strong>
                            <div class="d-flex flex-wrap mt-1">
                                ${def.synonyms.map(synonym => `
                                    <span class="badge bg-light text-dark synonym-badge border me-1 mb-1" data-word="${synonym}">
                                        ${synonym}
                                    </span>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                </div>
            `).join('')}
            
            ${meaning.synonyms && meaning.synonyms.length > 0 ? `
                <div class="mt-3">
                    <strong>All Synonyms for this part of speech:</strong>
                    <div class="d-flex flex-wrap mt-1">
                        ${meaning.synonyms.map(synonym => `
                            <span class="badge bg-info text-white synonym-badge me-1 mb-1" data-word="${synonym}">
                                ${synonym}
                            </span>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
    `).join('');
    
    // Return complete word card HTML
    return `
        <div class="card word-card shadow-lg">
            <div class="card-header bg-primary text-white">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <h2 class="card-title mb-0">${word}</h2>
                        ${phonetic ? `<p class="mb-0"><small>${phonetic}</small></p>` : ''}
                    </div>
                    ${audioUrl ? `
                        <button class="btn btn-light audio-btn" data-audio="${audioUrl}">
                            <i class="fas fa-volume-up"></i>
                        </button>
                    ` : ''}
                </div>
            </div>
            <div class="card-body">
                ${definitionsHtml}
            </div>
            <div class="card-footer text-muted text-center">
                <small>Data provided by Free Dictionary API</small>
            </div>
        </div>
    `;
}

// Set up audio button event listeners
function setupAudioButtons() {
    const audioButtons = document.querySelectorAll('.audio-btn');
    
    audioButtons.forEach(button => {
        button.addEventListener('click', function() {
            const audioUrl = this.getAttribute('data-audio');
            playAudio(audioUrl);
        });
    });
}

// Play pronunciation audio
function playAudio(audioUrl) {
    const audio = new Audio(audioUrl);
    audio.play().catch(error => {
        console.error('Audio playback failed:', error);
        showError('Could not play audio. The audio file may be unavailable.');
    });
}

// Set up synonym button event listeners
function setupSynonymButtons() {
    const synonymBadges = document.querySelectorAll('.synonym-badge');
    
    synonymBadges.forEach(badge => {
        badge.addEventListener('click', function() {
            const synonymWord = this.getAttribute('data-word');
            wordInput.value = synonymWord;
            handleSearch(new Event('submit'));
        });
    });
}

// Show loading spinner
function showLoading() {
    loadingDiv.style.display = 'block';
}

// Hide loading spinner
function hideLoading() {
    loadingDiv.style.display = 'none';
}

// Show error message
function showError(message) {
    errorText.textContent = message;
    errorDiv.style.display = 'block';
}

// Hide error message
function hideError() {
    errorDiv.style.display = 'none';
}

// Clear results
function clearResults() {
    resultsContainer.innerHTML = '';
    resultsContainer.classList.remove('fade-in');
}

// Initialize with a sample word on page load
window.addEventListener('DOMContentLoaded', () => {
    // Optional: Load a sample word on startup
    // wordInput.value = 'hello';
    // handleSearch(new Event('submit'));
});