// Global authentication checks and helper functions

// Check if user is logged in. If not, redirect to login page.
function checkAuthentication() {
    return fetch('/api/users/auth-status')
        .then(response => {
            if (!response.ok) {
                // Not authenticated, redirect to login.html
                window.location.href = 'login.html';
                throw new Error("Unauthorized");
            }
            return response.json();
        })
        .then(data => {
            // Set user profile info globally on pages if corresponding elements exist
            const userNameElements = document.querySelectorAll('.user-name-display');
            userNameElements.forEach(el => {
                el.textContent = data.name;
            });
            const userEmailElements = document.querySelectorAll('.user-email-display');
            userEmailElements.forEach(el => {
                el.textContent = data.email;
            });
            return data;
        })
        .catch(() => {
            window.location.href = 'login.html';
        });
}

// Perform user logout
function performLogout() {
    fetch('/api/users/logout', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (response.ok) {
            window.location.href = 'login.html';
        } else {
            alert("Logout failed. Please try again.");
        }
    })
    .catch(() => {
        window.location.href = 'login.html';
    });
}

// Show basic toast/alerts dynamically (helper function)
function showAlert(message, type = 'success') {
    // Check if toast-container exists
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container position-fixed top-0 end-0 p-3';
        document.body.appendChild(container);
    }

    const toastId = 'toast_' + Date.now();
    const toastHtml = `
        <div id="${toastId}" class="toast align-items-center text-white bg-${type === 'success' ? 'success' : 'danger'} border-0" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', toastHtml);

    const toastElement = document.getElementById(toastId);
    const bsToast = new bootstrap.Toast(toastElement);
    bsToast.show();

    // Remove element from DOM after it finishes hiding
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}
