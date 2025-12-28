// Theme Toggle Functionality
(function() {
    const THEME_KEY = 'novamo-theme';
    
    // Get saved theme or default to dark
    function getTheme() {
        return localStorage.getItem(THEME_KEY) || 'dark';
    }
    
    // Set theme
    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(THEME_KEY, theme);
        updateToggleButtons();
    }
    
    // Toggle theme
    function toggleTheme() {
        const current = getTheme();
        setTheme(current === 'dark' ? 'light' : 'dark');
    }
    
    // Update all toggle buttons
    function updateToggleButtons() {
        const buttons = document.querySelectorAll('.theme-toggle');
        buttons.forEach(btn => {
            btn.setAttribute('aria-label', getTheme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        });
    }
    
    // Initialize theme on page load
    function init() {
        setTheme(getTheme());
        
        // Add click handlers to all theme toggle buttons
        document.querySelectorAll('.theme-toggle').forEach(btn => {
            btn.addEventListener('click', toggleTheme);
        });
    }
    
    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    // Expose toggle function globally
    window.toggleTheme = toggleTheme;
})();
