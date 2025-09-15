// Enhanced share-modal.js with error handling
document.addEventListener('DOMContentLoaded', function() {
    const shareButton = document.querySelector('.share-button');
    const shareModal = document.querySelector('.share-modal');
    const closeModal = document.querySelector('.close-modal');
    
    // Exit if elements don't exist
    if (!shareButton || !shareModal) {
        console.warn('Share modal elements not found');
        return;
    }
    
    // Share button click handler
    shareButton.addEventListener('click', function(e) {
        e.preventDefault();
        shareModal.classList.add('active');
        shareModal.style.display = 'block';
    });
    
    // Close modal handlers
    if (closeModal) {
        closeModal.addEventListener('click', function() {
            shareModal.classList.remove('active');
            shareModal.style.display = 'none';
        });
    }
    
    // Close when clicking outside
    shareModal.addEventListener('click', function(e) {
        if (e.target === shareModal) {
            shareModal.classList.remove('active');
            shareModal.style.display = 'none';
        }
    });
    
    // Close with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && shareModal.classList.contains('active')) {
            shareModal.classList.remove('active');
            shareModal.style.display = 'none';
        }
    });
});