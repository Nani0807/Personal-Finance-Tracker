// Profile Settings Page JS

document.addEventListener("DOMContentLoaded", () => {
    // 1. Verify Session Auth
    checkAuthentication()
        .then(userData => {
            // 2. Pre-fill input fields
            document.getElementById('profileName').value = userData.name;
            document.getElementById('profileEmail').value = userData.email;

            // 3. Compute initials
            updateProfileInitials(userData.name);

            // 4. Bind submit handler
            document.getElementById('profileForm').addEventListener('submit', handleProfileUpdate);
        });
});

// Calculate initials for the profile circle icon (e.g. John Doe -> JD)
function updateProfileInitials(name) {
    if (!name) return;
    const parts = name.trim().split(" ");
    let initials = "";
    if (parts.length > 0) {
        initials += parts[0].charAt(0).toUpperCase();
    }
    if (parts.length > 1) {
        initials += parts[parts.length - 1].charAt(0).toUpperCase();
    } else if (parts[0].length > 1) {
        initials += parts[0].charAt(1).toUpperCase();
    }
    document.getElementById('profileInitials').textContent = initials;
}

// Submit updated credentials
function handleProfileUpdate(e) {
    e.preventDefault();

    const name = document.getElementById('profileName').value.trim();
    const email = document.getElementById('profileEmail').value.trim();

    const btnText = document.getElementById('btnText');
    const btnSpinner = document.getElementById('btnSpinner');

    // Show loading
    btnText.classList.add('d-none');
    btnSpinner.classList.remove('d-none');

    fetch('/api/users/profile', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email })
    })
    .then(async response => {
        const data = await response.json();
        
        // Hide loading
        btnText.classList.remove('d-none');
        btnSpinner.classList.add('d-none');

        if (response.ok) {
            showAlert("Profile details updated successfully.", "success");
            
            // Reload static labels on page header/sidebars
            document.querySelectorAll('.user-name-display').forEach(el => el.textContent = name);
            document.querySelectorAll('.user-email-display').forEach(el => el.textContent = email);

            // Update initials circle icon
            updateProfileInitials(name);
        } else {
            throw new Error(data.error || "Failed to update profile info.");
        }
    })
    .catch(err => {
        showAlert(err.message, "danger");
        
        // Hide loading
        btnText.classList.remove('d-none');
        btnSpinner.classList.add('d-none');
    });
}
